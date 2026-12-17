import { randomBytes, randomUUID, timingSafeEqual } from 'crypto';
import { and, asc, desc, eq, gte, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db, type AppDatabase } from '@/lib/db';
import * as schema from '@/lib/db/schema';
import { orderReceiptEmail, sendEmail } from '@/lib/email';
import { env } from '@/lib/env';
import { logger } from '@/lib/logger';
import { AppError, NotFoundError, ValidationError } from '@/lib/errors';
import { hashToken } from '@/lib/auth/hash';
import type { SessionUser } from '@/lib/auth/get-session';
import { deliverWebhookEvent } from '@/services/integration.service';
import {
  categories as fallbackCategories,
  products as fallbackProducts,
  relatedProducts as fallbackRelatedProducts,
  reviews as fallbackReviews,
  type Category,
  type Product,
  type ProductBadge,
  type ProductReview,
  type ProductStatus,
} from './catalog';

export type ProductSort = 'newest' | 'price_asc' | 'price_desc' | 'popularity' | 'name';

export interface ProductFilters {
  category?: string;
  query?: string;
  badge?: string;
  sort?: ProductSort;
}

export interface CartLineInput {
  productSlug: string;
  variantId?: string;
  quantity: number;
}

export interface CartLine {
  product: Product;
  variantId: string;
  variantLabel: string;
  quantity: number;
  unitCents: number;
  lineCents: number;
}

export interface CartQuote {
  lines: CartLine[];
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  freeShippingThresholdCents: number;
  couponCode: string | null;
}

export interface OrderSummary {
  id: string;
  customer: string;
  email: string;
  status: string;
  totalCents: number;
  items: number;
  createdAt: string;
}

export interface StoreMetrics {
  revenueCents: number;
  orderCount: number;
  averageOrderCents: number;
  lowStock: Product[];
  couponUsage: Array<{
    code: string;
    used: number;
    maxUses: number;
    minOrderCents: number;
    window: string;
  }>;
}

export interface ProductImageInput {
  url: string;
  altText: string;
  sortOrder?: number;
  uploadId?: string | null;
}

export interface ProductCsvImportResult {
  created: number;
  updated: number;
  skipped: number;
  validRows: number;
  errors: Array<{ row: number; message: string }>;
}

export interface StoreInvoice {
  orderId: string;
  orderNumber: string;
  invoiceNumber: string;
  issuedAt: string;
  customer: {
    name: string;
    email: string;
  };
  shippingAddress: Record<string, string>;
  lines: Array<{
    productName: string;
    variantLabel: string;
    quantity: number;
    unitCents: number;
    lineCents: number;
  }>;
  totals: {
    subtotalCents: number;
    discountCents: number;
    shippingCents: number;
    taxCents: number;
    totalCents: number;
    currency: string;
  };
}

export const reviewSubmissionSchema = z.object({
  productSlug: z.string().min(1),
  author: z.string().trim().min(2).max(120),
  rating: z.coerce.number().int().min(1).max(5),
  body: z.string().trim().min(12).max(800),
});

const FREE_SHIPPING_THRESHOLD_CENTS = 15000;
const FLAT_SHIPPING_CENTS = 900;
const TAX_RATE = 0.0825;
const STRIPE_API = 'https://api.stripe.com/v1';
const ORDER_ACCESS_TOKEN_BYTES = 32;

type TransactionCallback = Parameters<AppDatabase['transaction']>[0];
type CommerceTransaction = Parameters<TransactionCallback>[0];
type CommerceDatabase = AppDatabase | CommerceTransaction;

function generateOrderAccessToken(): string {
  return randomBytes(ORDER_ACCESS_TOKEN_BYTES).toString('base64url');
}

function hashOrderAccessToken(token: string): string {
  return hashToken(`store-order:${token}`);
}

function accessTokenMatches(storedHash: string, candidateToken: string): boolean {
  const candidateHash = hashOrderAccessToken(candidateToken);
  const stored = Buffer.from(storedHash, 'hex');
  const candidate = Buffer.from(candidateHash, 'hex');
  return stored.length === candidate.length && timingSafeEqual(stored, candidate);
}

function orderTokenParam(orderAccessToken: string): string {
  return `orderAccessToken=${encodeURIComponent(orderAccessToken)}`;
}

async function withCommerceTransaction<T>(
  database: CommerceDatabase,
  callback: (tx: CommerceTransaction) => Promise<T>,
): Promise<T> {
  if ('transaction' in database) {
    return database.transaction(callback);
  }
  return callback(database);
}

async function reserveLineStock(tx: CommerceTransaction, line: CartLine, timestamp: string): Promise<void> {
  const [updatedVariant] = await tx
    .update(schema.storeProductVariants)
    .set({ stock: sql`${schema.storeProductVariants.stock} - ${line.quantity}`, updatedAt: timestamp })
    .where(and(
      eq(schema.storeProductVariants.id, line.variantId),
      gte(schema.storeProductVariants.stock, line.quantity),
    ))
    .returning({ id: schema.storeProductVariants.id });
  if (!updatedVariant) {
    throw new ValidationError([{ field: 'lines.quantity', message: `Insufficient stock for ${line.product.name}` }]);
  }

  const [updatedProduct] = await tx
    .update(schema.storeProducts)
    .set({ stockQuantity: sql`${schema.storeProducts.stockQuantity} - ${line.quantity}`, updatedAt: timestamp })
    .where(and(
      eq(schema.storeProducts.id, line.product.id),
      gte(schema.storeProducts.stockQuantity, line.quantity),
    ))
    .returning({ id: schema.storeProducts.id });
  if (!updatedProduct) {
    throw new ValidationError([{ field: 'lines.quantity', message: `Insufficient stock for ${line.product.name}` }]);
  }
}

async function releaseLineStock(
  tx: CommerceTransaction,
  line: { productId: string | null; variantId: string | null; quantity: number },
  timestamp: string,
): Promise<void> {
  if (line.variantId) {
    await tx
      .update(schema.storeProductVariants)
      .set({ stock: sql`${schema.storeProductVariants.stock} + ${line.quantity}`, updatedAt: timestamp })
      .where(eq(schema.storeProductVariants.id, line.variantId));
  }
  if (line.productId) {
    await tx
      .update(schema.storeProducts)
      .set({ stockQuantity: sql`${schema.storeProducts.stockQuantity} + ${line.quantity}`, updatedAt: timestamp })
      .where(eq(schema.storeProducts.id, line.productId));
  }
}

async function incrementCouponUse(tx: CommerceTransaction, couponCode: string, timestamp: string): Promise<void> {
  const [updatedCoupon] = await tx
    .update(schema.storeCoupons)
    .set({ usedCount: sql`${schema.storeCoupons.usedCount} + 1`, updatedAt: timestamp })
    .where(and(
      eq(schema.storeCoupons.code, couponCode),
      sql`(${schema.storeCoupons.maxUses} = 0 OR ${schema.storeCoupons.usedCount} < ${schema.storeCoupons.maxUses})`,
    ))
    .returning({ code: schema.storeCoupons.code });
  if (!updatedCoupon) {
    throw new ValidationError([{ field: 'couponCode', message: 'Coupon usage limit has been reached' }]);
  }
}

async function decrementCouponUse(tx: CommerceTransaction, couponCode: string, timestamp: string): Promise<void> {
  await tx
    .update(schema.storeCoupons)
    .set({
      usedCount: sql`GREATEST(${schema.storeCoupons.usedCount} - 1, 0)`,
      updatedAt: timestamp,
    })
    .where(eq(schema.storeCoupons.code, couponCode));
}

const fallbackCoupons = [
  {
    code: 'VELORA10',
    type: 'percent' as const,
    value: 10,
    minOrderCents: 5000,
    maxUses: 500,
    usedCount: 128,
    startsAt: '2026-01-01T00:00:00.000Z',
    endsAt: '2099-12-31T23:59:59.000Z',
  },
  {
    code: 'FREESHIP',
    type: 'shipping' as const,
    value: FLAT_SHIPPING_CENTS,
    minOrderCents: 7500,
    maxUses: 300,
    usedCount: 83,
    startsAt: '2026-01-01T00:00:00.000Z',
    endsAt: '2099-12-31T23:59:59.000Z',
  },
];

/** Files shipped in public/products are served as they are; everything else goes through the image route. */
function productImageUrl(slug: string, url: string): string {
  return url.startsWith('/products/') ? url : `/api/store/products/${slug}/image`;
}

export const cartLineSchema = z.object({
  productSlug: z.string().min(1),
  variantId: z.string().optional(),
  quantity: z.number().int().min(1).max(20),
});

export const cartQuoteSchema = z.object({
  lines: z.array(cartLineSchema).min(1),
  couponCode: z.string().trim().optional(),
});

export const checkoutSchema = cartQuoteSchema.extend({
  customer: z.object({
    email: z.email(),
    name: z.string().min(2).max(100),
  }),
  shipping: z.object({
    line1: z.string().min(3).max(120),
    city: z.string().min(2).max(80),
    country: z.string().length(2),
    postalCode: z.string().min(3).max(16),
  }),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

const productBadgeSchema = z.enum(['new', 'sale', 'featured', 'low_stock']);
const productStatusSchema = z.enum(['active', 'draft', 'out_of_stock']);

const productVariantInputSchema = z.object({
  id: z.string().optional(),
  label: z.string().min(1).max(80),
  option: z.string().min(1).max(120),
  priceCents: z.number().int().min(0),
  stock: z.number().int().min(0),
});

const productImageInputSchema = z.object({
  uploadId: z.string().nullable().optional(),
  url: z.string().min(1).max(500),
  altText: z.string().min(1).max(180),
  sortOrder: z.number().int().min(0).optional(),
});

export const storeProductInputSchema = z.object({
  slug: z.string().trim().min(2).max(160),
  categorySlug: z.string().trim().min(1).max(120),
  name: z.string().trim().min(2).max(180),
  description: z.string().trim().min(1),
  priceCents: z.number().int().min(0),
  compareAtCents: z.number().int().min(0).nullable().optional(),
  stockQuantity: z.number().int().min(0).optional(),
  status: productStatusSchema.default('draft'),
  badges: z.array(productBadgeSchema).default([]),
  imageTone: z.string().trim().min(1).max(180).default('from-primary/30 to-secondary/30'),
  seoTitle: z.string().trim().min(1).max(180),
  seoDescription: z.string().trim().min(1),
  digitalDelivery: z.boolean().default(false),
  featured: z.boolean().default(false),
  popularity: z.number().int().min(0).default(0),
  variants: z.array(productVariantInputSchema).min(1),
  images: z.array(productImageInputSchema).default([]),
});

export const storeProductUpdateSchema = storeProductInputSchema.partial().extend({
  categorySlug: z.string().trim().min(1).max(120).optional(),
  variants: z.array(productVariantInputSchema).min(1).optional(),
  images: z.array(productImageInputSchema).optional(),
});

export const storeCouponInputSchema = z.object({
  code: z.string().trim().min(2).max(40),
  type: z.enum(['percent', 'shipping']),
  value: z.number().int().min(1),
  minOrderCents: z.number().int().min(0).default(0),
  maxUses: z.number().int().min(0).default(0),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  active: z.boolean().default(true),
});

const orderStatusSchema = z.enum([
  'pending_payment',
  'processing',
  'paid',
  'fulfilled',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
]);

export type StoreProductInput = z.infer<typeof storeProductInputSchema>;
export type StoreProductUpdateInput = z.infer<typeof storeProductUpdateSchema>;
export type StoreCouponInput = z.infer<typeof storeCouponInputSchema>;
export type StoreOrderStatus = z.infer<typeof orderStatusSchema>;

async function sendOrderReceiptEmail(input: {
  to: string;
  customerName: string;
  orderId: string;
  orderNumber: string;
  totalCents: number;
  currency: string;
  orderAccessToken?: string;
  stripeCheckoutSessionId?: string;
  invoicePdfUrl?: string;
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const invoicePath = input.invoicePdfUrl
    ?? `/api/store/orders/${input.orderId}/invoice${invoiceAccessQuery(input)}`;
  const receipt = orderReceiptEmail({
    customerName: input.customerName,
    orderNumber: input.orderNumber,
    totalCents: input.totalCents,
    currency: input.currency,
    invoiceUrl: `${appUrl}${invoicePath}`,
  });

  try {
    await sendEmail({
      to: input.to,
      subject: receipt.subject,
      html: receipt.html,
      text: receipt.text,
    });
  } catch (error) {
    logger.error(
      { err: error, orderId: input.orderId, to: input.to },
      'Failed to send store order receipt email',
    );
  }
}

function isBuildFallback(): boolean {
  if (process.env.COMMERCE_DB_TEST === 'true') return false;

  return (
    process.env.VITEST === 'true' ||
    process.env.npm_lifecycle_event === 'build' ||
    process.env.NEXT_PHASE === 'phase-production-build'
  );
}

function staticCategories() {
  return fallbackCategories.map((category) => ({
    ...category,
    productCount: fallbackProducts.filter((product) => product.categorySlug === category.slug).length,
  }));
}

function staticProducts(filters: ProductFilters = {}) {
  return sortAndFilterProducts(fallbackProducts, filters);
}

async function loadProductsFromDb(): Promise<Product[]> {
  if (isBuildFallback()) return fallbackProducts;

  const [productRows, categoryRows, variantRows, imageRows] = await Promise.all([
    db.select().from(schema.storeProducts).orderBy(desc(schema.storeProducts.createdAt)),
    db.select().from(schema.storeCategories),
    db.select().from(schema.storeProductVariants).orderBy(schema.storeProductVariants.sortOrder),
    db.select().from(schema.storeProductImages).orderBy(
      asc(schema.storeProductImages.productId),
      asc(schema.storeProductImages.sortOrder),
      asc(schema.storeProductImages.createdAt),
    ),
  ]);

  if (productRows.length === 0) return fallbackProducts;

  const categoriesById = new Map(categoryRows.map((category) => [category.id, category]));
  const variantsByProduct = new Map<string, typeof variantRows>();
  for (const variant of variantRows) {
    const variants = variantsByProduct.get(variant.productId) ?? [];
    variants.push(variant);
    variantsByProduct.set(variant.productId, variants);
  }

  const imagesByProduct = new Map<string, typeof imageRows>();
  for (const image of imageRows) {
    const images = imagesByProduct.get(image.productId) ?? [];
    images.push(image);
    imagesByProduct.set(image.productId, images);
  }

  return productRows.map((product): Product => {
    const category = categoriesById.get(product.categoryId);
    const variants = variantsByProduct.get(product.id) ?? [];
    const primaryImage = imagesByProduct.get(product.id)?.[0];

    return {
      id: product.id,
      slug: product.slug,
      name: product.name,
      categorySlug: category?.slug ?? 'uncategorized',
      description: product.description,
      priceCents: product.priceCents,
      compareAtCents: product.compareAtCents ?? undefined,
      stock: product.stockQuantity,
      status: product.status as ProductStatus,
      badges: product.badges as ProductBadge[],
      imageTone: product.imageTone,
      imageUrl: primaryImage ? productImageUrl(product.slug, primaryImage.url) : undefined,
      imageAlt: primaryImage?.altText,
      seoTitle: product.seoTitle,
      seoDescription: product.seoDescription,
      variants: variants.map((variant) => ({
        id: variant.id,
        label: variant.label,
        option: variant.option,
        priceCents: variant.priceCents,
        stock: variant.stock,
      })),
      digitalDelivery: product.digitalDelivery,
      featured: product.featured,
      popularity: product.popularity,
      createdAt: product.createdAt,
    };
  });
}

async function getProductById(productId: string): Promise<Product> {
  const product = (await loadProductsFromDb()).find((candidate) => candidate.id === productId);
  if (!product) {
    throw new NotFoundError('Product', productId);
  }
  return product;
}

async function resolveCategoryId(categorySlug: string): Promise<string> {
  const [category] = await db
    .select({ id: schema.storeCategories.id })
    .from(schema.storeCategories)
    .where(eq(schema.storeCategories.slug, categorySlug))
    .limit(1);

  if (!category) {
    throw new ValidationError([{ field: 'categorySlug', message: 'Category not found' }]);
  }

  return category.id;
}

function variantStockTotal(variants: Array<{ stock: number }>): number {
  return variants.reduce((total, variant) => total + variant.stock, 0);
}

async function replaceProductVariants(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  productId: string,
  variants: Array<z.infer<typeof productVariantInputSchema>>,
  now: string,
) {
  await tx
    .delete(schema.storeProductVariants)
    .where(eq(schema.storeProductVariants.productId, productId));

  await tx.insert(schema.storeProductVariants).values(
    variants.map((variant, index) => ({
      id: variant.id || randomUUID(),
      productId,
      label: variant.label,
      option: variant.option,
      priceCents: variant.priceCents,
      stock: variant.stock,
      sortOrder: index,
      createdAt: now,
      updatedAt: now,
    })),
  );
}

async function replaceProductImages(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  productId: string,
  images: ProductImageInput[],
  now: string,
) {
  await tx
    .delete(schema.storeProductImages)
    .where(eq(schema.storeProductImages.productId, productId));

  if (images.length === 0) return;

  await tx.insert(schema.storeProductImages).values(
    images.map((image, index) => ({
      id: randomUUID(),
      productId,
      uploadId: image.uploadId ?? null,
      url: image.url,
      altText: image.altText,
      sortOrder: image.sortOrder ?? index,
      createdAt: now,
    })),
  );
}

function sortAndFilterProducts(products: Product[], filters: ProductFilters = {}) {
  const query = filters.query?.trim().toLowerCase();
  let result = products.filter((product) => product.status === 'active');

  if (filters.category) {
    result = result.filter((product) => product.categorySlug === filters.category);
  }

  if (filters.badge) {
    result = result.filter((product) => product.badges.includes(filters.badge as ProductBadge));
  }

  if (query) {
    result = result.filter((product) => {
      const haystack = `${product.name} ${product.description} ${product.categorySlug}`.toLowerCase();
      return haystack.includes(query);
    });
  }

  return [...result].sort((a, b) => {
    switch (filters.sort) {
      case 'price_asc':
        return a.priceCents - b.priceCents;
      case 'price_desc':
        return b.priceCents - a.priceCents;
      case 'popularity':
        return b.popularity - a.popularity;
      case 'name':
        return a.name.localeCompare(b.name);
      case 'newest':
      default:
        return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    }
  });
}

export async function listCategories(): Promise<Array<Category & { productCount: number }>> {
  if (isBuildFallback()) return staticCategories();

  const [categoryRows, products] = await Promise.all([
    db.select().from(schema.storeCategories).orderBy(schema.storeCategories.name),
    loadProductsFromDb(),
  ]);

  if (categoryRows.length === 0) return staticCategories();

  return categoryRows.map((category) => ({
    id: category.id,
    slug: category.slug,
    name: category.name,
    parentSlug: category.parentId
      ? categoryRows.find((candidate) => candidate.id === category.parentId)?.slug ?? null
      : null,
    description: category.description,
    productCount: products.filter((product) => product.categorySlug === category.slug).length,
  }));
}

export async function getCategory(slug: string): Promise<Category | null> {
  const categories = await listCategories();
  return categories.find((category) => category.slug === slug) ?? null;
}

export async function listProducts(filters: ProductFilters = {}): Promise<Product[]> {
  if (isBuildFallback()) return staticProducts(filters);
  return sortAndFilterProducts(await loadProductsFromDb(), filters);
}

export async function listAdminProducts(): Promise<Product[]> {
  if (isBuildFallback()) return fallbackProducts;
  return loadProductsFromDb();
}

export async function createStoreProduct(input: StoreProductInput): Promise<Product> {
  const parsed = storeProductInputSchema.parse(input);
  const categoryId = await resolveCategoryId(parsed.categorySlug);
  const now = new Date().toISOString();
  const productId = `prod_${randomUUID()}`;
  const stockQuantity = parsed.stockQuantity ?? variantStockTotal(parsed.variants);

  await db.transaction(async (tx) => {
    await tx.insert(schema.storeProducts).values({
      id: productId,
      categoryId,
      slug: parsed.slug,
      name: parsed.name,
      description: parsed.description,
      priceCents: parsed.priceCents,
      compareAtCents: parsed.compareAtCents ?? null,
      stockQuantity,
      status: parsed.status,
      badges: parsed.badges,
      imageTone: parsed.imageTone,
      seoTitle: parsed.seoTitle,
      seoDescription: parsed.seoDescription,
      digitalDelivery: parsed.digitalDelivery,
      featured: parsed.featured,
      popularity: parsed.popularity,
      createdAt: now,
      updatedAt: now,
    });

    await replaceProductVariants(tx, productId, parsed.variants, now);
    await replaceProductImages(tx, productId, parsed.images, now);
  });

  return getProductById(productId);
}

export async function updateStoreProduct(
  productId: string,
  input: StoreProductUpdateInput,
): Promise<Product> {
  const parsed = storeProductUpdateSchema.parse(input);
  const existing = await getProductById(productId);
  const now = new Date().toISOString();
  const categoryId = parsed.categorySlug ? await resolveCategoryId(parsed.categorySlug) : undefined;
  const stockQuantity = parsed.variants
    ? variantStockTotal(parsed.variants)
    : parsed.stockQuantity;

  await db.transaction(async (tx) => {
    await tx
      .update(schema.storeProducts)
      .set({
        categoryId,
        slug: parsed.slug,
        name: parsed.name,
        description: parsed.description,
        priceCents: parsed.priceCents,
        compareAtCents: parsed.compareAtCents,
        stockQuantity,
        status: parsed.status,
        badges: parsed.badges,
        imageTone: parsed.imageTone,
        seoTitle: parsed.seoTitle,
        seoDescription: parsed.seoDescription,
        digitalDelivery: parsed.digitalDelivery,
        featured: parsed.featured,
        popularity: parsed.popularity,
        updatedAt: now,
      })
      .where(eq(schema.storeProducts.id, existing.id));

    if (parsed.variants) {
      await replaceProductVariants(tx, productId, parsed.variants, now);
    }

    if (parsed.images) {
      await replaceProductImages(tx, productId, parsed.images, now);
    }
  });

  return getProductById(productId);
}

export async function deleteStoreProduct(productId: string): Promise<{ deleted: true }> {
  await getProductById(productId);
  await db.delete(schema.storeProducts).where(eq(schema.storeProducts.id, productId));
  return { deleted: true };
}

export async function getProduct(slug: string): Promise<Product | null> {
  const products = await loadProductsFromDb();
  return products.find((product) => product.slug === slug && product.status === 'active') ?? null;
}

export async function getRelatedProducts(slug: string): Promise<Product[]> {
  const products = await listProducts();
  const relatedSlugs = fallbackRelatedProducts[slug];
  if (relatedSlugs) {
    return relatedSlugs.map((candidate) => products.find((product) => product.slug === candidate)).filter(Boolean) as Product[];
  }

  const product = products.find((candidate) => candidate.slug === slug);
  return products
    .filter((candidate) => candidate.slug !== slug && candidate.categorySlug === product?.categorySlug)
    .slice(0, 3);
}

export async function getReviews(productSlug?: string): Promise<ProductReview[]> {
  if (isBuildFallback()) {
    return fallbackReviews.filter((review) => review.status === 'approved' && (!productSlug || review.productSlug === productSlug));
  }

  const products = await loadProductsFromDb();
  const productById = new Map(products.map((product) => [product.id, product]));
  const targetProduct = productSlug ? products.find((product) => product.slug === productSlug) : null;
  const rows = targetProduct
    ? await db
        .select()
        .from(schema.storeReviews)
        .where(and(eq(schema.storeReviews.productId, targetProduct.id), eq(schema.storeReviews.status, 'approved')))
    : await db
        .select()
        .from(schema.storeReviews)
        .where(eq(schema.storeReviews.status, 'approved'));

  if (rows.length === 0) {
    return fallbackReviews.filter((review) => review.status === 'approved' && (!productSlug || review.productSlug === productSlug));
  }

  return rows.map((review) => ({
    id: review.id,
    productSlug: productById.get(review.productId)?.slug ?? 'unknown',
    author: review.author,
    rating: review.rating,
    body: review.body,
    status: review.status as ProductReview['status'],
  }));
}

export async function createReview(input: unknown) {
  if (isBuildFallback()) {
    throw new ValidationError([{ field: 'review', message: 'Reviews require the storefront database.' }]);
  }

  const parsed = reviewSubmissionSchema.parse(input);
  const product = await getProduct(parsed.productSlug);
  if (!product) throw new NotFoundError('Product', parsed.productSlug);

  const [review] = await db
    .insert(schema.storeReviews)
    .values({
      id: randomUUID(),
      productId: product.id,
      author: parsed.author,
      rating: parsed.rating,
      body: parsed.body,
      status: 'pending',
      createdAt: new Date().toISOString(),
    })
    .returning();

  return review;
}

async function listCoupons() {
  if (isBuildFallback()) return fallbackCoupons;
  const rows = await db.select().from(schema.storeCoupons).where(eq(schema.storeCoupons.active, true));
  if (rows.length === 0) return fallbackCoupons;
  return rows.map((row) => ({
    code: row.code,
    type: row.type as 'percent' | 'shipping',
    value: row.value,
    minOrderCents: row.minOrderCents,
    maxUses: row.maxUses,
    usedCount: row.usedCount,
    startsAt: row.startsAt,
    endsAt: row.endsAt,
  }));
}

export async function listAdminCoupons() {
  if (isBuildFallback()) return fallbackCoupons;
  return db.select().from(schema.storeCoupons).orderBy(desc(schema.storeCoupons.createdAt));
}

export async function createStoreCoupon(input: StoreCouponInput) {
  const parsed = storeCouponInputSchema.parse(input);
  const now = new Date().toISOString();
  const coupon = {
    id: `coupon_${randomUUID()}`,
    code: parsed.code.trim().toUpperCase(),
    type: parsed.type,
    value: parsed.value,
    minOrderCents: parsed.minOrderCents,
    maxUses: parsed.maxUses,
    usedCount: 0,
    startsAt: parsed.startsAt,
    endsAt: parsed.endsAt,
    active: parsed.active,
    createdAt: now,
    updatedAt: now,
  };

  await db.insert(schema.storeCoupons).values(coupon);
  return coupon;
}

export async function validateCoupon(code: string | undefined, subtotalCents: number) {
  if (!code) return null;
  const now = Date.now();
  const coupon = (await listCoupons()).find((candidate) => candidate.code === code.trim().toUpperCase());
  if (!coupon) return null;
  if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) return null;
  if (subtotalCents < coupon.minOrderCents) return null;
  if (Date.parse(coupon.startsAt) > now || Date.parse(coupon.endsAt) < now) return null;
  return coupon;
}

export async function quoteCart(input: z.infer<typeof cartQuoteSchema>): Promise<CartQuote> {
  const parsed = cartQuoteSchema.parse(input);
  const products = await loadProductsFromDb();
  const lines = parsed.lines.map((line) => {
    const product = products.find((candidate) => candidate.slug === line.productSlug && candidate.status === 'active');
    if (!product) {
      throw new ValidationError([{ field: 'lines.productSlug', message: `Unknown product: ${line.productSlug}` }]);
    }

    const variant = product.variants.find((candidate) => candidate.id === line.variantId) ?? product.variants[0];
    if (!variant) {
      throw new ValidationError([{ field: 'lines.variantId', message: `Product has no variants: ${line.productSlug}` }]);
    }
    if (variant.stock < line.quantity) {
      throw new ValidationError([{ field: 'lines.quantity', message: `Insufficient stock for ${product.name}` }]);
    }

    const unitCents = variant.priceCents;
    return {
      product,
      variantId: variant.id,
      variantLabel: `${variant.label}: ${variant.option}`,
      quantity: line.quantity,
      unitCents,
      lineCents: unitCents * line.quantity,
    };
  });

  const subtotalCents = lines.reduce((sum, line) => sum + line.lineCents, 0);
  const coupon = await validateCoupon(parsed.couponCode, subtotalCents);
  if (parsed.couponCode && !coupon) {
    throw new ValidationError([{ field: 'couponCode', message: 'Coupon is invalid, expired, or exhausted' }]);
  }
  const percentDiscount = coupon?.type === 'percent' ? Math.round(subtotalCents * (coupon.value / 100)) : 0;
  const shippingBeforeDiscount = subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : FLAT_SHIPPING_CENTS;
  const shippingDiscount = coupon?.type === 'shipping' ? Math.min(shippingBeforeDiscount, coupon.value) : 0;
  const discountCents = percentDiscount + shippingDiscount;
  const shippingCents = shippingBeforeDiscount - shippingDiscount;
  const taxableCents = Math.max(0, subtotalCents - percentDiscount);
  const taxCents = Math.round(taxableCents * TAX_RATE);

  return {
    lines,
    subtotalCents,
    discountCents,
    shippingCents,
    taxCents,
    totalCents: subtotalCents - discountCents + shippingCents + taxCents,
    freeShippingThresholdCents: FREE_SHIPPING_THRESHOLD_CENTS,
    couponCode: coupon?.code ?? null,
  };
}

export async function createDemoOrder(input: CheckoutInput) {
  const parsed = checkoutSchema.parse(input);
  const quote = await quoteCart(parsed);
  const createdAt = new Date().toISOString();
  const orderAccessToken = generateOrderAccessToken();
  const orderAccessTokenHash = hashOrderAccessToken(orderAccessToken);

  if (isBuildFallback()) {
    return buildOrderPayload(
      `ord_${createdAt.replace(/[-:.TZ]/g, '').slice(0, 14)}`,
      parsed,
      quote,
      createdAt,
      orderAccessToken,
    );
  }

  const orderId = `ord_${randomUUID()}`;
  const orderNumber = `VEL-${createdAt.slice(0, 10).replace(/-/g, '')}-${Math.floor(Math.random() * 9000) + 1000}`;

  await db.transaction(async (tx) => {
    await tx.insert(schema.storeOrders).values({
      id: orderId,
      userId: null,
      orderNumber,
      customerEmail: parsed.customer.email,
      customerName: parsed.customer.name,
      status: 'processing',
      subtotalCents: quote.subtotalCents,
      discountCents: quote.discountCents,
      shippingCents: quote.shippingCents,
      taxCents: quote.taxCents,
      totalCents: quote.totalCents,
      currency: 'USD',
      couponCode: quote.couponCode,
      orderAccessTokenHash,
      stripeCheckoutSessionId: null,
      stripePaymentIntentId: null,
      invoiceNumber: orderNumber,
      invoicePdfUrl: `/api/store/orders/${orderId}/invoice`,
      shippingAddress: parsed.shipping,
      createdAt,
      updatedAt: createdAt,
    });

    for (const line of quote.lines) {
      await tx.insert(schema.storeOrderItems).values({
        id: randomUUID(),
        orderId,
        productId: line.product.id,
        variantId: line.variantId,
        productName: line.product.name,
        variantLabel: line.variantLabel,
        quantity: line.quantity,
        unitCents: line.unitCents,
        lineCents: line.lineCents,
        digitalDelivery: line.product.digitalDelivery,
        createdAt,
      });

      await reserveLineStock(tx, line, createdAt);
    }

    if (quote.couponCode) {
      await incrementCouponUse(tx, quote.couponCode, createdAt);
    }

    await tx.insert(schema.storeOrderEvents).values([
      { id: randomUUID(), orderId, eventType: 'order.created', label: 'Order created', payload: {}, createdAt },
      { id: randomUUID(), orderId, eventType: 'receipt.queued', label: 'Receipt email queued', payload: {}, createdAt },
    ]);
  });

  await sendOrderReceiptEmail({
    to: parsed.customer.email,
    customerName: parsed.customer.name,
    orderId,
    orderNumber,
    totalCents: quote.totalCents,
    currency: 'USD',
    orderAccessToken,
  });

  return buildOrderPayload(orderId, parsed, quote, createdAt, orderAccessToken);
}

export async function createCheckoutOrder(input: CheckoutInput) {
  const parsed = checkoutSchema.parse(input);
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const canUseDemoCheckout = env.DEMO_MODE || isBuildFallback() || process.env.NODE_ENV !== 'production';

  if ((!stripeKey || env.DEMO_MODE || isBuildFallback()) && canUseDemoCheckout) {
    return {
      ...(await createDemoOrder(parsed)),
      checkoutUrl: null,
      demo: true,
    };
  }

  if (!stripeKey) {
    throw new AppError(
      'STRIPE_CONFIG_ERROR',
      'STRIPE_SECRET_KEY is required before live Stripe Checkout can be enabled.',
      500,
    );
  }

  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    throw new AppError(
      'STRIPE_CONFIG_ERROR',
      'STRIPE_WEBHOOK_SECRET is required before live Stripe Checkout can be enabled.',
      500,
    );
  }

  const quote = await quoteCart(parsed);
  const createdAt = new Date().toISOString();
  const orderId = `ord_${randomUUID()}`;
  const orderNumber = `VEL-${createdAt.slice(0, 10).replace(/-/g, '')}-${Math.floor(Math.random() * 9000) + 1000}`;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const orderAccessToken = generateOrderAccessToken();
  const orderAccessTokenHash = hashOrderAccessToken(orderAccessToken);

  await db.transaction(async (tx) => {
    await tx.insert(schema.storeOrders).values({
      id: orderId,
      userId: null,
      orderNumber,
      customerEmail: parsed.customer.email,
      customerName: parsed.customer.name,
      status: 'pending_payment',
      subtotalCents: quote.subtotalCents,
      discountCents: quote.discountCents,
      shippingCents: quote.shippingCents,
      taxCents: quote.taxCents,
      totalCents: quote.totalCents,
      currency: 'USD',
      couponCode: quote.couponCode,
      orderAccessTokenHash,
      stripeCheckoutSessionId: null,
      stripePaymentIntentId: null,
      invoiceNumber: orderNumber,
      invoicePdfUrl: `/api/store/orders/${orderId}/invoice`,
      shippingAddress: parsed.shipping,
      createdAt,
      updatedAt: createdAt,
    });

    await tx.insert(schema.storeOrderItems).values(
      quote.lines.map((line) => ({
        id: randomUUID(),
        orderId,
        productId: line.product.id,
        variantId: line.variantId,
        productName: line.product.name,
        variantLabel: line.variantLabel,
        quantity: line.quantity,
        unitCents: line.unitCents,
        lineCents: line.lineCents,
        digitalDelivery: line.product.digitalDelivery,
        createdAt,
      })),
    );

    for (const line of quote.lines) {
      await reserveLineStock(tx, line, createdAt);
    }

    if (quote.couponCode) {
      await incrementCouponUse(tx, quote.couponCode, createdAt);
    }

    await tx.insert(schema.storeOrderEvents).values({
      id: randomUUID(),
      orderId,
      eventType: 'checkout.session.requested',
      label: 'Stripe Checkout session requested',
      payload: {},
      createdAt,
    });
  });

  const params: Record<string, string> = {
    mode: 'payment',
    customer_email: parsed.customer.email,
    success_url: `${appUrl}/checkout/success?orderId=${encodeURIComponent(orderId)}&${orderTokenParam(orderAccessToken)}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/checkout?cancelled=1&orderId=${encodeURIComponent(orderId)}`,
    'metadata[storeOrderId]': orderId,
  };

  params['line_items[0][quantity]'] = '1';
  params['line_items[0][price_data][currency]'] = 'usd';
  params['line_items[0][price_data][unit_amount]'] = String(quote.totalCents);
  params['line_items[0][price_data][product_data][name]'] = `Velora order ${orderNumber}`;
  params['line_items[0][price_data][product_data][metadata][storeOrderId]'] = orderId;
  params['line_items[0][price_data][product_data][metadata][localSubtotalCents]'] = String(quote.subtotalCents);
  params['line_items[0][price_data][product_data][metadata][localDiscountCents]'] = String(quote.discountCents);
  params['line_items[0][price_data][product_data][metadata][localShippingCents]'] = String(quote.shippingCents);
  params['line_items[0][price_data][product_data][metadata][localTaxCents]'] = String(quote.taxCents);

  let response: Response;
  try {
    response = await fetch(`${STRIPE_API}/checkout/sessions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${stripeKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'Idempotency-Key': `store-checkout:${orderId}`,
      },
      body: new URLSearchParams(params),
    });
  } catch (err) {
    logger.error({ err, orderId }, 'Stripe store checkout session request failed');
    await releaseStoreOrderHold(orderId, 'checkout.session.create_failed');
    throw new AppError('STRIPE_ERROR', 'Failed to create store checkout session', 502);
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    logger.error({ status: response.status, error, orderId }, 'Stripe store checkout session creation failed');
    await releaseStoreOrderHold(orderId, 'checkout.session.create_failed');
    throw new AppError('STRIPE_ERROR', 'Failed to create store checkout session', 502);
  }

  const session = await response.json() as { id: string; url: string };
  await db
    .update(schema.storeOrders)
    .set({
      stripeCheckoutSessionId: session.id,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(schema.storeOrders.id, orderId));

  void emitOrderWebhook('order.created', orderId, {
    status: 'pending_payment',
    stripeCheckoutSessionId: session.id,
  });

  return {
    ...buildOrderPayload(orderId, parsed, quote, createdAt, orderAccessToken),
    status: 'pending_payment',
    checkoutUrl: session.url,
    stripeCheckoutSessionId: session.id,
    demo: false,
  };
}

export async function releaseStoreOrderHold(
  orderId: string,
  reason = 'checkout.session.expired',
  database: CommerceDatabase = db,
) {
  const order = await getOrder(orderId, database);
  if (!order) {
    throw new NotFoundError('Order', orderId);
  }
  if (order.status !== 'pending_payment') {
    return { order, released: false };
  }

  const now = new Date().toISOString();

  await withCommerceTransaction(database, async (tx) => {
    for (const item of order.items) {
      await releaseLineStock(tx, item, now);
    }
    if (order.couponCode) {
      await decrementCouponUse(tx, order.couponCode, now);
    }
    await tx
      .update(schema.storeOrders)
      .set({ status: 'cancelled', updatedAt: now })
      .where(and(eq(schema.storeOrders.id, orderId), eq(schema.storeOrders.status, 'pending_payment')));

    await tx.insert(schema.storeOrderEvents).values({
      id: randomUUID(),
      orderId,
      eventType: reason,
      label: 'Checkout hold released',
      payload: { reason },
      createdAt: now,
    });
  });

  return {
    order: await getOrder(orderId, database),
    released: true,
  };
}

export async function markStoreOrderPaid(
  orderId: string,
  stripe: { stripeCheckoutSessionId?: string; stripePaymentIntentId?: string } = {},
  database: CommerceDatabase = db,
) {
  const order = await getOrder(orderId, database);
  if (!order) {
    throw new NotFoundError('Order', orderId);
  }

  if (['paid', 'processing', 'fulfilled', 'shipped', 'delivered'].includes(order.status)) {
    return order;
  }

  const now = new Date().toISOString();

  await withCommerceTransaction(database, async (tx) => {
    await tx
      .update(schema.storeOrders)
      .set({
        status: 'paid',
        stripeCheckoutSessionId: stripe.stripeCheckoutSessionId,
        stripePaymentIntentId: stripe.stripePaymentIntentId,
        updatedAt: now,
      })
      .where(eq(schema.storeOrders.id, orderId));

    await tx.insert(schema.storeOrderEvents).values([
      {
        id: randomUUID(),
        orderId,
        eventType: 'payment.succeeded',
        label: 'Stripe payment confirmed',
        payload: {
          stripeCheckoutSessionId: stripe.stripeCheckoutSessionId,
          stripePaymentIntentId: stripe.stripePaymentIntentId,
        },
        createdAt: now,
      },
      {
        id: randomUUID(),
        orderId,
        eventType: 'receipt.queued',
        label: 'Receipt email queued',
        payload: {},
        createdAt: now,
      },
    ]);
  });

  const updated = await getOrder(orderId, database);
  if (!updated) {
    throw new NotFoundError('Order', orderId);
  }
  await sendOrderReceiptEmail({
    to: updated.email,
    customerName: updated.customer,
    orderId: updated.id,
    orderNumber: updated.invoice.number,
    totalCents: updated.totalCents,
    currency: 'USD',
    stripeCheckoutSessionId: stripe.stripeCheckoutSessionId,
  });
  void emitOrderWebhook('order.paid', updated.id, {
    status: updated.status,
    stripeCheckoutSessionId: stripe.stripeCheckoutSessionId,
    stripePaymentIntentId: stripe.stripePaymentIntentId,
  });
  return updated;
}

function buildOrderPayload(
  orderId: string,
  input: CheckoutInput,
  quote: CartQuote,
  createdAt: string,
  orderAccessToken: string,
) {
  return {
    id: orderId,
    orderAccessToken,
    status: 'processing',
    customer: input.customer,
    shipping: input.shipping,
    quote,
    invoice: {
      number: `VEL-${createdAt.slice(0, 10).replace(/-/g, '')}`,
      pdfUrl: `/api/store/orders/${orderId}/invoice?${orderTokenParam(orderAccessToken)}`,
    },
    events: [
      { label: 'Order created', at: createdAt },
      { label: 'Receipt email queued', at: createdAt },
    ],
  };
}

export async function getDemoOrders(): Promise<OrderSummary[]> {
  if (isBuildFallback()) {
    return [
      { id: 'ord_demo_1007', customer: 'Maya R.', email: 'maya@example.com', status: 'processing', totalCents: 22920, items: 3, createdAt: '2026-04-26T10:30:00.000Z' },
      { id: 'ord_demo_1006', customer: 'Elliot S.', email: 'elliot@example.com', status: 'shipped', totalCents: 9180, items: 1, createdAt: '2026-04-25T14:12:00.000Z' },
      { id: 'ord_demo_1005', customer: 'Nora V.', email: 'nora@example.com', status: 'delivered', totalCents: 16887, items: 1, createdAt: '2026-04-24T09:46:00.000Z' },
    ];
  }

  const [orders, items] = await Promise.all([
    db.select().from(schema.storeOrders).orderBy(desc(schema.storeOrders.createdAt)).limit(25),
    db.select().from(schema.storeOrderItems),
  ]);

  return orders.map((order) => ({
    id: order.id,
    customer: order.customerName,
    email: order.customerEmail,
    status: order.status,
    totalCents: order.totalCents,
    items: items.filter((item) => item.orderId === order.id).reduce((sum, item) => sum + item.quantity, 0),
    createdAt: order.createdAt,
  }));
}

export async function getOrder(orderId: string, database: CommerceDatabase = db) {
  const [order] = await database.select().from(schema.storeOrders).where(eq(schema.storeOrders.id, orderId)).limit(1);
  if (!order) return null;
  const [items, events] = await Promise.all([
    database.select().from(schema.storeOrderItems).where(eq(schema.storeOrderItems.orderId, orderId)).orderBy(asc(schema.storeOrderItems.createdAt)),
    database.select().from(schema.storeOrderEvents).where(eq(schema.storeOrderEvents.orderId, orderId)).orderBy(asc(schema.storeOrderEvents.createdAt)),
  ]);

  return {
    id: order.id,
    customer: order.customerName,
    email: order.customerEmail,
    status: order.status,
    totalCents: order.totalCents,
    couponCode: order.couponCode,
    stripeCheckoutSessionId: order.stripeCheckoutSessionId,
    stripePaymentIntentId: order.stripePaymentIntentId,
    items,
    events,
    invoice: {
      number: order.invoiceNumber,
      pdfUrl: order.invoicePdfUrl,
    },
    shippingAddress: order.shippingAddress,
    createdAt: order.createdAt,
  };
}

export async function getPublicOrder(
  orderId: string,
  orderAccessToken: string | null | undefined,
  database: CommerceDatabase = db,
) {
  return getOrderForAccess(orderId, { orderAccessToken }, database);
}

export async function getCheckoutSuccessOrder(
  orderId: string,
  access: { orderAccessToken?: string | null; stripeCheckoutSessionId?: string | null },
  database: CommerceDatabase = db,
) {
  const [order] = await database
    .select({
      orderAccessTokenHash: schema.storeOrders.orderAccessTokenHash,
      stripeCheckoutSessionId: schema.storeOrders.stripeCheckoutSessionId,
    })
    .from(schema.storeOrders)
    .where(eq(schema.storeOrders.id, orderId))
    .limit(1);

  if (!order) return null;

  if (access.orderAccessToken && accessTokenMatches(order.orderAccessTokenHash, access.orderAccessToken)) {
    return getOrder(orderId, database);
  }

  if (
    access.stripeCheckoutSessionId &&
    order.stripeCheckoutSessionId &&
    order.stripeCheckoutSessionId === access.stripeCheckoutSessionId
  ) {
    return getOrder(orderId, database);
  }

  return null;
}

export async function getOrderForAccess(
  orderId: string,
  access: { orderAccessToken?: string | null; stripeCheckoutSessionId?: string | null; session?: SessionUser | null },
  database: CommerceDatabase = db,
) {
  const [order] = await database
    .select({
      orderAccessTokenHash: schema.storeOrders.orderAccessTokenHash,
      stripeCheckoutSessionId: schema.storeOrders.stripeCheckoutSessionId,
      userId: schema.storeOrders.userId,
    })
    .from(schema.storeOrders)
    .where(eq(schema.storeOrders.id, orderId))
    .limit(1);

  if (!order) return null;

  if (access.orderAccessToken && accessTokenMatches(order.orderAccessTokenHash, access.orderAccessToken)) {
    return getOrder(orderId, database);
  }

  if (
    access.stripeCheckoutSessionId &&
    order.stripeCheckoutSessionId &&
    order.stripeCheckoutSessionId === access.stripeCheckoutSessionId
  ) {
    return getOrder(orderId, database);
  }

  if (access.session && (access.session.role === 'admin' || order.userId === access.session.userId)) {
    return getOrder(orderId, database);
  }

  return null;
}

function invoiceAccessQuery(input: { orderAccessToken?: string; stripeCheckoutSessionId?: string }): string {
  if (input.orderAccessToken) {
    return `?${orderTokenParam(input.orderAccessToken)}`;
  }
  if (input.stripeCheckoutSessionId) {
    return `?stripeCheckoutSessionId=${encodeURIComponent(input.stripeCheckoutSessionId)}`;
  }
  return '';
}

async function emitOrderWebhook(eventType: string, orderId: string, details: Record<string, unknown> = {}) {
  try {
    const order = await getOrder(orderId);
    if (!order) return;
    await deliverWebhookEvent(eventType, {
      orderId: order.id,
      customerEmail: order.email,
      status: order.status,
      totalCents: order.totalCents,
      currency: 'USD',
      ...details,
    });
  } catch (err) {
    logger.warn({ err, eventType, orderId }, 'Order webhook delivery failed');
  }
}

export async function updateStoreOrderStatus(
  orderId: string,
  status: StoreOrderStatus,
  label?: string,
) {
  const parsedStatus = orderStatusSchema.parse(status);
  const existing = await getOrder(orderId);
  if (!existing) {
    throw new NotFoundError('Order', orderId);
  }

  const now = new Date().toISOString();
  const eventLabel = label ?? `Order marked ${parsedStatus.replace(/_/g, ' ')}`;

  await db.transaction(async (tx) => {
    await tx
      .update(schema.storeOrders)
      .set({ status: parsedStatus, updatedAt: now })
      .where(eq(schema.storeOrders.id, orderId));

    await tx.insert(schema.storeOrderEvents).values({
      id: randomUUID(),
      orderId,
      eventType: `order.${parsedStatus}`,
      label: eventLabel,
      payload: { status: parsedStatus },
      createdAt: now,
    });
  });

  const updated = await getOrder(orderId);
  if (!updated) {
    throw new NotFoundError('Order', orderId);
  }

  void emitOrderWebhook(`order.${parsedStatus}`, orderId, { status: parsedStatus });

  return updated;
}

export async function buildOrderInvoice(orderId: string): Promise<StoreInvoice> {
  const [order] = await db
    .select()
    .from(schema.storeOrders)
    .where(eq(schema.storeOrders.id, orderId))
    .limit(1);

  if (!order) {
    throw new NotFoundError('Order', orderId);
  }

  const lines = await db
    .select()
    .from(schema.storeOrderItems)
    .where(eq(schema.storeOrderItems.orderId, orderId))
    .orderBy(asc(schema.storeOrderItems.createdAt));

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    invoiceNumber: order.invoiceNumber,
    issuedAt: order.createdAt,
    customer: {
      name: order.customerName,
      email: order.customerEmail,
    },
    shippingAddress: order.shippingAddress,
    lines: lines.map((line) => ({
      productName: line.productName,
      variantLabel: line.variantLabel,
      quantity: line.quantity,
      unitCents: line.unitCents,
      lineCents: line.lineCents,
    })),
    totals: {
      subtotalCents: order.subtotalCents,
      discountCents: order.discountCents,
      shippingCents: order.shippingCents,
      taxCents: order.taxCents,
      totalCents: order.totalCents,
      currency: order.currency,
    },
  };
}

function escapeCsv(value: string | number | boolean | null | undefined): string {
  const raw = value == null ? '' : String(value);
  return /[",\n\r]/.test(raw) ? `"${raw.replace(/"/g, '""')}"` : raw;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    const next = line[index + 1];

    if (character === '"' && quoted && next === '"') {
      current += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === ',' && !quoted) {
      result.push(current);
      current = '';
    } else {
      current += character;
    }
  }

  result.push(current);
  return result.map((value) => value.trim());
}

function parseBooleanCell(value: string | undefined, fallback = false): boolean {
  if (!value) return fallback;
  return ['1', 'true', 'yes', 'y'].includes(value.trim().toLowerCase());
}

function parseIntegerCell(value: string | undefined, fallback = 0): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseBadgesCell(value: string | undefined): ProductBadge[] {
  if (!value) return [];
  const allowed = new Set<ProductBadge>(['new', 'sale', 'featured', 'low_stock']);
  return value
    .split('|')
    .map((badge) => badge.trim())
    .filter((badge): badge is ProductBadge => allowed.has(badge as ProductBadge));
}

function csvRowToProductInput(row: Record<string, string>): StoreProductInput {
  const slug = row.slug?.trim() ?? '';
  const categorySlug = row.categorySlug?.trim() ?? '';
  const name = row.name?.trim() || slug;
  const priceCents = parseIntegerCell(row.priceCents);
  const stockQuantity = parseIntegerCell(row.stockQuantity);
  const status = productStatusSchema.parse(row.status?.trim() || 'draft');
  const imageUrl = row.imageUrl?.trim();
  const imageAlt = row.imageAlt?.trim() || name;

  return {
    slug,
    categorySlug,
    name,
    description: row.description?.trim() || `${name} product description.`,
    priceCents,
    compareAtCents: row.compareAtCents ? parseIntegerCell(row.compareAtCents) : undefined,
    stockQuantity,
    status,
    badges: parseBadgesCell(row.badges),
    imageTone: row.imageTone?.trim() || 'from-primary/30 to-secondary/30',
    seoTitle: row.seoTitle?.trim() || name,
    seoDescription: row.seoDescription?.trim() || `${name} SEO description.`,
    digitalDelivery: parseBooleanCell(row.digitalDelivery),
    featured: parseBooleanCell(row.featured),
    popularity: parseIntegerCell(row.popularity),
    variants: [
      {
        label: row.variantLabel?.trim() || 'Default',
        option: row.variantOption?.trim() || 'Standard',
        priceCents,
        stock: stockQuantity,
      },
    ],
    images: imageUrl
      ? [{ url: imageUrl, altText: imageAlt, sortOrder: 0 }]
      : [],
  };
}

export async function exportProductsCsv(): Promise<string> {
  const header = [
    'slug',
    'name',
    'categorySlug',
    'priceCents',
    'stockQuantity',
    'status',
    'featured',
    'digitalDelivery',
    'badges',
  ];
  const products = [...(await listAdminProducts())].sort((a, b) => a.slug.localeCompare(b.slug));
  const rows = products.map((product) => [
    product.slug,
    product.name,
    product.categorySlug,
    product.priceCents,
    product.stock,
    product.status,
    product.featured,
    product.digitalDelivery,
    product.badges.join('|'),
  ]);

  return [
    header.join(','),
    ...rows.map((row) => row.map((cell) => escapeCsv(cell)).join(',')),
  ].join('\n');
}

export async function importProductsCsv(
  csv: string,
  options: { dryRun?: boolean } = {},
): Promise<ProductCsvImportResult> {
  const lines = csv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const [headerLine, ...dataLines] = lines;
  const result: ProductCsvImportResult = {
    created: 0,
    updated: 0,
    skipped: 0,
    validRows: 0,
    errors: [],
  };

  if (!headerLine) return result;

  const headers = parseCsvLine(headerLine);
  for (const [index, line] of dataLines.entries()) {
    const rowNumber = index + 2;
    const values = parseCsvLine(line);
    const row = Object.fromEntries(headers.map((header, valueIndex) => [header, values[valueIndex] ?? '']));

    try {
      const input = csvRowToProductInput(row);
      storeProductInputSchema.parse(input);
      result.validRows += 1;

      if (options.dryRun) continue;

      const existing = (await listAdminProducts()).find((product) => product.slug === input.slug);
      if (existing) {
        await updateStoreProduct(existing.id, input);
        result.updated += 1;
      } else {
        await createStoreProduct(input);
        result.created += 1;
      }
    } catch (error) {
      result.skipped += 1;
      result.errors.push({
        row: rowNumber,
        message: error instanceof Error ? error.message : 'Invalid product row',
      });
    }
  }

  return result;
}

export async function getStoreMetrics(): Promise<StoreMetrics> {
  const [products, orders, coupons] = await Promise.all([
    listProducts(),
    getDemoOrders(),
    listCoupons(),
  ]);
  const orderTotal = orders.reduce((sum, order) => sum + order.totalCents, 0);

  return {
    revenueCents: orderTotal,
    orderCount: orders.length,
    averageOrderCents: orders.length > 0 ? Math.round(orderTotal / orders.length) : 0,
    lowStock: products.filter((product) => product.stock <= 10),
    couponUsage: coupons.map((coupon) => ({
      code: coupon.code,
      used: coupon.usedCount,
      maxUses: coupon.maxUses,
      minOrderCents: coupon.minOrderCents,
      window: `${coupon.startsAt.slice(0, 10)} to ${coupon.endsAt.slice(0, 10)}`,
    })),
  };
}

export async function listWishlist(userId: string): Promise<Product[]> {
  if (isBuildFallback()) return [];
  const items = await db
    .select({ productId: schema.storeWishlistItems.productId })
    .from(schema.storeWishlistItems)
    .where(eq(schema.storeWishlistItems.userId, userId));
  const productIds = new Set(items.map((item) => item.productId));
  return (await loadProductsFromDb()).filter((product) => productIds.has(product.id));
}

export async function setWishlistItem(userId: string, productSlug: string, saved: boolean) {
  if (isBuildFallback()) return { saved: false };
  const product = await getProduct(productSlug);
  if (!product) {
    throw new ValidationError([{ field: 'productSlug', message: 'Product not found' }]);
  }

  if (!saved) {
    await db
      .delete(schema.storeWishlistItems)
      .where(and(eq(schema.storeWishlistItems.userId, userId), eq(schema.storeWishlistItems.productId, product.id)));
    return { saved: false };
  }

  await db
    .insert(schema.storeWishlistItems)
    .values({
      id: randomUUID(),
      userId,
      productId: product.id,
      createdAt: new Date().toISOString(),
    })
    .onConflictDoNothing();

  return { saved: true };
}

export async function saveCartLine(input: {
  userId?: string;
  guestKey?: string;
  productSlug: string;
  variantId?: string;
  quantity: number;
}) {
  if (isBuildFallback()) return quoteCart({ lines: [input] });
  const product = await getProduct(input.productSlug);
  if (!product) {
    throw new ValidationError([{ field: 'productSlug', message: 'Product not found' }]);
  }
  const variant = product.variants.find((candidate) => candidate.id === input.variantId) ?? product.variants[0];
  if (!variant) {
    throw new ValidationError([{ field: 'variantId', message: 'Product variant not found' }]);
  }
  if (!input.userId && !input.guestKey) {
    throw new ValidationError([{ field: 'guestKey', message: 'Provide a user session or guest cart key' }]);
  }

  const now = new Date().toISOString();
  const existingCart = await db
    .select()
    .from(schema.storeCarts)
    .where(input.userId ? eq(schema.storeCarts.userId, input.userId) : eq(schema.storeCarts.guestKey, input.guestKey!))
    .limit(1);
  const cartId = existingCart[0]?.id ?? randomUUID();

  if (!existingCart[0]) {
    await db.insert(schema.storeCarts).values({
      id: cartId,
      userId: input.userId ?? null,
      guestKey: input.guestKey ?? null,
      createdAt: now,
      updatedAt: now,
    });
  }

  await db.insert(schema.storeCartItems).values({
    id: randomUUID(),
    cartId,
    productId: product.id,
    variantId: variant.id,
    quantity: input.quantity,
    createdAt: now,
    updatedAt: now,
  });

  return quoteCart({
    lines: [{ productSlug: product.slug, variantId: variant.id, quantity: input.quantity }],
  });
}
