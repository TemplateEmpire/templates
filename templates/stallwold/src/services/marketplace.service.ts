import { and, asc, desc, eq, gte, ilike, inArray, lt, lte, or, sql } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { db, type AppDatabase } from '@/lib/db';
import {
  marketplaceCategories,
  marketplaceCommissions,
  marketplaceOrderItems,
  marketplaceOrders,
  marketplaceProductImages,
  marketplaceProducts,
  marketplaceProductVariants,
  marketplaceReviews,
  marketplaceSellers,
  users,
} from '@/lib/db/schema';
import { AppError, NotFoundError, ValidationError } from '@/lib/errors';
import {
  createAccountLink,
  createExpressAccount,
  getAccountStatus,
  upsertConnectAccountStatus,
} from '@/services/stripe-connect.service';
import {
  marketplacePayoutNotificationEmail,
  marketplaceReviewNotificationEmail,
  sendEmail,
} from '@/lib/email';
import { logger } from '@/lib/logger';

const LOW_STOCK_THRESHOLD = 12;
const MARKETPLACE_RESERVATION_TTL_MS = 30 * 60 * 1000;

function nowIso(): string {
  return new Date().toISOString();
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function cents(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value / 100);
}

function rating(value: number): string {
  return (value / 100).toFixed(1);
}

export type MarketplaceProductInput = {
  title: string;
  description?: string;
  priceCents: number;
  categoryId?: string | null;
  stockQuantity?: number;
  status?: 'draft' | 'active' | 'paused';
  featured?: boolean;
  variants?: MarketplaceProductVariantInput[];
  images?: MarketplaceProductImageInput[];
};

export type MarketplaceOrderInput = {
  buyerEmail: string;
  buyerName?: string;
  shippingCity?: string;
  items: Array<{ productId: string; quantity: number }>;
};

export type MarketplaceReviewInput = {
  productId: string;
  rating: number;
  title: string;
  body?: string;
};

export type MarketplaceReviewResponseInput = {
  sellerResponse: string;
};

export type MarketplaceReviewStatus = 'pending' | 'published' | 'rejected';

export type MarketplaceSellerSettingsInput = {
  storeName?: string;
  tagline?: string | null;
  bio?: string | null;
};

export type MarketplacePayoutOnboardingInput = {
  email?: string;
  country: string;
  returnUrl: string;
  refreshUrl: string;
};

export type MarketplaceProductVariantInput = {
  name: string;
  sku?: string;
  priceCents?: number | null;
  stockQuantity?: number;
  active?: boolean;
};

export type MarketplaceProductImageInput = {
  url: string;
  alt: string;
  sortOrder?: number;
};

export type MarketplaceStorefrontFilters = {
  query?: string;
  categoryId?: string;
  sellerId?: string;
  minPriceCents?: number;
  maxPriceCents?: number;
  sort?: 'featured' | 'newest' | 'price_asc' | 'price_desc' | 'rating' | 'popular';
};

export type MarketplaceCategoryInput = {
  name: string;
  description?: string | null;
  featured?: boolean;
  sortOrder?: number;
};

export type MarketplaceFulfillmentStatus =
  | 'reserved'
  | 'queued'
  | 'processing'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'payment_failed'
  | 'reservation_expired';

export type MarketplaceCheckoutIntentDetails = {
  orderId: string;
  orderNumber: string;
  amount: number;
  currency: string;
  applicationFeeAmount: number;
  vendorAccountId: string;
  sellerId: string;
};

type ProductRow = typeof marketplaceProducts.$inferSelect;
type SellerRow = typeof marketplaceSellers.$inferSelect;

async function ensureDefaultCategories() {
  const rows = await db
    .select()
    .from(marketplaceCategories)
    .orderBy(asc(marketplaceCategories.sortOrder))
    .limit(10);

  if (rows.length > 0) return rows;

  const createdAt = nowIso();
  const defaults = [
    ['Home Studio', 'home-studio', 'Desk, lighting, and studio goods for small teams.'],
    ['Travel Ready', 'travel-ready', 'Portable kits and field-tested carry.'],
    ['Creator Tools', 'creator-tools', 'Useful tools for independent operators.'],
  ] as const;

  return db
    .insert(marketplaceCategories)
    .values(defaults.map(([name, slug, description], index) => ({
      id: uuidv4(),
      name,
      slug,
      description,
      sortOrder: index + 1,
      featured: true,
      createdAt,
    })))
    .returning();
}

export async function ensureSellerForUser(userId: string): Promise<SellerRow> {
  const [existing] = await db
    .select()
    .from(marketplaceSellers)
    .where(eq(marketplaceSellers.userId, userId))
    .limit(1);

  if (existing) return existing;

  const [user] = await db
    .select({ name: users.name })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  const storeName = user?.name ? `${user.name} Studio` : 'Stallwold Seller Studio';
  const timestamp = Date.now().toString(36);
  const [seller] = await db
    .insert(marketplaceSellers)
    .values({
      id: uuidv4(),
      userId,
      storeName,
      slug: `${slugify(storeName)}-${timestamp}`,
      tagline: 'Curated goods, ready to sell.',
      bio: 'Default seller profile created so buyers can test the marketplace immediately.',
      status: 'active',
      payoutStatus: 'not_started',
      commissionRateBps: 1200,
      ratingAverage: 470,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    })
    .returning();

  if (!seller) throw new NotFoundError('Seller', userId);
  await seedStarterProductsForSeller(seller);
  return seller;
}

async function seedStarterProductsForSeller(seller: SellerRow): Promise<void> {
  const categories = await ensureDefaultCategories();
  const createdAt = nowIso();
  const category = categories[0];
  if (!category) return;

  const products = await db
    .insert(marketplaceProducts)
    .values([
      {
        id: uuidv4(),
        sellerId: seller.id,
        categoryId: category.id,
        title: 'Modular merchant starter kit',
        slug: `modular-merchant-starter-${seller.id.slice(0, 8)}`,
        description: 'Sample active listing with variants, reviews, stock state, and marketplace metadata.',
        status: 'active',
        priceCents: 12900,
        compareAtCents: 15900,
        stockQuantity: 34,
        ratingAverage: 480,
        reviewCount: 18,
        featured: true,
        metadata: { badge: 'Starter listing', fulfilment: 'Ships in 2 days' },
        createdAt,
        updatedAt: createdAt,
      },
      {
        id: uuidv4(),
        sellerId: seller.id,
        categoryId: category.id,
        title: 'Low-stock creator bundle',
        slug: `low-stock-creator-bundle-${seller.id.slice(0, 8)}`,
        description: 'Demonstrates seller alerts, inventory pressure, and order readiness.',
        status: 'active',
        priceCents: 8900,
        stockQuantity: 7,
        ratingAverage: 460,
        reviewCount: 9,
        featured: false,
        metadata: { badge: 'Low stock', fulfilment: 'Ships today' },
        createdAt,
        updatedAt: createdAt,
      },
    ])
    .returning();

  await db.insert(marketplaceProductVariants).values(
    products.map((product, index) => ({
      id: uuidv4(),
      productId: product.id,
      name: index === 0 ? 'Core edition' : 'Compact edition',
      sku: `AGO-${seller.id.slice(0, 6).toUpperCase()}-${index + 1}`,
      priceCents: product.priceCents,
      stockQuantity: product.stockQuantity,
      active: true,
      createdAt,
      updatedAt: createdAt,
    })),
  );

  await db.insert(marketplaceProductImages).values(
    products.map((product, index) => ({
      id: uuidv4(),
      productId: product.id,
      url: `/placeholder.svg?height=720&width=960&query=stallwold-marketplace-product-${index + 1}`,
      alt: `${product.title} product card`,
      sortOrder: 1,
      createdAt,
    })),
  );
}

export async function getMarketplaceDashboard(userId: string) {
  const seller = await ensureSellerForUser(userId);

  const [categories, products, orderItems, reviews, commissions] = await Promise.all([
    ensureDefaultCategories(),
    db.select().from(marketplaceProducts).where(eq(marketplaceProducts.sellerId, seller.id)).orderBy(desc(marketplaceProducts.updatedAt)),
    db
      .select({
        id: marketplaceOrderItems.id,
        productTitle: marketplaceOrderItems.productTitle,
        quantity: marketplaceOrderItems.quantity,
        totalCents: marketplaceOrderItems.totalCents,
        fulfillmentStatus: marketplaceOrderItems.fulfillmentStatus,
        orderNumber: marketplaceOrders.orderNumber,
        orderStatus: marketplaceOrders.status,
        buyerEmail: marketplaceOrders.buyerEmail,
        createdAt: marketplaceOrders.createdAt,
      })
      .from(marketplaceOrderItems)
      .innerJoin(marketplaceOrders, eq(marketplaceOrderItems.orderId, marketplaceOrders.id))
      .where(eq(marketplaceOrderItems.sellerId, seller.id))
      .orderBy(desc(marketplaceOrders.createdAt))
      .limit(12),
    db
      .select({
        id: marketplaceReviews.id,
        title: marketplaceReviews.title,
        rating: marketplaceReviews.rating,
        status: marketplaceReviews.status,
        sellerResponse: marketplaceReviews.sellerResponse,
        sellerRespondedAt: marketplaceReviews.sellerRespondedAt,
        createdAt: marketplaceReviews.createdAt,
        productTitle: marketplaceProducts.title,
      })
      .from(marketplaceReviews)
      .innerJoin(marketplaceProducts, eq(marketplaceReviews.productId, marketplaceProducts.id))
      .where(eq(marketplaceReviews.sellerId, seller.id))
      .orderBy(desc(marketplaceReviews.createdAt))
      .limit(8),
    db.select().from(marketplaceCommissions).where(eq(marketplaceCommissions.sellerId, seller.id)).orderBy(desc(marketplaceCommissions.createdAt)).limit(12),
  ]);

  const grossMerchandiseValue = orderItems.reduce((sum, item) => sum + item.totalCents, 0);
  const openOrders = new Set(orderItems.filter((item) => item.fulfillmentStatus !== 'delivered').map((item) => item.orderNumber)).size;
  const lowStock = products.filter((product) => product.stockQuantity <= LOW_STOCK_THRESHOLD).length;
  const pendingPayoutCents = commissions
    .filter((commission) => commission.status === 'pending')
    .reduce((sum, commission) => sum + commission.amountCents, 0);
  const activeProducts = products.filter((product) => product.status === 'active').length;

  return {
    seller: {
      id: seller.id,
      storeName: seller.storeName,
      tagline: seller.tagline,
      bio: seller.bio,
      payoutStatus: seller.payoutStatus,
      commissionRateBps: seller.commissionRateBps,
      ratingAverage: seller.ratingAverage,
      stripeAccountId: seller.stripeAccountId,
    },
    categories,
    metrics: [
      { label: 'Sales', value: cents(grossMerchandiseValue), helper: 'Total of your orders' },
      { label: 'Open orders', value: String(openOrders), helper: 'Waiting to be sent' },
      { label: 'Active products', value: String(activeProducts), helper: `${lowStock} running low` },
      { label: 'Not paid out yet', value: cents(pendingPayoutCents), helper: 'Your share of unpaid sales' },
    ],
    products: products.map(formatProduct),
    orders: orderItems.map((item) => ({
      id: item.id,
      orderNumber: item.orderNumber,
      buyerEmail: item.buyerEmail,
      productTitle: item.productTitle,
      quantity: item.quantity,
      status: item.fulfillmentStatus,
      orderStatus: item.orderStatus,
      total: cents(item.totalCents),
      createdAt: item.createdAt,
    })),
    reviews: reviews.map((review) => ({
      id: review.id,
      productTitle: review.productTitle,
      title: review.title,
      rating: rating(review.rating),
      status: review.status,
      sellerResponse: review.sellerResponse,
      sellerRespondedAt: review.sellerRespondedAt,
      createdAt: review.createdAt,
    })),
    commissions: commissions.map((commission) => ({
      id: commission.id,
      status: commission.status,
      amount: cents(commission.amountCents),
      payoutReference: commission.payoutReference,
      createdAt: commission.createdAt,
      paidAt: commission.paidAt,
    })),
  };
}

export async function createMarketplaceCategory(input: MarketplaceCategoryInput) {
  const name = input.name.trim();
  const [category] = await db
    .insert(marketplaceCategories)
    .values({
      id: uuidv4(),
      name,
      slug: `${slugify(name)}-${Date.now().toString(36)}`,
      description: input.description?.trim() || null,
      featured: input.featured ?? false,
      sortOrder: input.sortOrder ?? 0,
      createdAt: nowIso(),
    })
    .returning();
  return category;
}

export async function updateMarketplaceCategory(categoryId: string, input: Partial<MarketplaceCategoryInput>) {
  const [category] = await db
    .update(marketplaceCategories)
    .set({
      ...(input.name ? { name: input.name.trim() } : {}),
      ...(input.description !== undefined ? { description: input.description?.trim() || null } : {}),
      ...(input.featured !== undefined ? { featured: input.featured } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
    })
    .where(eq(marketplaceCategories.id, categoryId))
    .returning();
  if (!category) throw new NotFoundError('Marketplace category', categoryId);
  return category;
}

export async function updateSellerSettings(
  userId: string,
  input: MarketplaceSellerSettingsInput,
) {
  const seller = await ensureSellerForUser(userId);
  const [updated] = await db
    .update(marketplaceSellers)
    .set({
      ...(input.storeName !== undefined ? { storeName: input.storeName } : {}),
      ...(input.tagline !== undefined ? { tagline: input.tagline } : {}),
      ...(input.bio !== undefined ? { bio: input.bio } : {}),
      updatedAt: nowIso(),
    })
    .where(eq(marketplaceSellers.id, seller.id))
    .returning();

  if (!updated) throw new NotFoundError('Seller', seller.id);
  return updated;
}

export async function createSellerPayoutOnboarding(
  userId: string,
  input: MarketplacePayoutOnboardingInput,
) {
  const seller = await ensureSellerForUser(userId);
  const [user] = await db
    .select({ email: users.email })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  const email = input.email ?? user?.email;
  if (!email) {
    throw new ValidationError([{ field: 'email', message: 'Seller email is required' }]);
  }

  const accountId =
    seller.stripeAccountId ??
    (await createExpressAccount({ email, country: input.country })).accountId;
  const status = await getAccountStatus(accountId);

  await upsertConnectAccountStatus({
    userId,
    stripeAccountId: accountId,
    chargesEnabled: status.chargesEnabled,
    payoutsEnabled: status.payoutsEnabled,
    detailsSubmitted: status.detailsSubmitted,
    country: input.country.toUpperCase(),
  });

  const payoutStatus = status.chargesEnabled && status.payoutsEnabled ? 'ready' : 'pending';
  const [updatedSeller] = await db
    .update(marketplaceSellers)
    .set({
      stripeAccountId: accountId,
      payoutStatus,
      updatedAt: nowIso(),
    })
    .where(eq(marketplaceSellers.id, seller.id))
    .returning();

  if (!updatedSeller) throw new NotFoundError('Seller', seller.id);

  const link = await createAccountLink({
    accountId,
    returnUrl: input.returnUrl,
    refreshUrl: input.refreshUrl,
  });

  return {
    seller: updatedSeller,
    account: status,
    onboardingUrl: link.url,
    expiresAt: link.expiresAt,
  };
}

export async function createSellerPayoutBatch(userId: string) {
  const seller = await ensureSellerForUser(userId);
  const pending = await db
    .select()
    .from(marketplaceCommissions)
    .where(and(
      eq(marketplaceCommissions.sellerId, seller.id),
      eq(marketplaceCommissions.status, 'pending'),
    ));

  if (pending.length === 0) {
    return {
      payoutReference: null,
      paidCount: 0,
      paidAmount: cents(0),
    };
  }

  const payoutReference = `AGO-PAY-${Date.now().toString(36).toUpperCase()}`;
  const paidAt = nowIso();
  const paidAmount = pending.reduce((sum, commission) => sum + commission.amountCents, 0);

  await db
    .update(marketplaceCommissions)
    .set({
      status: 'paid',
      payoutReference,
      paidAt,
    })
    .where(and(
      eq(marketplaceCommissions.sellerId, seller.id),
      eq(marketplaceCommissions.status, 'pending'),
    ));

  const [sellerUser] = await db
    .select({ email: users.email })
    .from(users)
    .where(eq(users.id, seller.userId))
    .limit(1);
  if (sellerUser) {
    void sendEmail({
      to: sellerUser.email,
      ...marketplacePayoutNotificationEmail(cents(paidAmount), pending.length),
    }).catch((err) => logger.error({ err, sellerId: seller.id }, 'Failed to send marketplace payout notification'));
  }

  return {
    payoutReference,
    paidCount: pending.length,
    paidAmount: cents(paidAmount),
  };
}

export async function updateSellerCommission(
  sellerId: string,
  commissionRateBps: number,
) {
  if (commissionRateBps < 0 || commissionRateBps > 5000) {
    throw new ValidationError([
      { field: 'commissionRateBps', message: 'Commission must be between 0 and 50%' },
    ]);
  }

  const [seller] = await db
    .update(marketplaceSellers)
    .set({ commissionRateBps, updatedAt: nowIso() })
    .where(eq(marketplaceSellers.id, sellerId))
    .returning();

  if (!seller) throw new NotFoundError('Seller', sellerId);
  return seller;
}

export async function updateSellerTrustStatus(
  sellerId: string,
  status: 'pending' | 'active' | 'suspended' | 'rejected',
) {
  const [seller] = await db
    .update(marketplaceSellers)
    .set({ status, updatedAt: nowIso() })
    .where(eq(marketplaceSellers.id, sellerId))
    .returning();

  if (!seller) throw new NotFoundError('Seller', sellerId);
  return seller;
}

export async function listStorefront(filters: MarketplaceStorefrontFilters = {}) {
  const productConditions = [
    eq(marketplaceProducts.status, 'active'),
    eq(marketplaceSellers.status, 'active'),
  ];
  if (filters.query) {
    const pattern = `%${filters.query}%`;
    productConditions.push(or(
      ilike(marketplaceProducts.title, pattern),
      ilike(marketplaceProducts.description, pattern),
    )!);
  }
  if (filters.categoryId) productConditions.push(eq(marketplaceProducts.categoryId, filters.categoryId));
  if (filters.sellerId) productConditions.push(eq(marketplaceProducts.sellerId, filters.sellerId));
  if (filters.minPriceCents !== undefined) productConditions.push(gte(marketplaceProducts.priceCents, filters.minPriceCents));
  if (filters.maxPriceCents !== undefined) productConditions.push(lte(marketplaceProducts.priceCents, filters.maxPriceCents));

  const productOrder = (() => {
    switch (filters.sort) {
      case 'newest':
        return [desc(marketplaceProducts.createdAt)];
      case 'price_asc':
        return [asc(marketplaceProducts.priceCents)];
      case 'price_desc':
        return [desc(marketplaceProducts.priceCents)];
      case 'rating':
        return [desc(marketplaceProducts.ratingAverage), desc(marketplaceProducts.reviewCount)];
      case 'popular':
        return [desc(marketplaceProducts.reviewCount), desc(marketplaceProducts.ratingAverage)];
      default:
        return [desc(marketplaceProducts.featured), desc(marketplaceProducts.createdAt)];
    }
  })();

  const [categories, products, sellers, reviews] = await Promise.all([
    ensureDefaultCategories(),
    db
      .select({
        id: marketplaceProducts.id,
        sellerId: marketplaceProducts.sellerId,
        categoryId: marketplaceProducts.categoryId,
        title: marketplaceProducts.title,
        slug: marketplaceProducts.slug,
        description: marketplaceProducts.description,
        priceCents: marketplaceProducts.priceCents,
        compareAtCents: marketplaceProducts.compareAtCents,
        stockQuantity: marketplaceProducts.stockQuantity,
        ratingAverage: marketplaceProducts.ratingAverage,
        reviewCount: marketplaceProducts.reviewCount,
        featured: marketplaceProducts.featured,
        metadata: marketplaceProducts.metadata,
        sellerName: marketplaceSellers.storeName,
        categoryName: marketplaceCategories.name,
      })
      .from(marketplaceProducts)
      .innerJoin(marketplaceSellers, eq(marketplaceProducts.sellerId, marketplaceSellers.id))
      .leftJoin(marketplaceCategories, eq(marketplaceProducts.categoryId, marketplaceCategories.id))
      .where(and(...productConditions))
      .orderBy(...productOrder)
      .limit(24),
    db.select().from(marketplaceSellers).where(eq(marketplaceSellers.status, 'active')).orderBy(desc(marketplaceSellers.ratingAverage)).limit(8),
    db
      .select({
        id: marketplaceReviews.id,
        title: marketplaceReviews.title,
        rating: marketplaceReviews.rating,
        productTitle: marketplaceProducts.title,
        sellerName: marketplaceSellers.storeName,
      })
      .from(marketplaceReviews)
      .innerJoin(marketplaceProducts, eq(marketplaceReviews.productId, marketplaceProducts.id))
      .innerJoin(marketplaceSellers, eq(marketplaceReviews.sellerId, marketplaceSellers.id))
      .where(eq(marketplaceReviews.status, 'published'))
      .orderBy(desc(marketplaceReviews.createdAt))
      .limit(6),
  ]);

  return {
    categories,
    products: products.map((product) => ({
      ...product,
      price: cents(product.priceCents),
      compareAt: product.compareAtCents ? cents(product.compareAtCents) : null,
      rating: rating(product.ratingAverage),
    })),
    sellers: sellers.map((seller) => ({
      id: seller.id,
      storeName: seller.storeName,
      slug: seller.slug,
      tagline: seller.tagline,
      payoutStatus: seller.payoutStatus,
      commissionRateBps: seller.commissionRateBps,
      rating: rating(seller.ratingAverage),
    })),
    reviews: reviews.map((review) => ({ ...review, rating: rating(review.rating) })),
  };
}

export async function listProducts(userId?: string) {
  if (!userId) {
    const products = await db.select().from(marketplaceProducts).orderBy(desc(marketplaceProducts.updatedAt)).limit(50);
    return products.map(formatProduct);
  }

  const seller = await ensureSellerForUser(userId);
  const products = await db
    .select()
    .from(marketplaceProducts)
    .where(eq(marketplaceProducts.sellerId, seller.id))
    .orderBy(desc(marketplaceProducts.updatedAt));

  return products.map(formatProduct);
}

export async function createProduct(userId: string, input: MarketplaceProductInput) {
  if (input.priceCents < 0) {
    throw new ValidationError([{ field: 'priceCents', message: 'Price must be zero or greater' }]);
  }

  const seller = await ensureSellerForUser(userId);
  const createdAt = nowIso();
  const baseSlug = slugify(input.title);
  const [product] = await db.transaction(async (tx) => {
    const createdProducts = await tx
      .insert(marketplaceProducts)
      .values({
        id: uuidv4(),
        sellerId: seller.id,
        categoryId: input.categoryId ?? null,
        title: input.title,
        slug: `${baseSlug}-${Date.now().toString(36)}`,
        description: input.description ?? null,
        status: input.status ?? 'active',
        priceCents: input.priceCents,
        stockQuantity: input.stockQuantity ?? 0,
        featured: input.featured ?? false,
        ratingAverage: 0,
        reviewCount: 0,
        metadata: {},
        createdAt,
        updatedAt: createdAt,
      })
      .returning();

    const createdProduct = createdProducts[0];
    if (!createdProduct) return createdProducts;

    await replaceProductVariants(tx, createdProduct.id, input.variants, {
      seller,
      title: input.title,
      priceCents: input.priceCents,
      stockQuantity: input.stockQuantity ?? 0,
      createdAt,
    });
    await replaceProductImages(tx, createdProduct.id, input.images, {
      title: input.title,
      createdAt,
    });

    return createdProducts;
  });

  if (!product) throw new NotFoundError('Product', input.title);
  return formatProduct(product);
}

export async function updateProduct(userId: string, productId: string, input: Partial<MarketplaceProductInput>) {
  const seller = await ensureSellerForUser(userId);
  const updatedAt = nowIso();
  const [product] = await db.transaction(async (tx) => {
    const products = await tx
      .update(marketplaceProducts)
      .set({
        ...(input.title ? { title: input.title } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.priceCents !== undefined ? { priceCents: input.priceCents } : {}),
        ...(input.categoryId !== undefined ? { categoryId: input.categoryId } : {}),
        ...(input.stockQuantity !== undefined ? { stockQuantity: input.stockQuantity } : {}),
        ...(input.status ? { status: input.status } : {}),
        ...(input.featured !== undefined ? { featured: input.featured } : {}),
        updatedAt,
      })
      .where(and(eq(marketplaceProducts.id, productId), eq(marketplaceProducts.sellerId, seller.id)))
      .returning();

    const updatedProduct = products[0];
    if (!updatedProduct) return products;

    if (input.variants) {
      await replaceProductVariants(tx, productId, input.variants, {
        seller,
        title: input.title ?? updatedProduct.title,
        priceCents: input.priceCents ?? updatedProduct.priceCents,
        stockQuantity: input.stockQuantity ?? updatedProduct.stockQuantity,
        createdAt: updatedAt,
      });
    }
    if (input.images) {
      await replaceProductImages(tx, productId, input.images, {
        title: input.title ?? updatedProduct.title,
        createdAt: updatedAt,
      });
    }

    return products;
  });

  if (!product) throw new NotFoundError('Product', productId);
  return formatProduct(product);
}

export async function listOrders(userId: string) {
  const seller = await ensureSellerForUser(userId);
  const rows = await db
    .select({
      id: marketplaceOrderItems.id,
      orderNumber: marketplaceOrders.orderNumber,
      buyerEmail: marketplaceOrders.buyerEmail,
      productTitle: marketplaceOrderItems.productTitle,
      quantity: marketplaceOrderItems.quantity,
      totalCents: marketplaceOrderItems.totalCents,
      status: marketplaceOrderItems.fulfillmentStatus,
      createdAt: marketplaceOrders.createdAt,
    })
    .from(marketplaceOrderItems)
    .innerJoin(marketplaceOrders, eq(marketplaceOrderItems.orderId, marketplaceOrders.id))
    .where(eq(marketplaceOrderItems.sellerId, seller.id))
    .orderBy(desc(marketplaceOrders.createdAt));

  return rows.map((row) => ({ ...row, total: cents(row.totalCents) }));
}

export async function updateOrderItemFulfillment(
  userId: string,
  orderItemId: string,
  fulfillmentStatus: MarketplaceFulfillmentStatus,
) {
  const seller = await ensureSellerForUser(userId);
  const [item] = await db
    .update(marketplaceOrderItems)
    .set({ fulfillmentStatus })
    .where(and(eq(marketplaceOrderItems.id, orderItemId), eq(marketplaceOrderItems.sellerId, seller.id)))
    .returning();
  if (!item) throw new NotFoundError('Marketplace order item', orderItemId);
  return item;
}

export async function getCheckoutIntentDetailsForOrder(
  orderId: string,
  buyerUserId: string | null,
): Promise<MarketplaceCheckoutIntentDetails> {
  await releaseExpiredMarketplaceReservations();

  const [order] = await db
    .select()
    .from(marketplaceOrders)
    .where(eq(marketplaceOrders.id, orderId))
    .limit(1);

  if (!order) throw new NotFoundError('Order', orderId);
  if (order.buyerUserId && order.buyerUserId !== buyerUserId) {
    throw new AppError('ORDER_FORBIDDEN', 'Order does not belong to this buyer', 403);
  }
  if (order.status !== 'pending' || order.paymentStatus !== 'unpaid') {
    throw new AppError('ORDER_NOT_PAYABLE', 'Order is not awaiting payment', 409);
  }

  const items = await db
    .select({
      sellerId: marketplaceOrderItems.sellerId,
      sellerStatus: marketplaceSellers.status,
      stripeAccountId: marketplaceSellers.stripeAccountId,
    })
    .from(marketplaceOrderItems)
    .innerJoin(marketplaceSellers, eq(marketplaceOrderItems.sellerId, marketplaceSellers.id))
    .where(eq(marketplaceOrderItems.orderId, order.id));

  if (items.length === 0) throw new NotFoundError('Order item', order.id);

  const sellerIds = new Set(items.map((item) => item.sellerId));
  if (sellerIds.size !== 1) {
    throw new AppError(
      'MULTI_SELLER_CHECKOUT_UNSUPPORTED',
      'Checkout takes one seller at a time. Remove items from other sellers to continue',
      422,
    );
  }

  const [item] = items;
  if (item?.sellerStatus !== 'active') {
    throw new AppError(
      'SELLER_NOT_ACTIVE',
      'This seller is not taking payments right now',
      422,
    );
  }
  if (!item?.stripeAccountId) {
    throw new AppError('VENDOR_NOT_READY', 'This seller has not finished setting up payments yet, so their items cannot be bought right now', 422);
  }

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    amount: order.totalCents,
    currency: order.currency,
    applicationFeeAmount: order.platformFeeCents,
    vendorAccountId: item.stripeAccountId,
    sellerId: item.sellerId,
  };
}

export async function releaseExpiredMarketplaceReservations(database: AppDatabase = db) {
  const cutoff = new Date(Date.now() - MARKETPLACE_RESERVATION_TTL_MS).toISOString();
  const expired = await database
    .select({ id: marketplaceOrders.id })
    .from(marketplaceOrders)
    .where(and(
      eq(marketplaceOrders.status, 'pending'),
      eq(marketplaceOrders.paymentStatus, 'unpaid'),
      lt(marketplaceOrders.createdAt, cutoff),
    ))
    .limit(50);

  if (expired.length === 0) return 0;

  const releasedAt = nowIso();
  for (const order of expired) {
    await database.transaction(async (tx) => {
      const items = await tx
        .select()
        .from(marketplaceOrderItems)
        .where(and(
          eq(marketplaceOrderItems.orderId, order.id),
          eq(marketplaceOrderItems.fulfillmentStatus, 'reserved'),
        ));

      for (const item of items) {
        await tx
          .update(marketplaceProducts)
          .set({
            reservedQuantity: sql`greatest(${marketplaceProducts.reservedQuantity} - ${item.quantity}, 0)`,
            updatedAt: releasedAt,
          })
          .where(eq(marketplaceProducts.id, item.productId));
      }

      await tx
        .update(marketplaceOrderItems)
        .set({ fulfillmentStatus: 'reservation_expired' })
        .where(and(
          eq(marketplaceOrderItems.orderId, order.id),
          eq(marketplaceOrderItems.fulfillmentStatus, 'reserved'),
        ));

      await tx
        .update(marketplaceOrders)
        .set({ status: 'expired', updatedAt: releasedAt })
        .where(and(
          eq(marketplaceOrders.id, order.id),
          eq(marketplaceOrders.paymentStatus, 'unpaid'),
        ));
    });
  }

  return expired.length;
}

export async function createOrder(userId: string | null, input: MarketplaceOrderInput) {
  await releaseExpiredMarketplaceReservations();

  if (input.items.length === 0) {
    throw new ValidationError([{ field: 'items', message: 'At least one product is required' }]);
  }

  const productIds = input.items.map((item) => item.productId);
  const products = await db
    .select({
      id: marketplaceProducts.id,
      sellerId: marketplaceProducts.sellerId,
      categoryId: marketplaceProducts.categoryId,
      title: marketplaceProducts.title,
      slug: marketplaceProducts.slug,
      description: marketplaceProducts.description,
      status: marketplaceProducts.status,
      priceCents: marketplaceProducts.priceCents,
      compareAtCents: marketplaceProducts.compareAtCents,
      currency: marketplaceProducts.currency,
      stockQuantity: marketplaceProducts.stockQuantity,
      reservedQuantity: marketplaceProducts.reservedQuantity,
      ratingAverage: marketplaceProducts.ratingAverage,
      reviewCount: marketplaceProducts.reviewCount,
      featured: marketplaceProducts.featured,
      metadata: marketplaceProducts.metadata,
      createdAt: marketplaceProducts.createdAt,
      updatedAt: marketplaceProducts.updatedAt,
      commissionRateBps: marketplaceSellers.commissionRateBps,
    })
    .from(marketplaceProducts)
    .innerJoin(marketplaceSellers, eq(marketplaceProducts.sellerId, marketplaceSellers.id))
    .innerJoin(users, eq(marketplaceSellers.userId, users.id))
    .where(and(
      inArray(marketplaceProducts.id, productIds),
      eq(marketplaceProducts.status, 'active'),
      eq(marketplaceSellers.status, 'active'),
    ));

  if (products.length !== productIds.length) {
    throw new NotFoundError('Product', productIds.join(','));
  }

  const productById = new Map(products.map((product) => [product.id, product]));
  for (const item of input.items) {
    const product = productById.get(item.productId);
    if (!product) continue;
    const available = product.stockQuantity - product.reservedQuantity;
    if (available < item.quantity) {
      throw new ValidationError([
        { field: 'items', message: `${product.title} only has ${available} units available` },
      ]);
    }
  }

  const subtotal = input.items.reduce((sum, item) => {
    const product = productById.get(item.productId);
    return sum + (product?.priceCents ?? 0) * item.quantity;
  }, 0);
  const platformFee = input.items.reduce((sum, item) => {
    const product = productById.get(item.productId);
    if (!product) return sum;
    return sum + Math.round(product.priceCents * item.quantity * (product.commissionRateBps / 10_000));
  }, 0);
  const createdAt = nowIso();
  const orderId = uuidv4();
  const orderNumber = `AGO-${Date.now().toString(36).toUpperCase()}`;

  await db.transaction(async (tx) => {
    await tx.insert(marketplaceOrders).values({
      id: orderId,
      buyerUserId: userId,
      orderNumber,
      status: 'pending',
      paymentStatus: 'unpaid',
      subtotalCents: subtotal,
      platformFeeCents: platformFee,
      totalCents: subtotal,
      buyerEmail: input.buyerEmail,
      buyerName: input.buyerName ?? null,
      shippingCity: input.shippingCity ?? null,
      createdAt,
      updatedAt: createdAt,
    });

    for (const item of input.items) {
      const product = productById.get(item.productId);
      if (!product) continue;
      const itemId = uuidv4();
      const totalCents = product.priceCents * item.quantity;
      const reserved = await tx
        .update(marketplaceProducts)
        .set({
          reservedQuantity: sql`${marketplaceProducts.reservedQuantity} + ${item.quantity}`,
          updatedAt: createdAt,
        })
        .where(and(
          eq(marketplaceProducts.id, product.id),
          eq(marketplaceProducts.status, 'active'),
          sql`exists (
            select 1 from marketplace_sellers
            where marketplace_sellers.id = ${marketplaceProducts.sellerId}
              and marketplace_sellers.status = 'active'
          )`,
          sql`${marketplaceProducts.stockQuantity} - ${marketplaceProducts.reservedQuantity} >= ${item.quantity}`,
        ))
        .returning({ id: marketplaceProducts.id });

      if (reserved.length === 0) {
        throw new ValidationError([
          { field: 'items', message: `${product.title} is no longer available in that quantity` },
        ]);
      }

      await tx.insert(marketplaceOrderItems).values({
        id: itemId,
        orderId,
        sellerId: product.sellerId,
        productId: product.id,
        productTitle: product.title,
        quantity: item.quantity,
        unitPriceCents: product.priceCents,
        totalCents,
        fulfillmentStatus: 'reserved',
        createdAt,
      });
    }
  });

  return {
    id: orderId,
    orderNumber,
    status: 'pending',
    paymentStatus: 'unpaid',
    total: cents(subtotal),
    platformFee: cents(platformFee),
  };
}

export async function listReviews(productId?: string) {
  const conditions = productId
    ? and(eq(marketplaceReviews.productId, productId), eq(marketplaceReviews.status, 'published'))
    : eq(marketplaceReviews.status, 'published');
  const query = db.select().from(marketplaceReviews);
  const rows = productId
    ? await query.where(conditions).orderBy(desc(marketplaceReviews.createdAt))
    : await query.where(conditions).orderBy(desc(marketplaceReviews.createdAt)).limit(50);
  return rows.map((row) => ({ ...row, rating: rating(row.rating) }));
}

export async function listReviewsForModeration(status?: MarketplaceReviewStatus) {
  const rows = await db
    .select({
      id: marketplaceReviews.id,
      title: marketplaceReviews.title,
      body: marketplaceReviews.body,
      rating: marketplaceReviews.rating,
      status: marketplaceReviews.status,
      createdAt: marketplaceReviews.createdAt,
      productTitle: marketplaceProducts.title,
      sellerName: marketplaceSellers.storeName,
      reviewerName: users.name,
      reviewerEmail: users.email,
    })
    .from(marketplaceReviews)
    .innerJoin(marketplaceProducts, eq(marketplaceReviews.productId, marketplaceProducts.id))
    .innerJoin(marketplaceSellers, eq(marketplaceReviews.sellerId, marketplaceSellers.id))
    .leftJoin(users, eq(marketplaceReviews.userId, users.id))
    .where(status ? eq(marketplaceReviews.status, status) : undefined)
    .orderBy(desc(marketplaceReviews.createdAt))
    .limit(50);

  return rows.map((row) => ({ ...row, rating: rating(row.rating) }));
}

export async function createReview(userId: string | null, input: MarketplaceReviewInput) {
  const [product] = await db
    .select()
    .from(marketplaceProducts)
    .where(eq(marketplaceProducts.id, input.productId))
    .limit(1);
  if (!product) throw new NotFoundError('Product', input.productId);

  const [review] = await db
    .insert(marketplaceReviews)
    .values({
      id: uuidv4(),
      productId: product.id,
      sellerId: product.sellerId,
      userId,
      rating: input.rating * 100,
      title: input.title,
      body: input.body ?? null,
      status: 'pending',
      createdAt: nowIso(),
    })
    .returning();

  if (!review) throw new NotFoundError('Review', input.productId);
  const [sellerUser] = await db
    .select({ email: users.email })
    .from(marketplaceSellers)
    .innerJoin(users, eq(marketplaceSellers.userId, users.id))
    .where(eq(marketplaceSellers.id, product.sellerId))
    .limit(1);
  if (sellerUser) {
    void sendEmail({
      to: sellerUser.email,
      ...marketplaceReviewNotificationEmail(product.title, input.title),
    }).catch((err) => logger.error({ err, reviewId: review.id }, 'Failed to send marketplace review notification'));
  }
  return { ...review, rating: rating(review.rating) };
}

export async function respondToReview(
  userId: string,
  reviewId: string,
  input: MarketplaceReviewResponseInput,
) {
  const seller = await ensureSellerForUser(userId);
  const [review] = await db
    .update(marketplaceReviews)
    .set({
      sellerResponse: input.sellerResponse,
      sellerRespondedAt: nowIso(),
    })
    .where(and(
      eq(marketplaceReviews.id, reviewId),
      eq(marketplaceReviews.sellerId, seller.id),
    ))
    .returning();

  if (!review) throw new NotFoundError('Review', reviewId);
  return { ...review, rating: rating(review.rating) };
}

export async function moderateReview(reviewId: string, status: MarketplaceReviewStatus) {
  const [review] = await db
    .update(marketplaceReviews)
    .set({ status })
    .where(eq(marketplaceReviews.id, reviewId))
    .returning();

  if (!review) throw new NotFoundError('Review', reviewId);
  await refreshReviewAggregates(review.productId, review.sellerId);
  return { ...review, rating: rating(review.rating) };
}

async function refreshReviewAggregates(productId: string, sellerId: string) {
  const [productStats] = await db
    .select({
      average: sql<number>`coalesce(round(avg(${marketplaceReviews.rating})), 0)::int`,
      count: sql<number>`count(*)::int`,
    })
    .from(marketplaceReviews)
    .where(and(
      eq(marketplaceReviews.productId, productId),
      eq(marketplaceReviews.status, 'published'),
    ));

  const [sellerStats] = await db
    .select({
      average: sql<number>`coalesce(round(avg(${marketplaceReviews.rating})), 0)::int`,
    })
    .from(marketplaceReviews)
    .where(and(
      eq(marketplaceReviews.sellerId, sellerId),
      eq(marketplaceReviews.status, 'published'),
    ));

  await db
    .update(marketplaceProducts)
    .set({
      ratingAverage: productStats?.average ?? 0,
      reviewCount: productStats?.count ?? 0,
      updatedAt: nowIso(),
    })
    .where(eq(marketplaceProducts.id, productId));

  await db
    .update(marketplaceSellers)
    .set({
      ratingAverage: sellerStats?.average ?? 0,
      updatedAt: nowIso(),
    })
    .where(eq(marketplaceSellers.id, sellerId));
}

export async function getAdminMarketplace() {
  const [storefront, sellers, products, orders, commissions] = await Promise.all([
    listStorefront(),
    db.select().from(marketplaceSellers).orderBy(desc(marketplaceSellers.updatedAt)).limit(100),
    db
      .select({
        id: marketplaceProducts.id,
        sellerId: marketplaceProducts.sellerId,
        title: marketplaceProducts.title,
      })
      .from(marketplaceProducts)
      .orderBy(desc(marketplaceProducts.updatedAt))
      .limit(100),
    db.select().from(marketplaceOrders).orderBy(desc(marketplaceOrders.createdAt)).limit(20),
    db.select().from(marketplaceCommissions).orderBy(desc(marketplaceCommissions.createdAt)).limit(20),
  ]);

  const totalGmv = orders.reduce((sum, order) => sum + order.totalCents, 0);
  const totalFees = commissions.reduce((sum, commission) => sum + commission.amountCents, 0);
  const activeSellerCount = sellers.filter((seller) => seller.status === 'active').length;

  return {
    metrics: [
      { label: 'Total sales', value: cents(totalGmv) },
      { label: 'Platform fees', value: cents(totalFees) },
      { label: 'Active sellers', value: String(activeSellerCount) },
      { label: 'All sellers', value: String(sellers.length) },
    ],
    sellers: sellers.map((seller) => ({
      id: seller.id,
      storeName: seller.storeName,
      slug: seller.slug,
      tagline: seller.tagline,
      status: seller.status,
      payoutStatus: seller.payoutStatus,
      commissionRateBps: seller.commissionRateBps,
      rating: rating(seller.ratingAverage),
    })),
    products,
    orders: orders.map((order) => ({ ...order, total: cents(order.totalCents) })),
    commissions: commissions.map((commission) => ({ ...commission, amount: cents(commission.amountCents) })),
    storefrontSellers: storefront.sellers.length,
    storefrontProducts: storefront.products.length,
  };
}

export async function exportProductsCsv(userId: string): Promise<string> {
  const products = await listProducts(userId);
  const rows = [
    ['title', 'status', 'price', 'stock', 'rating', 'featured'],
    ...products.map((product) => [
      product.title,
      product.status,
      product.price,
      String(product.stockQuantity),
      product.rating,
      String(product.featured),
    ]),
  ];
  return rows.map((row) => row.map(csvEscape).join(',')).join('\n');
}

export async function importProductsCsv(userId: string, csvText: string) {
  const parsed = parseCsv(csvText);
  const [header, ...records] = parsed;
  if (!header || records.length === 0) {
    throw new ValidationError([{ field: 'csv', message: 'CSV must include a header row and at least one product' }]);
  }

  const headerMap = new Map(header.map((value, index) => [normaliseHeader(value), index]));
  const errors: Array<{ row: number; message: string }> = [];
  const products = [];

  for (const [index, record] of records.entries()) {
    const rowNumber = index + 2;
    const title = csvValue(record, headerMap, 'title');
    const priceValue = csvValue(record, headerMap, 'priceCents') ?? csvValue(record, headerMap, 'price');
    const priceCents = priceValue
      ? parsePriceCents(priceValue, headerMap.has(normaliseHeader('priceCents')))
      : null;

    if (!title) {
      errors.push({ row: rowNumber, message: 'Missing title' });
      continue;
    }
    if (priceCents === null) {
      errors.push({ row: rowNumber, message: 'Missing or invalid price' });
      continue;
    }

    const status = parseProductStatus(csvValue(record, headerMap, 'status'));
    if (!status) {
      errors.push({ row: rowNumber, message: 'Status must be draft, active, or paused' });
      continue;
    }

    const stockValue = csvValue(record, headerMap, 'stockQuantity') ?? csvValue(record, headerMap, 'stock');
    const stockQuantity = stockValue ? Number.parseInt(stockValue, 10) : 0;
    if (Number.isNaN(stockQuantity) || stockQuantity < 0) {
      errors.push({ row: rowNumber, message: 'Stock must be zero or greater' });
      continue;
    }

    products.push(await createProduct(userId, {
      title,
      description: csvValue(record, headerMap, 'description') ?? undefined,
      priceCents,
      stockQuantity,
      status,
      featured: parseBoolean(csvValue(record, headerMap, 'featured')),
    }));
  }

  return {
    importedCount: products.length,
    skippedCount: errors.length,
    errors,
    products,
  };
}

function csvEscape(value: string): string {
  if (!/[",\n]/.test(value)) return value;
  return `"${value.replaceAll('"', '""')}"`;
}

function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = '';
  let quoted = false;

  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    const next = input[index + 1];

    if (char === '"' && quoted && next === '"') {
      value += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === ',' && !quoted) {
      row.push(value.trim());
      value = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && next === '\n') index += 1;
      row.push(value.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      value = '';
    } else {
      value += char;
    }
  }

  row.push(value.trim());
  if (row.some((cell) => cell.length > 0)) rows.push(row);
  return rows;
}

function normaliseHeader(value: string): string {
  return value.trim().replace(/[^a-z0-9]/gi, '').toLowerCase();
}

function csvValue(record: string[], headerMap: Map<string, number>, key: string): string | null {
  const index = headerMap.get(normaliseHeader(key));
  if (index === undefined) return null;
  const value = record[index]?.trim();
  return value ? value : null;
}

function parsePriceCents(value: string, alreadyCents: boolean): number | null {
  const cleaned = value.replace(/[$,]/g, '').trim();
  if (!cleaned) return null;
  const numeric = Number(cleaned);
  if (!Number.isFinite(numeric) || numeric < 0) return null;
  return alreadyCents ? Math.round(numeric) : Math.round(numeric * 100);
}

function parseProductStatus(value: string | null): MarketplaceProductInput['status'] | null {
  if (!value) return 'active';
  const status = value.toLowerCase();
  return status === 'draft' || status === 'active' || status === 'paused' ? status : null;
}

function parseBoolean(value: string | null): boolean {
  if (!value) return false;
  return ['1', 'true', 'yes', 'y'].includes(value.toLowerCase());
}

function formatProduct(product: ProductRow) {
  return {
    ...product,
    price: cents(product.priceCents),
    compareAt: product.compareAtCents ? cents(product.compareAtCents) : null,
    rating: rating(product.ratingAverage),
    availableQuantity: product.stockQuantity - product.reservedQuantity,
    isLowStock: product.stockQuantity <= LOW_STOCK_THRESHOLD,
  };
}

type MarketplaceTx = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function replaceProductVariants(
  tx: MarketplaceTx,
  productId: string,
  variants: MarketplaceProductVariantInput[] | undefined,
  defaults: {
    seller: SellerRow;
    title: string;
    priceCents: number;
    stockQuantity: number;
    createdAt: string;
  },
) {
  const rows = variants && variants.length > 0
    ? variants
    : [{
        name: 'Default option',
        sku: `AGO-${defaults.seller.id.slice(0, 6).toUpperCase()}-${slugify(defaults.title).slice(0, 12).toUpperCase()}`,
        priceCents: defaults.priceCents,
        stockQuantity: defaults.stockQuantity,
        active: true,
      }];

  await tx.delete(marketplaceProductVariants).where(eq(marketplaceProductVariants.productId, productId));
  await tx.insert(marketplaceProductVariants).values(rows.map((variant, index) => ({
    id: uuidv4(),
    productId,
    name: variant.name,
    sku: variant.sku ?? `AGO-${productId.slice(0, 6).toUpperCase()}-${index + 1}`,
    priceCents: variant.priceCents ?? null,
    stockQuantity: variant.stockQuantity ?? defaults.stockQuantity,
    active: variant.active ?? true,
    createdAt: defaults.createdAt,
    updatedAt: defaults.createdAt,
  })));
}

async function replaceProductImages(
  tx: MarketplaceTx,
  productId: string,
  images: MarketplaceProductImageInput[] | undefined,
  defaults: { title: string; createdAt: string },
) {
  const rows = images && images.length > 0
    ? images
    : [{
        url: `/placeholder.svg?height=720&width=960&query=stallwold-${slugify(defaults.title)}`,
        alt: `${defaults.title} product image`,
        sortOrder: 1,
      }];

  await tx.delete(marketplaceProductImages).where(eq(marketplaceProductImages.productId, productId));
  await tx.insert(marketplaceProductImages).values(rows.map((image, index) => ({
    id: uuidv4(),
    productId,
    url: image.url,
    alt: image.alt,
    sortOrder: image.sortOrder ?? index + 1,
    createdAt: defaults.createdAt,
  })));
}
