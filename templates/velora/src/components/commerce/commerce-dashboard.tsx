'use client';

import { SITE_CONFIG } from '@/lib/site-config';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ProductExportButton } from '@/components/commerce/product-export-button';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';
import { formatMoney } from '@/lib/commerce/catalog';
import type { Product, ProductStatus, ProductVariant } from '@/lib/commerce/catalog';
import type { OrderSummary, StoreMetrics } from '@/lib/commerce/service';

interface CouponRow {
  code: string;
  type: string;
  value: number;
  minOrderCents: number;
  maxUses: number;
  usedCount?: number;
  used?: number;
  startsAt: string;
  endsAt: string;
  active?: boolean;
}

interface CommerceDashboardProps {
  coupons?: CouponRow[];
  metrics?: StoreMetrics;
  orders?: OrderSummary[];
  products?: Product[];
  view: 'overview' | 'inventory' | 'orders' | 'coupons' | 'products';
}

const orderStatuses = [
  'pending_payment',
  'processing',
  'paid',
  'fulfilled',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
] as const;

const productStatuses: ProductStatus[] = ['active', 'draft', 'out_of_stock'];

interface UploadedProductImage {
  id: string;
  url: string;
  filename: string;
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function centsFromCurrency(value: FormDataEntryValue | null) {
  return Math.round(Number(value ?? 0) * 100);
}

function getErrorMessage(body: unknown, fallback: string) {
  if (
    body &&
    typeof body === 'object' &&
    'error' in body &&
    body.error &&
    typeof body.error === 'object' &&
    'message' in body.error &&
    typeof body.error.message === 'string'
  ) {
    return body.error.message;
  }
  return fallback;
}

function fieldClasses() {
  return 'h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground';
}

function ProductCreateForm() {
  const { fetchWithAuth } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<UploadedProductImage | null>(null);

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    const response = await fetchWithAuth('/api/uploads', {
      method: 'POST',
      body: formData,
    });
    setUploading(false);

    if (!response.ok) {
      toast.error(getErrorMessage(await response.json().catch(() => null), 'Image upload failed'));
      event.target.value = '';
      return;
    }

    const payload = await response.json() as { data?: UploadedProductImage };
    if (!payload.data?.url || !payload.data.id) {
      toast.error('Image upload did not return a usable URL');
      event.target.value = '';
      return;
    }

    setUploadedImage(payload.data);
    toast.success('Product image uploaded');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') ?? '').trim();
    const priceCents = centsFromCurrency(form.get('price'));
    const stock = Number(form.get('stock') ?? 0);
    const slug = slugify(String(form.get('slug') || name));
    const imageUrl = String(form.get('imageUrl') ?? '').trim();
    const imageAlt = String(form.get('imageAlt') || name).trim();
    const imagePayload = uploadedImage
      ? [{ uploadId: uploadedImage.id, url: uploadedImage.url, altText: imageAlt, sortOrder: 0 }]
      : imageUrl
        ? [{ url: imageUrl, altText: imageAlt, sortOrder: 0 }]
        : [];

    setPending(true);
    const response = await fetchWithAuth('/api/store/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug,
        categorySlug: String(form.get('categorySlug') ?? 'apparel'),
        name,
        description: String(form.get('description') || `${name} merchandising placeholder.`),
        priceCents,
        stockQuantity: stock,
        status: String(form.get('status') ?? 'draft'),
        badges: [],
        imageTone: 'from-[var(--commerce-swatch-plum)] to-[var(--commerce-swatch-blush)]',
        seoTitle: `${name} | ${SITE_CONFIG.brandName}`,
        seoDescription: String(form.get('description') || `${name} product page.`),
        digitalDelivery: form.get('digitalDelivery') === 'on',
        featured: form.get('featured') === 'on',
        popularity: 0,
        variants: [
          {
            label: 'Default',
            option: 'Standard',
            priceCents,
            stock,
          },
        ],
        images: imagePayload,
      }),
    });
    setPending(false);

    if (!response.ok) {
      toast.error(getErrorMessage(await response.json().catch(() => null), 'Product create failed'));
      return;
    }

    event.currentTarget.reset();
    setUploadedImage(null);
    toast.success('Product created');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 rounded-lg border border-border bg-card p-5 lg:grid-cols-6">
      <div className="lg:col-span-2">
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="product-name">
          Product name
        </label>
        <input id="product-name" name="name" required className={`mt-2 w-full ${fieldClasses()}`} />
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="product-category">
          Category
        </label>
        <select id="product-category" name="categorySlug" className={`mt-2 w-full ${fieldClasses()}`}>
          <option value="apparel">Apparel</option>
          <option value="home">Home</option>
          <option value="accessories">Accessories</option>
        </select>
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="product-price">
          Price
        </label>
        <input id="product-price" name="price" required min="1" step="0.01" type="number" className={`mt-2 w-full ${fieldClasses()}`} />
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="product-stock">
          Stock
        </label>
        <input id="product-stock" name="stock" required min="0" type="number" className={`mt-2 w-full ${fieldClasses()}`} />
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="product-status">
          Status
        </label>
        <select id="product-status" name="status" className={`mt-2 w-full ${fieldClasses()}`}>
          {productStatuses.map((status) => (
            <option key={status} value={status}>{status.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>
      <div className="lg:col-span-5">
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="product-description">
          Description
        </label>
        <input id="product-description" name="description" className={`mt-2 w-full ${fieldClasses()}`} />
      </div>
      <div className="lg:col-span-2">
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="product-image-upload">
          Upload image
        </label>
        <input
          id="product-image-upload"
          accept="image/*"
          type="file"
          onChange={(event) => void handleImageChange(event)}
          className={`mt-2 w-full ${fieldClasses()} pt-2`}
        />
        <p className="mt-1 text-xs text-muted-foreground">
          {uploading
            ? 'Uploading image...'
            : uploadedImage
              ? `Attached ${uploadedImage.filename}`
              : 'Optional image upload for the product gallery.'}
        </p>
      </div>
      <div className="lg:col-span-2">
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="product-image-url">
          Image URL
        </label>
        <input id="product-image-url" name="imageUrl" className={`mt-2 w-full ${fieldClasses()}`} />
        <p className="mt-1 text-xs text-muted-foreground">Use when importing CDN-hosted product media.</p>
      </div>
      <div className="lg:col-span-2">
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="product-image-alt">
          Image alt text
        </label>
        <input id="product-image-alt" name="imageAlt" className={`mt-2 w-full ${fieldClasses()}`} />
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold text-foreground lg:col-span-2">
        <input name="featured" type="checkbox" className="h-4 w-4 accent-primary" />
        Feature on storefront
      </label>
      <label className="flex items-center gap-2 text-sm font-semibold text-foreground lg:col-span-2">
        <input name="digitalDelivery" type="checkbox" className="h-4 w-4 accent-primary" />
        Digital product
      </label>
      <button
        type="submit"
        disabled={pending || uploading}
        className="self-end rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60"
      >
        {pending ? 'Creating...' : 'Create product'}
      </button>
    </form>
  );
}

function ProductImportForm() {
  const { fetchWithAuth } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const csv = String(form.get('csv') ?? '').trim();

    setPending(true);
    const response = await fetchWithAuth('/api/store/admin/products/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        csv,
        dryRun: form.get('dryRun') === 'on',
      }),
    });
    setPending(false);

    const body = await response.json().catch(() => null);
    if (!response.ok) {
      toast.error(getErrorMessage(body, 'Product import failed'));
      return;
    }

    const result = body?.data as { created?: number; updated?: number; validRows?: number; skipped?: number } | undefined;
    toast.success(
      `Import checked ${result?.validRows ?? 0} rows: ${result?.created ?? 0} created, ${result?.updated ?? 0} updated, ${result?.skipped ?? 0} skipped`,
    );
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 rounded-lg border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-display text-xl font-semibold">Bulk import products</p>
          <p className="text-sm text-muted-foreground">
            Paste CSV with slug, name, categorySlug, priceCents, stockQuantity, status, featured, digitalDelivery, and badges.
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <input name="dryRun" type="checkbox" className="h-4 w-4 accent-primary" defaultChecked />
          Dry run
        </label>
      </div>
      <textarea
        name="csv"
        aria-label="Product CSV"
        required
        rows={5}
        className="rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground"
        defaultValue={'slug,name,categorySlug,priceCents,stockQuantity,status,featured,digitalDelivery,badges\nlinen-apron,Linen apron,apparel,4900,12,draft,false,false,new'}
      />
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md border border-border px-4 py-2 text-sm font-semibold hover:bg-muted disabled:opacity-60"
        >
          {pending ? 'Importing...' : 'Run import'}
        </button>
      </div>
    </form>
  );
}

function ProductStatusForm({ product }: { product: Product }) {
  const { fetchWithAuth } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<ProductStatus>(product.status);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    const response = await fetchWithAuth(`/api/store/admin/products/${product.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    setPending(false);

    if (!response.ok) {
      toast.error(getErrorMessage(await response.json().catch(() => null), 'Product update failed'));
      return;
    }

    toast.success('Product status updated');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 flex flex-wrap items-center gap-2">
      <select
        aria-label={`Status for ${product.name}`}
        value={status}
        onChange={(event) => setStatus(event.target.value as ProductStatus)}
        className={fieldClasses()}
      >
        {productStatuses.map((option) => (
          <option key={option} value={option}>{option.replace(/_/g, ' ')}</option>
        ))}
      </select>
      <button disabled={pending} className="rounded-md border border-border px-3 py-2 text-sm font-semibold hover:bg-muted disabled:opacity-60">
        Save
      </button>
    </form>
  );
}

function ProductDeleteButton({ product }: { product: Product }) {
  const { fetchWithAuth } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleDelete() {
    if (!window.confirm(`Delete ${product.name}? This removes it from the storefront and admin catalog.`)) {
      return;
    }

    setPending(true);
    const response = await fetchWithAuth(`/api/store/admin/products/${product.id}`, {
      method: 'DELETE',
    });
    setPending(false);

    if (!response.ok) {
      toast.error(getErrorMessage(await response.json().catch(() => null), 'Product delete failed'));
      return;
    }

    toast.success('Product deleted');
    router.refresh();
  }

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => void handleDelete()}
      className="mt-5 rounded-md border border-destructive/40 px-3 py-2 text-sm font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-60"
    >
      {pending ? 'Deleting...' : 'Delete product'}
    </button>
  );
}

function VariantStockForm({ product, variant }: { product: Product; variant: ProductVariant }) {
  const { fetchWithAuth } = useAuth();
  const router = useRouter();
  const [stock, setStock] = useState(variant.stock);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    const response = await fetchWithAuth(`/api/store/admin/products/${product.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        variants: product.variants.map((candidate) => ({
          ...candidate,
          stock: candidate.id === variant.id ? stock : candidate.stock,
        })),
      }),
    });
    setPending(false);

    if (!response.ok) {
      toast.error(getErrorMessage(await response.json().catch(() => null), 'Stock update failed'));
      return;
    }

    toast.success('Stock updated');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-[minmax(0,1fr)_5rem_4rem] items-center gap-2 border-t border-border py-3">
      <div>
        <p className="text-sm font-semibold">{variant.label}: {variant.option}</p>
        <p className="text-xs text-muted-foreground">{formatMoney(variant.priceCents)}</p>
      </div>
      <input
        aria-label={`Stock for ${product.name} ${variant.option}`}
        min="0"
        type="number"
        value={stock}
        onChange={(event) => setStock(Number(event.target.value))}
        className={fieldClasses()}
      />
      <button disabled={pending} className="rounded-md border border-border px-3 py-2 text-sm font-semibold hover:bg-muted disabled:opacity-60">
        Save
      </button>
    </form>
  );
}

function OrderStatusForm({ order }: { order: OrderSummary }) {
  const { fetchWithAuth } = useAuth();
  const router = useRouter();
  const [status, setStatus] = useState(order.status);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    const response = await fetchWithAuth(`/api/store/admin/orders/${order.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status,
        label: `Admin marked order ${status.replace(/_/g, ' ')}`,
      }),
    });
    setPending(false);

    if (!response.ok) {
      toast.error(getErrorMessage(await response.json().catch(() => null), 'Order update failed'));
      return;
    }

    toast.success('Order status updated');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 flex flex-wrap justify-end gap-2">
      <select
        aria-label={`Status for order ${order.id}`}
        value={status}
        onChange={(event) => setStatus(event.target.value)}
        className={fieldClasses()}
      >
        {orderStatuses.map((option) => (
          <option key={option} value={option}>{option.replace(/_/g, ' ')}</option>
        ))}
      </select>
      <button disabled={pending} className="rounded-md border border-border px-3 py-2 text-sm font-semibold hover:bg-muted disabled:opacity-60">
        Save status
      </button>
    </form>
  );
}

function CouponCreateForm() {
  const { fetchWithAuth } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const now = new Date();
    const ends = new Date(now);
    ends.setMonth(ends.getMonth() + 3);
    const type = String(form.get('type') ?? 'percent');
    const value = type === 'shipping'
      ? centsFromCurrency(form.get('value'))
      : Number(form.get('value') ?? 10);

    setPending(true);
    const response = await fetchWithAuth('/api/store/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: String(form.get('code') ?? '').trim().toUpperCase(),
        type,
        value,
        minOrderCents: centsFromCurrency(form.get('minOrder')),
        maxUses: Number(form.get('maxUses') ?? 100),
        startsAt: now.toISOString(),
        endsAt: ends.toISOString(),
        active: true,
      }),
    });
    setPending(false);

    if (!response.ok) {
      toast.error(getErrorMessage(await response.json().catch(() => null), 'Coupon create failed'));
      return;
    }

    event.currentTarget.reset();
    toast.success('Coupon created');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 rounded-lg border border-border bg-card p-5 md:grid-cols-5">
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="coupon-code">Code</label>
        <input id="coupon-code" name="code" required className={`mt-2 w-full ${fieldClasses()}`} />
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="coupon-type">Type</label>
        <select id="coupon-type" name="type" className={`mt-2 w-full ${fieldClasses()}`}>
          <option value="percent">Percent</option>
          <option value="shipping">Shipping</option>
        </select>
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="coupon-value">Value</label>
        <input id="coupon-value" name="value" min="1" required type="number" className={`mt-2 w-full ${fieldClasses()}`} />
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="coupon-min">Min order</label>
        <input id="coupon-min" name="minOrder" min="0" step="0.01" type="number" className={`mt-2 w-full ${fieldClasses()}`} />
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="coupon-max">Max uses</label>
        <input id="coupon-max" name="maxUses" min="0" type="number" defaultValue="100" className={`mt-2 w-full ${fieldClasses()}`} />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60 md:col-start-5"
      >
        {pending ? 'Creating...' : 'Create coupon'}
      </button>
    </form>
  );
}

export function CommerceDashboard({
  coupons: couponsProp,
  metrics: metricsProp,
  orders: ordersProp,
  products: productsProp,
  view,
}: CommerceDashboardProps) {
  if (!metricsProp || !ordersProp) {
    throw new Error('CommerceDashboard requires preloaded metrics and orders.');
  }

  const metrics = metricsProp;
  const orders = ordersProp;

  if (view === 'products') {
    const products = productsProp ?? [];

    return (
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-5">
          <div>
            <p className="font-display text-xl font-semibold">Product operations</p>
            <p className="text-sm text-muted-foreground">
              Create catalog items, publish or pause products, and export the current product set.
            </p>
          </div>
          <ProductExportButton />
        </div>
        <ProductCreateForm />
        <ProductImportForm />
        <div className="grid gap-4 lg:grid-cols-2">
          {products.map((product) => (
            <article key={product.id} className="rounded-lg border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-display text-xl font-semibold">{product.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{product.categorySlug} / {product.slug}</p>
                </div>
                <p className="rounded-md bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
                  {product.status}
                </p>
              </div>
              <p className="mt-4 line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
              <div className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-muted-foreground">Price</p>
                  <p className="font-semibold">{formatMoney(product.priceCents)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Stock</p>
                  <p className="font-semibold">{product.stock}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Variants</p>
                  <p className="font-semibold">{product.variants.length}</p>
                </div>
              </div>
              <ProductStatusForm product={product} />
              <ProductDeleteButton product={product} />
            </article>
          ))}
        </div>
      </section>
    );
  }

  if (view === 'orders') {
    return (
      <section className="space-y-4">
        {orders.map((order) => (
          <article key={order.id} className="rounded-lg border border-border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-muted-foreground">{order.id}</p>
                <p className="font-display text-xl font-semibold">{order.customer}</p>
                <p className="text-sm text-muted-foreground">{order.items} items - {order.email}</p>
              </div>
              <div className="text-right">
                <p className="font-display text-2xl font-semibold">{formatMoney(order.totalCents)}</p>
                <p className="text-sm capitalize text-primary">{order.status.replace(/_/g, ' ')}</p>
                <Link
                  href={`/api/store/orders/${order.id}/invoice`}
                  prefetch={false}
                  className="mt-2 inline-flex text-sm font-semibold text-foreground underline underline-offset-4"
                >
                  Invoice
                </Link>
              </div>
            </div>
            <OrderStatusForm order={order} />
          </article>
        ))}
      </section>
    );
  }

  if (view === 'coupons') {
    const coupons = couponsProp ?? [];

    return (
      <section className="space-y-4">
        <CouponCreateForm />
        <div className="grid gap-4 md:grid-cols-2">
          {coupons.map((coupon) => {
            const used = coupon.usedCount ?? coupon.used ?? 0;
            const percent = coupon.maxUses > 0
              ? Math.min(100, Math.round((used / coupon.maxUses) * 100))
              : 0;
            return (
              <article key={coupon.code} className="rounded-lg border border-border bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-2xl font-semibold">{coupon.code}</p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {coupon.type === 'percent' ? `${coupon.value}% off` : `${formatMoney(coupon.value)} shipping credit`}
                    </p>
                  </div>
                  <span className="rounded-md bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
                    {coupon.active === false ? 'Inactive' : 'Active'}
                  </span>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">Minimum order {formatMoney(coupon.minOrderCents)}</p>
                <div className="mt-5 h-2 rounded-full bg-muted">
                  <div className="h-2 rounded-full bg-primary" style={{ width: `${percent}%` }} />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {used} / {coupon.maxUses || 'unlimited'} uses
                </p>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  if (view === 'inventory') {
    const products = (productsProp ?? metrics.lowStock).filter((product) => product.variants.length > 0);

    return (
      <section className="grid gap-4 xl:grid-cols-2">
        {products.map((product) => (
          <article key={product.id} className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-display text-xl font-semibold">{product.name}</p>
                <p className="text-sm text-muted-foreground">{product.variants.length} variants tracked</p>
              </div>
              <p className="rounded-md bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
                {product.stock} left
              </p>
            </div>
            <div className="mt-4">
              {product.variants.map((variant) => (
                <VariantStockForm key={variant.id} product={product} variant={variant} />
              ))}
            </div>
          </article>
        ))}
      </section>
    );
  }

  const heroMetrics = [
    ['Revenue', formatMoney(metrics.revenueCents), 'Across all orders'],
    ['Orders', String(metrics.orderCount), 'Placed so far'],
    ['Average order', formatMoney(metrics.averageOrderCents), 'Revenue per order'],
  ];
  const priorityOrders = orders.slice(0, 4);
  const stockPressure = metrics.lowStock.slice(0, 4);

  return (
    <section className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)]">
        <article className="rounded-lg border border-primary/20 bg-card p-6 shadow-2xl shadow-primary/10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                Sales
              </p>
              <h2 className="mt-3 max-w-2xl font-display text-3xl font-semibold tracking-normal">
                How the shop is doing
              </h2>
            </div>
            <Link
              href="/shop"
              className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              View storefront
            </Link>
          </div>
          <div className="mt-8 grid gap-3 md:grid-cols-3">
            {heroMetrics.map(([label, value, delta]) => (
              <div key={label} className="rounded-lg border border-border bg-background/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
                <p className="mt-3 font-display text-4xl font-semibold text-primary">{value}</p>
                <p className="mt-2 text-sm text-muted-foreground">{delta}</p>
              </div>
            ))}
          </div>
        </article>

        <aside className="rounded-lg border border-border bg-primary p-6 text-primary-foreground">
          <p className="text-xs font-semibold uppercase tracking-wide">Running low</p>
          <p className="mt-4 font-display text-5xl font-semibold">{stockPressure.length}</p>
          <p className="mt-3 text-sm leading-6">
            {stockPressure.length === 1 ? 'product has' : 'products have'} ten or fewer left.
          </p>
          <div className="mt-6 space-y-3">
            {stockPressure.map((product) => (
              <div key={product.id} className="rounded-md border border-primary-foreground/20 p-3">
                <p className="text-sm font-semibold">{product.name}</p>
                <p className="mt-1 text-xs">{product.stock} left across {product.variants.length} variants</p>
              </div>
            ))}
          </div>
        </aside>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <article className="rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border p-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">To send</p>
              <h2 className="font-display text-xl font-semibold">Latest orders</h2>
            </div>
            <Link href="/orders" className="text-sm font-semibold text-primary">
              Open orders
            </Link>
          </div>
          <div className="divide-y divide-border">
            {priorityOrders.map((order) => (
              <div key={order.id} className="grid gap-3 p-4 md:grid-cols-[8rem_minmax(0,1fr)_6rem_6.5rem] md:items-center">
                <p className="font-mono text-xs text-muted-foreground">{order.id}</p>
                <div>
                  <p className="text-sm font-semibold">{order.customer}</p>
                  <p className="text-xs text-muted-foreground">{order.items} items - {order.email}</p>
                </div>
                <p className="font-display text-lg font-semibold">{formatMoney(order.totalCents)}</p>
                <span className="w-fit rounded-full border border-border px-3 py-1 text-xs capitalize text-muted-foreground">
                  {order.status}
                </span>
              </div>
            ))}
          </div>
        </article>

        <aside className="rounded-lg border border-border bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Discount codes</p>
          <div className="mt-4 space-y-4">
            {metrics.couponUsage.slice(0, 3).map((coupon) => (
              <div key={coupon.code}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-semibold">{coupon.code}</span>
                  <span className="text-muted-foreground">{coupon.used} / {coupon.maxUses}</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full bg-primary"
                    style={{ width: `${Math.round((coupon.used / coupon.maxUses) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
