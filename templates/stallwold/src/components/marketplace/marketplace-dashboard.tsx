'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BadgeCheck,
  Boxes,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Download,
  ExternalLink,
  HandCoins,
  LayoutDashboard,
  MessageSquareText,
  PackagePlus,
  Pencil,
  Save,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Tags,
  Truck,
  Upload,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

type DashboardData = {
  seller: {
    id: string;
    storeName: string;
    tagline: string | null;
    bio: string | null;
    payoutStatus: string;
    commissionRateBps: number;
    ratingAverage: number;
    stripeAccountId: string | null;
  };
  metrics: Array<{ label: string; value: string; helper: string }>;
  products: Array<{
    id: string;
    title: string;
    categoryId: string | null;
    status: string;
    price: string;
    stockQuantity: number;
    isLowStock: boolean;
    rating: string;
    featured: boolean;
  }>;
  orders: Array<{
    id: string;
    orderNumber: string;
    buyerEmail: string;
    productTitle: string;
    quantity: number;
    status: string;
    total: string;
  }>;
  reviews: Array<{
    id: string;
    productTitle: string;
    title: string;
    rating: string;
    status: string;
    sellerResponse: string | null;
    sellerRespondedAt: string | null;
  }>;
  commissions: Array<{
    id: string;
    status: string;
    amount: string;
    payoutReference: string | null;
  }>;
  categories: Array<{
    id: string;
    name: string;
    description: string | null;
    featured: boolean;
    sortOrder: number;
  }>;
};

type AdminMarketplaceData = {
  metrics: Array<{ label: string; value: string }>;
  sellers: Array<{
    id: string;
    storeName: string;
    tagline: string | null;
    status: string;
    payoutStatus: string;
    commissionRateBps: number;
    rating: string;
  }>;
  products: Array<{ id: string; sellerId: string; title: string }>;
  orders: Array<{ id: string; status: string; total: string }>;
  commissions: Array<{ id: string; sellerId: string; status: string; amount: string }>;
};

type ModerationReview = {
  id: string;
  title: string;
  body: string | null;
  rating: string;
  status: string;
  createdAt: string;
  productTitle: string;
  sellerName: string;
  reviewerName: string | null;
  reviewerEmail: string | null;
};

type FetchWithAuth = (url: string, options?: RequestInit) => Promise<Response>;

type SimplePageKind =
  | 'products'
  | 'orders'
  | 'payouts'
  | 'sellers'
  | 'categories'
  | 'moderation'
  | 'reports';

const pageMeta: Record<SimplePageKind, { title: string; subtitle: string }> = {
  products: {
    title: 'Product catalogue',
    subtitle: 'Add and edit your listings, prices and stock.',
  },
  orders: {
    title: 'Orders',
    subtitle: 'See what has been ordered and mark orders as shipped.',
  },
  payouts: {
    title: 'Payouts',
    subtitle: 'See the commission owed on each sale and mark payouts as paid.',
  },
  sellers: {
    title: 'Seller directory',
    subtitle: 'Every seller on the marketplace, with their status, listings and payouts.',
  },
  categories: {
    title: 'Categories',
    subtitle: 'The categories shoppers use to browse the marketplace.',
  },
  moderation: {
    title: 'Reviews to check',
    subtitle: 'Read new product reviews before they appear on the marketplace.',
  },
  reports: {
    title: 'Marketplace reports',
    subtitle: 'Sales, stock and commission at a glance.',
  },
};

const emptyProductForm = {
  title: '',
  description: '',
  price: '99',
  stockQuantity: '10',
  categoryId: '',
  status: 'active',
  featured: false,
};

const emptyCategoryForm = {
  name: '',
  description: '',
  sortOrder: '0',
  featured: false,
};

export function MarketplaceDashboard() {
  return <MarketplaceSurface mode="dashboard" />;
}

export function MarketplaceSimplePage({ kind }: { kind: SimplePageKind }) {
  return <MarketplaceSurface mode={kind} />;
}

function MarketplaceSurface({ mode }: { mode: 'dashboard' | SimplePageKind }) {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth, logout } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setError(null);
      const response = await fetchWithAuth('/api/marketplace/dashboard');
      if (response.status === 401) {
        await logout();
        return;
      }
      if (!response.ok) {
        setError('Your dashboard could not be loaded. Please refresh the page.');
        return;
      }
      const payload = (await response.json()) as { data: DashboardData };
      setData(payload.data);
    } catch {
      setError('Your dashboard could not be loaded. Please refresh the page.');
    }
  }, [fetchWithAuth, logout]);

  useEffect(() => {
    if (authLoading || !isAuthenticated || mode === 'moderation') return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Marketplace dashboard data is loaded from an authenticated external API after session bootstrap.
    void loadDashboard();
  }, [authLoading, isAuthenticated, loadDashboard, mode]);

  if (authLoading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-80 animate-pulse rounded-md bg-muted" />
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-28 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
        <div className="h-96 animate-pulse rounded-lg bg-muted" />
      </div>
    );
  }

  if (mode === 'moderation') {
    return <AdminModerationQueue fetchWithAuth={fetchWithAuth} />;
  }

  if (error && !data) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center">
        <p className="text-sm text-muted-foreground">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-80 animate-pulse rounded-md bg-muted" />
        <div className="h-96 animate-pulse rounded-lg bg-muted" />
      </div>
    );
  }

  if (mode === 'dashboard') {
    return (
      <SellerCommandCenter
        data={data}
        fetchWithAuth={fetchWithAuth}
        onRefresh={loadDashboard}
      />
    );
  }

  return (
    <SimpleMarketplaceView
      data={data}
      kind={mode}
      fetchWithAuth={fetchWithAuth}
      onRefresh={loadDashboard}
    />
  );
}

function AdminModerationQueue({ fetchWithAuth }: { fetchWithAuth: FetchWithAuth }) {
  const [reviews, setReviews] = useState<ModerationReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetchWithAuth('/api/marketplace/admin/reviews?status=pending');
      if (!response.ok) {
        setMessage('Reviews could not be loaded. Please try again.');
        setReviews([]);
        return;
      }
      const payload = (await response.json()) as { data: { reviews: ModerationReview[] } };
      setReviews(payload.data.reviews);
    } catch {
      setMessage('Reviews could not be loaded. Please try again.');
      setReviews([]);
    } finally {
      setIsLoading(false);
    }
  }, [fetchWithAuth]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Admin moderation data is loaded from an authenticated external API after session bootstrap.
    void loadReviews();
  }, [loadReviews]);

  async function moderateReview(reviewId: string, status: 'published' | 'rejected') {
    setMessage(null);
    const response = await fetchWithAuth(`/api/marketplace/admin/reviews/${reviewId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) {
      setMessage('That review could not be updated. Please try again.');
      return;
    }
    await loadReviews();
    setMessage(status === 'published' ? 'Review published' : 'Review rejected');
  }

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-border bg-card p-6">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <ShieldCheck className="size-4 text-primary" />
          <span>Admin</span>
        </div>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-normal text-foreground">
          Reviews to check
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          New reviews wait here until an admin publishes them.
        </p>
      </section>

      {message && (
        <p className="rounded-md border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          {message}
        </p>
      )}

      <section className="rounded-lg border border-border bg-card">
        <div className="border-b border-border p-4">
          <p className="text-sm font-semibold text-foreground">Pending reviews</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Publish a review to show it on the product page, or reject it.
          </p>
        </div>
        <div className="divide-y divide-border">
          {isLoading && <p className="p-4 text-sm text-muted-foreground">Loading reviews...</p>}
          {!isLoading && reviews.length === 0 && (
            <p className="p-4 text-sm text-muted-foreground">No pending reviews.</p>
          )}
          {reviews.map((review) => (
            <article key={review.id} className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_auto]">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-normal text-muted-foreground">
                  <span>{review.productTitle}</span>
                  <span>{review.sellerName}</span>
                  <span>{review.rating} stars</span>
                </div>
                <h2 className="mt-2 text-base font-semibold text-foreground">{review.title}</h2>
                {review.body && (
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{review.body}</p>
                )}
                <p className="mt-2 text-xs text-muted-foreground">
                  {review.reviewerName ?? review.reviewerEmail ?? 'Anonymous reviewer'}
                </p>
              </div>
              <div className="flex flex-wrap items-start gap-2">
                <button
                  type="button"
                  onClick={() => void moderateReview(review.id, 'published')}
                  className="inline-flex items-center gap-2 rounded-md border border-border bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"
                >
                  <BadgeCheck className="size-3.5" />
                  Publish
                </button>
                <button
                  type="button"
                  onClick={() => void moderateReview(review.id, 'rejected')}
                  className="rounded-md border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground"
                >
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function SellerCommandCenter({
  data,
  fetchWithAuth,
  onRefresh,
}: {
  data: DashboardData;
  fetchWithAuth: FetchWithAuth;
  onRefresh: () => Promise<void>;
}) {
  const priorityOrders = data.orders.slice(0, 5);
  const lowStockProducts = data.products.filter((product) => product.isLowStock);

  return (
    <div className="space-y-8">
      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="rounded-lg border border-border bg-card p-6">
          <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-muted-foreground">
            <Store className="size-4 text-primary" />
            <span>Seller dashboard</span>
            <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
              {statusLabel(data.seller.payoutStatus)}
            </span>
          </div>
          <h1 className="mt-5 max-w-3xl font-display text-4xl font-semibold tracking-normal text-foreground md:text-5xl">
            {data.seller.storeName}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">
            {data.seller.tagline ?? 'Your products, orders, reviews and payouts in one place.'}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              <PackagePlus className="size-4" />
              Manage products
            </Link>
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground"
            >
              View storefront
              <ChevronRight className="size-4" />
            </Link>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-primary p-6 text-primary-foreground">
          <HandCoins className="mb-12 size-7" />
          <p className="text-sm font-medium opacity-80">Platform commission</p>
          <p className="mt-2 text-5xl font-semibold">{data.seller.commissionRateBps / 100}%</p>
          <p className="mt-4 text-sm leading-6 opacity-85">
            The marketplace keeps this share of each sale. The rest is paid to you through Stripe.
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        {data.metrics.map((metric) => (
          <div key={metric.label} className="rounded-lg border border-border bg-card p-5">
            <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">{metric.label}</p>
            <p className="mt-3 text-3xl font-semibold text-foreground">{metric.value}</p>
            <p className="mt-2 text-sm text-muted-foreground">{metric.helper}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="rounded-lg border border-border bg-card">
          <PanelHeader icon={ClipboardList} title="Incoming orders" actionHref="/orders" actionLabel="Open orders" />
          <div className="divide-y divide-border">
            {priorityOrders.map((order) => (
              <div key={order.id} className="grid gap-3 p-4 md:grid-cols-[9rem_minmax(0,1fr)_7rem_6rem] md:items-center">
                <div>
                  <p className="text-sm font-semibold text-foreground">{order.orderNumber}</p>
                  <p className="text-xs text-muted-foreground">{order.buyerEmail}</p>
                </div>
                <p className="text-sm text-muted-foreground">{order.productTitle}</p>
                <p className="text-sm font-semibold text-foreground">{order.total}</p>
                <span className="w-fit rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                  {statusLabel(order.status)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card">
          <PanelHeader icon={Boxes} title="Stock" actionHref="/products" actionLabel="Products" />
          <div className="space-y-3 p-4">
            {(lowStockProducts.length > 0 ? lowStockProducts : data.products.slice(0, 3)).map((product) => (
              <div key={product.id} className="rounded-md border border-border bg-background p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-foreground">{product.title}</p>
                  <span className="text-sm text-muted-foreground">{product.stockQuantity} left</span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {product.isLowStock ? 'Running low' : 'In stock'} - {product.price}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <ProductRail products={data.products.slice(0, 4)} />
        <ReviewQueue
          reviews={data.reviews}
          fetchWithAuth={fetchWithAuth}
          onRefresh={onRefresh}
        />
        <PayoutPanel
          commissions={data.commissions}
          fetchWithAuth={fetchWithAuth}
          onRefresh={onRefresh}
        />
      </section>

      <SellerSettingsPanel
        seller={data.seller}
        fetchWithAuth={fetchWithAuth}
        onRefresh={onRefresh}
      />
    </div>
  );
}

function SimpleMarketplaceView({
  data,
  kind,
  fetchWithAuth,
  onRefresh,
}: {
  data: DashboardData;
  kind: SimplePageKind;
  fetchWithAuth: FetchWithAuth;
  onRefresh: () => Promise<void>;
}) {
  const meta = pageMeta[kind];
  const Icon = kind === 'orders'
    ? Truck
    : kind === 'payouts'
      ? CircleDollarSign
      : kind === 'sellers'
        ? Store
        : kind === 'categories'
          ? Tags
          : kind === 'moderation'
            ? ShieldCheck
            : kind === 'reports'
              ? LayoutDashboard
              : ShoppingBag;

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Icon className="size-4 text-primary" />
              <span>Dashboard</span>
            </div>
            <h1 className="mt-4 font-display text-4xl font-semibold tracking-normal text-foreground">{meta.title}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{meta.subtitle}</p>
          </div>
          {kind === 'products' && (
            <button
              type="button"
              onClick={() => void exportProductsCsv(fetchWithAuth)}
              className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground"
            >
              <Download className="size-4" />
              Export CSV
            </button>
          )}
        </div>
      </section>

      {kind === 'products' && (
        <ProductCataloguePage
          data={data}
          fetchWithAuth={fetchWithAuth}
          onRefresh={onRefresh}
        />
      )}
      {kind === 'orders' && (
        <OrderOperationsPage
          data={data}
          fetchWithAuth={fetchWithAuth}
          onRefresh={onRefresh}
        />
      )}
      {kind === 'payouts' && (
        <PayoutOperationsPage
          data={data}
          fetchWithAuth={fetchWithAuth}
          onRefresh={onRefresh}
        />
      )}
      {kind === 'sellers' && (
        <SellerDirectoryPage fetchWithAuth={fetchWithAuth} />
      )}
      {kind === 'categories' && (
        <CategoryStudioPage
          data={data}
          fetchWithAuth={fetchWithAuth}
          onRefresh={onRefresh}
        />
      )}
      {kind === 'reports' && <MarketplaceReportsPage data={data} />}
    </div>
  );
}

function ProductCataloguePage({
  data,
  fetchWithAuth,
  onRefresh,
}: {
  data: DashboardData;
  fetchWithAuth: FetchWithAuth;
  onRefresh: () => Promise<void>;
}) {
  const featured = data.products.filter((product) => product.featured);
  const lowStock = data.products.filter((product) => product.isLowStock);
  const [formOpen, setFormOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState(emptyProductForm);
  const [message, setMessage] = useState<string | null>(null);

  function startProductEdit(product: DashboardData['products'][number]) {
    const priceValue = product.price.replace(/[^0-9.]/g, '') || '0';
    setEditingProductId(product.id);
    setProductForm({
      title: product.title,
      description: '',
      price: priceValue,
      stockQuantity: String(product.stockQuantity),
      categoryId: product.categoryId ?? '',
      status: product.status,
      featured: product.featured,
    });
    setFormOpen(true);
  }

  async function saveProduct() {
    setMessage(null);
    const categoryId = productForm.categoryId || (editingProductId ? null : undefined);
    const body = {
      title: productForm.title,
      description: productForm.description || undefined,
      priceCents: Math.round(Number(productForm.price || 0) * 100),
      stockQuantity: Number(productForm.stockQuantity || 0),
      ...(categoryId !== undefined ? { categoryId } : {}),
      status: productForm.status as 'draft' | 'active' | 'paused',
      featured: productForm.featured,
    };
    const response = await fetchWithAuth(
      editingProductId ? `/api/marketplace/products/${editingProductId}` : '/api/marketplace/products',
      {
        method: editingProductId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      },
    );
    if (!response.ok) {
      setMessage('Product could not be saved');
      return;
    }
    setMessage(editingProductId ? 'Product updated' : 'Product created');
    setEditingProductId(null);
    setProductForm(emptyProductForm);
    setFormOpen(false);
    await onRefresh();
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <section className="rounded-lg border border-border bg-card p-5 xl:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-foreground">Add or edit a product</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Set the title, price, stock and category. Featured products show first on the marketplace.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingProductId(null);
              setProductForm(emptyProductForm);
              setFormOpen((open) => !open);
            }}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            <PackagePlus className="size-4" />
            New product
          </button>
        </div>
        {formOpen && (
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <label className="space-y-2 text-sm">
              <span className="font-medium text-foreground">Title</span>
              <input
                value={productForm.title}
                onChange={(event) => setProductForm((form) => ({ ...form, title: event.target.value }))}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-foreground">Price</span>
              <input
                type="number"
                min="0"
                value={productForm.price}
                onChange={(event) => setProductForm((form) => ({ ...form, price: event.target.value }))}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-foreground">Stock</span>
              <input
                type="number"
                min="0"
                value={productForm.stockQuantity}
                onChange={(event) => setProductForm((form) => ({ ...form, stockQuantity: event.target.value }))}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-foreground">Category</span>
              <select
                value={productForm.categoryId}
                onChange={(event) => setProductForm((form) => ({ ...form, categoryId: event.target.value }))}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
              >
                <option value="">Unassigned</option>
                {data.categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-foreground">Status</span>
              <select
                value={productForm.status}
                onChange={(event) => setProductForm((form) => ({ ...form, status: event.target.value }))}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
              >
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
              </select>
            </label>
            <label className="flex items-center gap-2 pt-8 text-sm font-medium text-foreground">
              <input
                type="checkbox"
                checked={productForm.featured}
                onChange={(event) => setProductForm((form) => ({ ...form, featured: event.target.checked }))}
              />
              Featured
            </label>
            <label className="space-y-2 text-sm md:col-span-2">
              <span className="font-medium text-foreground">Description</span>
              <textarea
                value={productForm.description}
                onChange={(event) => setProductForm((form) => ({ ...form, description: event.target.value }))}
                className="min-h-24 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
              />
            </label>
            <div className="flex items-end gap-2">
              <button
                type="button"
                onClick={() => void saveProduct()}
                className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
              >
                {editingProductId ? 'Save product' : 'Create product'}
              </button>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-md border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
        {message && <p className="mt-3 text-sm text-muted-foreground">{message}</p>}
      </section>
      <section className="rounded-lg border border-border bg-card">
        <div className="border-b border-border p-4">
          <p className="text-sm font-semibold text-foreground">Your listings</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Status, stock and reviews for each listing.
          </p>
        </div>
        <div className="grid gap-3 p-4 md:grid-cols-2">
          {data.products.map((product) => (
            <article key={product.id} className="rounded-md border border-border bg-background p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">{product.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{statusLabel(product.status)}, {product.price}</p>
                </div>
                {product.featured && <BadgeCheck className="size-4 text-primary" />}
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.max(8, Math.min(product.stockQuantity, 100))}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span>{product.stockQuantity} in stock</span>
                <span>{product.rating} rating</span>
              </div>
              <button
                type="button"
                onClick={() => startProductEdit(product)}
                className="mt-4 inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted"
              >
                <Pencil className="size-3.5" />
                Edit listing
              </button>
            </article>
          ))}
        </div>
      </section>

      <aside className="space-y-4">
        <div className="rounded-lg border border-border bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
            Featured
          </p>
          <p className="mt-3 text-4xl font-semibold text-foreground">{featured.length}</p>
          <p className="mt-2 text-sm text-muted-foreground">Listings shown first on the marketplace.</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
            Low stock
          </p>
          <p className="mt-3 text-4xl font-semibold text-foreground">{lowStock.length}</p>
          <p className="mt-2 text-sm text-muted-foreground">Listings that are running out.</p>
        </div>
        <ProductImportPanel fetchWithAuth={fetchWithAuth} onRefresh={onRefresh} />
      </aside>
    </div>
  );
}

function OrderOperationsPage({
  data,
  fetchWithAuth,
  onRefresh,
}: {
  data: DashboardData;
  fetchWithAuth: FetchWithAuth;
  onRefresh: () => Promise<void>;
}) {
  const columns = ['reserved', 'queued', 'processing', 'packed', 'shipped', 'delivered', 'payment_failed', 'reservation_expired'];
  const statusOptions = ['reserved', 'queued', 'processing', 'packed', 'shipped', 'delivered'];
  const [message, setMessage] = useState<string | null>(null);

  async function updateFulfillment(orderItemId: string, fulfillmentStatus: string) {
    setMessage(null);
    const response = await fetchWithAuth(`/api/marketplace/orders/items/${orderItemId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fulfillmentStatus }),
    });
    if (!response.ok) {
      setMessage('Fulfilment status could not be updated');
      return;
    }
    setMessage('Fulfilment status updated');
    await onRefresh();
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <section className="grid gap-3 md:grid-cols-4">
        {columns.map((status) => {
          const orders = data.orders.filter((order) => order.status === status);
          return (
            <div key={status} className="rounded-lg border border-border bg-card p-5">
              <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">{statusLabel(status)}</p>
              <p className="mt-3 text-3xl font-semibold text-foreground">{orders.length}</p>
              <p className="mt-2 text-sm text-muted-foreground">Orders in this fulfilment state</p>
            </div>
          );
        })}
      </section>

      <section className="rounded-lg border border-border bg-card xl:col-span-1">
        <div className="border-b border-border p-4">
          <p className="text-sm font-semibold text-foreground">Orders to send</p>
          <p className="mt-1 text-xs text-muted-foreground">Who ordered what, how many, and whether it has been sent.</p>
          {message && <p className="mt-2 text-xs text-muted-foreground">{message}</p>}
        </div>
        <div className="divide-y divide-border">
          {data.orders.map((order) => (
            <article key={order.id} className="grid gap-3 p-4 md:grid-cols-[8rem_minmax(0,1fr)_5rem_10rem] md:items-center">
              <div>
                <p className="text-sm font-semibold text-foreground">{order.orderNumber}</p>
                <p className="text-xs text-muted-foreground">{order.buyerEmail}</p>
              </div>
              <p className="text-sm text-muted-foreground">{order.productTitle}</p>
              <p className="text-sm text-foreground">x{order.quantity}</p>
              <select
                value={order.status}
                onChange={(event) => void updateFulfillment(order.id, event.target.value)}
                className="rounded-md border border-border bg-background px-3 py-2 text-xs font-medium text-foreground"
                aria-label={`Fulfilment status for ${order.orderNumber}`}
              >
                <option value="reserved">Reserved</option>
                <option value="queued">Queued</option>
                <option value="processing">Processing</option>
                <option value="packed">Packed</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                {statusOptions.includes(order.status) ? null : (
                  <option value={order.status}>{statusLabel(order.status)}</option>
                )}
              </select>
            </article>
          ))}
        </div>
      </section>

      <aside className="rounded-lg border border-border bg-primary p-6 text-primary-foreground xl:row-span-2">
        <Truck className="mb-10 size-7" />
        <p className="text-sm font-medium opacity-80">Shipping</p>
        <p className="mt-3 text-2xl font-semibold">Sellers ship their own orders.</p>
        <p className="mt-4 text-sm leading-6 opacity-85">
          Mark an order as shipped once you have sent it. Shipping labels and courier
          tracking are not included.
        </p>
      </aside>
    </div>
  );
}

function PayoutOperationsPage({
  data,
  fetchWithAuth,
  onRefresh,
}: {
  data: DashboardData;
  fetchWithAuth: FetchWithAuth;
  onRefresh: () => Promise<void>;
}) {
  const pending = data.commissions.filter((commission) => commission.status !== 'paid');
  const paid = data.commissions.filter((commission) => commission.status === 'paid');

  return (
    <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <aside className="space-y-4">
        <div className="rounded-lg border border-border bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">Unpaid</p>
          <p className="mt-3 text-4xl font-semibold text-foreground">{pending.length}</p>
          <p className="mt-2 text-sm text-muted-foreground">Sales not yet included in a payout.</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">Paid</p>
          <p className="mt-3 text-4xl font-semibold text-foreground">{paid.length}</p>
          <p className="mt-2 text-sm text-muted-foreground">Sales already included in a payout.</p>
        </div>
      </aside>

      <PayoutPanel
        commissions={data.commissions}
        fetchWithAuth={fetchWithAuth}
        onRefresh={onRefresh}
      />
    </div>
  );
}

function SellerDirectoryPage({
  fetchWithAuth,
}: {
  fetchWithAuth: FetchWithAuth;
}) {
  const [adminData, setAdminData] = useState<AdminMarketplaceData | null>(null);
  const [selectedSellerId, setSelectedSellerId] = useState('');
  const [sellerStatus, setSellerStatus] = useState('active');
  const [commissionRate, setCommissionRate] = useState('12');
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadAdminDirectory = useCallback(async (preferredSellerId = '') => {
    setIsLoading(true);
    setMessage(null);
    try {
      const response = await fetchWithAuth('/api/marketplace/admin');
      if (!response.ok) {
        setMessage('The seller list could not be loaded');
        return;
      }
      const payload = (await response.json()) as { data: AdminMarketplaceData };
      setAdminData(payload.data);
      const nextSellerId = preferredSellerId || payload.data.sellers[0]?.id || '';
      const nextSeller = payload.data.sellers.find((seller) => seller.id === nextSellerId);
      setSelectedSellerId(nextSellerId);
      setSellerStatus(nextSeller?.status ?? 'active');
      setCommissionRate(String((nextSeller?.commissionRateBps ?? 1200) / 100));
    } finally {
      setIsLoading(false);
    }
  }, [fetchWithAuth]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Admin seller directory data loads from an authenticated external API after session bootstrap.
    void loadAdminDirectory();
  }, [loadAdminDirectory]);

  async function saveCommission() {
    if (!selectedSellerId) return;
    setMessage(null);
    const parsedCommissionRate = Number(commissionRate);
    if (
      commissionRate.trim() === ''
      || !Number.isFinite(parsedCommissionRate)
      || parsedCommissionRate < 0
      || parsedCommissionRate > 50
    ) {
      setMessage('Enter a commission between 0% and 50%.');
      return;
    }
    const response = await fetchWithAuth(`/api/marketplace/admin/sellers/${selectedSellerId}/commission`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ commissionRateBps: Math.round(parsedCommissionRate * 100) }),
    });
    if (!response.ok) {
      setMessage('Commission could not be saved');
      return;
    }
    setMessage('Commission saved');
    await loadAdminDirectory(selectedSellerId);
  }

  async function saveSellerStatus() {
    if (!selectedSellerId) return;
    setMessage(null);
    const response = await fetchWithAuth(`/api/marketplace/admin/sellers/${selectedSellerId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: sellerStatus }),
    });
    if (!response.ok) {
      setMessage('Status could not be saved');
      return;
    }
    setMessage('Status saved');
    await loadAdminDirectory(selectedSellerId);
  }

  const selectedSeller = adminData?.sellers.find((seller) => seller.id === selectedSellerId)
    ?? adminData?.sellers[0]
    ?? null;

  if (isLoading) {
    return <div className="h-80 animate-pulse rounded-lg bg-muted" />;
  }

  if (!adminData) {
    return (
      <div className="rounded-lg border border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">{message ?? 'The seller list could not be loaded.'}</p>
      </div>
    );
  }

  const selectedSellerProducts = selectedSeller
    ? adminData.products.filter((product) => product.sellerId === selectedSeller.id)
    : [];
  const selectedSellerCommissions = selectedSeller
    ? adminData.commissions.filter((commission) => commission.sellerId === selectedSeller.id)
    : [];

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <section className="rounded-lg border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <Store className="size-5 text-primary" />
            <p className="text-sm font-semibold text-foreground">Sellers</p>
            <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
              {adminData.sellers.length} active sellers
            </span>
          </div>
          <button
            type="button"
            onClick={() => void loadAdminDirectory(selectedSellerId)}
            className="rounded-md border border-border px-3 py-2 text-xs font-semibold text-foreground"
          >
            Refresh
          </button>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-4">
          {adminData.metrics.map((metric) => (
            <MetricCard key={metric.label} label={metric.label} value={metric.value} helper="Across the marketplace" />
          ))}
        </div>
        <div className="mt-6 overflow-hidden rounded-lg border border-border">
          {adminData.sellers.map((seller) => (
            <button
              key={seller.id}
              type="button"
              onClick={() => {
                setSelectedSellerId(seller.id);
                setSellerStatus(seller.status);
                setCommissionRate(String(seller.commissionRateBps / 100));
              }}
              className={`flex w-full items-center justify-between gap-4 border-b border-border px-4 py-3 text-left text-sm last:border-b-0 ${
                selectedSeller?.id === seller.id ? 'bg-muted' : 'bg-background'
              }`}
            >
              <span>
                <span className="block font-semibold text-foreground">{seller.storeName}</span>
                <span className="block text-muted-foreground">{seller.tagline ?? 'No tagline set'}</span>
              </span>
              <span className="text-right text-xs text-muted-foreground">
                <span className="block">{statusLabel(seller.status)}</span>
                <span className="block">{seller.payoutStatus}</span>
                <span className="block">{seller.rating} rating</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <aside className="rounded-lg border border-border bg-card p-5">
        {selectedSeller ? (
          <>
            <div className="flex items-center gap-3">
              <Store className="size-5 text-primary" />
              <p className="text-sm font-semibold text-foreground">{selectedSeller.storeName}</p>
            </div>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              {selectedSeller.tagline ?? 'This seller has not added a tagline yet.'}
            </p>
            <div className="mt-5 grid gap-3">
              <MetricCard label="Products" value={String(selectedSellerProducts.length)} helper="Listings from this seller" />
              <MetricCard label="Sales" value={String(selectedSellerCommissions.length)} helper="Sales with commission recorded" />
              <MetricCard label="Status" value={statusLabel(selectedSeller.status)} helper="Set by an admin" />
              <MetricCard label="Payout" value={statusLabel(selectedSeller.payoutStatus)} helper="Stripe payout account" />
            </div>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">No sellers found.</p>
        )}
      </aside>

      <aside className="rounded-lg border border-border bg-card p-5 xl:col-start-2">
        <p className="text-sm font-semibold text-foreground">Seller status</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Only active sellers appear on the marketplace and can take orders.
        </p>
        <div className="mt-5 border-t border-border pt-5">
          <label className="space-y-2 text-sm">
            <span className="font-medium text-foreground">Trust status</span>
            <select
              value={sellerStatus}
              onChange={(event) => setSellerStatus(event.target.value)}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
            >
              <option value="pending">Pending review</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="rejected">Rejected</option>
            </select>
          </label>
          <button
            type="button"
            onClick={() => void saveSellerStatus()}
            disabled={!selectedSellerId}
            className="mt-3 w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            Save status
          </button>
        </div>
      </aside>

      <aside className="rounded-lg border border-border bg-card p-5 xl:col-start-2">
        <p className="text-sm font-semibold text-foreground">Commission for this seller</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Replaces the marketplace&rsquo;s usual commission for the seller selected above.
        </p>
        <div className="mt-5 border-t border-border pt-5">
          <label className="space-y-2 text-sm">
            <span className="font-medium text-foreground">Commission override (%)</span>
            <input
              type="number"
              min="0"
              max="50"
              step="0.5"
              value={commissionRate}
              onChange={(event) => setCommissionRate(event.target.value)}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
            />
          </label>
          <button
            type="button"
            onClick={() => void saveCommission()}
            disabled={!selectedSellerId}
            className="mt-3 w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            Save commission
          </button>
          {message && <p className="mt-2 text-xs text-muted-foreground">{message}</p>}
        </div>
      </aside>
    </div>
  );
}

function CategoryStudioPage({
  data,
  fetchWithAuth,
  onRefresh,
}: {
  data: DashboardData;
  fetchWithAuth: FetchWithAuth;
  onRefresh: () => Promise<void>;
}) {
  const [categoryForm, setCategoryForm] = useState(emptyCategoryForm);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  function startCategoryEdit(category: DashboardData['categories'][number]) {
    setEditingCategoryId(category.id);
    setCategoryForm({
      name: category.name,
      description: category.description ?? '',
      sortOrder: String(category.sortOrder),
      featured: category.featured,
    });
  }

  async function saveCategory() {
    setMessage(null);
    const response = await fetchWithAuth(
      editingCategoryId ? `/api/marketplace/categories/${editingCategoryId}` : '/api/marketplace/categories',
      {
        method: editingCategoryId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: categoryForm.name,
          description: categoryForm.description || null,
          sortOrder: Number(categoryForm.sortOrder || 0),
          featured: categoryForm.featured,
        }),
      },
    );
    if (!response.ok) {
      setMessage('Category could not be saved');
      return;
    }
    setMessage(editingCategoryId ? 'Category updated' : 'Category created');
    setEditingCategoryId(null);
    setCategoryForm(emptyCategoryForm);
    await onRefresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <aside className="rounded-lg border border-border bg-card p-5">
        <Tags className="mb-8 size-6 text-primary" />
        <p className="text-sm font-semibold text-foreground">Categories</p>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Shoppers browse the marketplace by these categories.
        </p>
        <div className="mt-5 space-y-3">
          <input
            value={categoryForm.name}
            onChange={(event) => setCategoryForm((form) => ({ ...form, name: event.target.value }))}
            placeholder="Category name"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
          />
          <textarea
            value={categoryForm.description}
            onChange={(event) => setCategoryForm((form) => ({ ...form, description: event.target.value }))}
            placeholder="Description"
            className="min-h-24 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
          />
          <input
            type="number"
            min="0"
            value={categoryForm.sortOrder}
            onChange={(event) => setCategoryForm((form) => ({ ...form, sortOrder: event.target.value }))}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
            aria-label="Sort order"
          />
          <label className="flex items-center gap-2 text-sm font-medium text-foreground">
            <input
              type="checkbox"
              checked={categoryForm.featured}
              onChange={(event) => setCategoryForm((form) => ({ ...form, featured: event.target.checked }))}
            />
            Show first
          </label>
          <button
            type="button"
            onClick={() => void saveCategory()}
            className="w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            {editingCategoryId ? 'Save category' : 'Create category'}
          </button>
          {message && <p className="text-xs text-muted-foreground">{message}</p>}
        </div>
      </aside>
      <section className="grid gap-4 md:grid-cols-2">
        {data.categories.map((category) => {
          const count = data.products.filter(
            (product) => product.status === 'active' && product.categoryId === category.id,
          ).length;
          return (
          <article key={category.id} className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="font-display text-xl font-semibold text-foreground">{category.name}</p>
              <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
                {count} active listings
              </span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              {category.description ?? 'No description yet.'}
            </p>
            <button
              type="button"
              onClick={() => startCategoryEdit(category)}
              className="mt-5 inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted"
            >
              <Pencil className="size-3.5" />
              Edit category
            </button>
          </article>
          );
        })}
      </section>
    </div>
  );
}

function MarketplaceReportsPage({ data }: { data: DashboardData }) {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-4">
        {data.metrics.map((metric) => (
          <MetricCard key={metric.label} label={metric.label} value={metric.value} helper={metric.helper} />
        ))}
      </section>
      <section className="grid gap-4 lg:grid-cols-3">
        <ReportColumn title="Inventory mix" items={data.products.map((product) => ({
          label: product.title,
          value: `${product.stockQuantity} units`,
        }))} />
        <ReportColumn title="Order value" items={data.orders.map((order) => ({
          label: order.orderNumber,
          value: order.total,
        }))} />
        <ReportColumn title="Commission status" items={data.commissions.map((commission) => ({
          label: commission.payoutReference ?? 'Not paid yet',
          value: commission.amount,
        }))} />
      </section>
    </div>
  );
}

/** Turns a stored status such as `pending_verification` into `Pending verification`. */
function statusLabel(status: string): string {
  const words = status.replace(/_/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function MetricCard({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-foreground">{value}</p>
      <p className="mt-2 text-sm text-muted-foreground">{helper}</p>
    </div>
  );
}

function ReportColumn({ title, items }: { title: string; items: Array<{ label: string; value: string }> }) {
  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="border-b border-border p-4">
        <p className="text-sm font-semibold text-foreground">{title}</p>
      </div>
      <div className="divide-y divide-border">
        {items.slice(0, 5).map((item) => (
          <div key={`${title}-${item.label}-${item.value}`} className="flex items-center justify-between gap-4 p-4 text-sm">
            <span className="min-w-0 truncate text-muted-foreground">{item.label}</span>
            <span className="font-semibold text-foreground">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

async function exportProductsCsv(fetchWithAuth: FetchWithAuth) {
  const response = await fetchWithAuth('/api/marketplace/products?format=csv');
  if (!response.ok) return;

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'stallwold-products.csv';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function ProductImportPanel({
  fetchWithAuth,
  onRefresh,
}: {
  fetchWithAuth: FetchWithAuth;
  onRefresh: () => Promise<void>;
}) {
  const [csv, setCsv] = useState('title,description,status,price,stock,featured\n');
  const [message, setMessage] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  async function importCsv() {
    setIsImporting(true);
    setMessage(null);
    try {
      const response = await fetchWithAuth('/api/marketplace/products/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csv }),
      });
      const payload = (await response.json()) as {
        data?: {
          result?: {
            importedCount: number;
            skippedCount: number;
            errors: Array<{ row: number; message: string }>;
          };
        };
        error?: { message?: string };
      };

      if (!response.ok && response.status !== 207) {
        setMessage(payload.error?.message ?? 'CSV import failed');
        return;
      }

      const result = payload.data?.result;
      setMessage(
        result
          ? `${result.importedCount} imported, ${result.skippedCount} skipped`
          : 'CSV import finished',
      );
      await onRefresh();
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <section className="rounded-lg border border-border bg-card p-5">
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Upload className="size-4 text-primary" />
        Import products from a spreadsheet
      </div>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
        Paste CSV rows with the columns title, description, status, price, stock and featured. Rows with mistakes are skipped and listed, and the rest are still imported.
      </p>
      <textarea
        value={csv}
        onChange={(event) => setCsv(event.target.value)}
        rows={5}
        aria-label="CSV product rows"
        className="mt-4 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground"
      />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void importCsv()}
          disabled={isImporting}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Upload className="size-4" />
          {isImporting ? 'Importing...' : 'Import products'}
        </button>
        {message && <p className="text-sm text-muted-foreground">{message}</p>}
      </div>
    </section>
  );
}

function ProductRail({ products }: { products: DashboardData['products'] }) {
  return (
    <div className="rounded-lg border border-border bg-card">
      <PanelHeader icon={ShoppingBag} title="Catalogue" actionHref="/products" actionLabel="All products" />
      <div className="space-y-3 p-4">
        {products.map((product) => (
          <div key={product.id} className="rounded-md bg-background p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-foreground">{product.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{statusLabel(product.status)}, {product.price}</p>
              </div>
              {product.featured && <BadgeCheck className="size-4 text-primary" />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReviewQueue({
  reviews,
  fetchWithAuth,
  onRefresh,
}: {
  reviews: DashboardData['reviews'];
  fetchWithAuth: FetchWithAuth;
  onRefresh: () => Promise<void>;
}) {
  return (
    <div className="rounded-lg border border-border bg-card">
      <PanelHeader icon={MessageSquareText} title="Reviews" />
      <div className="space-y-3 p-4">
        {reviews.slice(0, 4).map((review) => (
          <ReviewQueueItem
            key={review.id}
            review={review}
            fetchWithAuth={fetchWithAuth}
            onRefresh={onRefresh}
          />
        ))}
      </div>
    </div>
  );
}

function ReviewQueueItem({
  review,
  fetchWithAuth,
  onRefresh,
}: {
  review: DashboardData['reviews'][number];
  fetchWithAuth: FetchWithAuth;
  onRefresh: () => Promise<void>;
}) {
  const [response, setResponse] = useState(review.sellerResponse ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function saveResponse() {
    setIsSaving(true);
    setMessage(null);
    try {
      const result = await fetchWithAuth(`/api/marketplace/reviews/${review.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sellerResponse: response }),
      });
      if (!result.ok) {
        setMessage('Response could not be saved');
        return;
      }
      setMessage('Seller response saved');
      await onRefresh();
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="rounded-md bg-background p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Star className="size-4 text-primary" />
          {review.rating}
        </div>
        <span className="rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground">
          {statusLabel(review.status)}
        </span>
      </div>
      <p className="mt-2 text-sm text-foreground">{review.title}</p>
      <p className="mt-1 text-xs text-muted-foreground">{review.productTitle}</p>
      <textarea
        value={response}
        onChange={(event) => setResponse(event.target.value)}
        rows={2}
        placeholder="Seller response"
        aria-label={`Seller response for ${review.title}`}
        className="mt-3 w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground"
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void saveResponse()}
          disabled={isSaving || response.trim().length < 2}
          className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save className="size-3.5" />
          {isSaving ? 'Saving...' : 'Save response'}
        </button>
        {message && <p className="text-xs text-muted-foreground">{message}</p>}
      </div>
    </div>
  );
}

function PayoutPanel({
  commissions,
  fetchWithAuth,
  onRefresh,
}: {
  commissions: DashboardData['commissions'];
  fetchWithAuth: FetchWithAuth;
  onRefresh: () => Promise<void>;
}) {
  const [isCreating, setIsCreating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function createBatch() {
    setIsCreating(true);
    setMessage(null);
    try {
      const response = await fetchWithAuth('/api/marketplace/seller/payouts', { method: 'POST' });
      if (!response.ok) {
        setMessage('Payout batch could not be created');
        return;
      }
      const payload = (await response.json()) as {
        data?: { payout?: { paidCount: number; paidAmount: string } };
      };
      const payout = payload.data?.payout;
      setMessage(
        payout && payout.paidCount > 0
          ? `${payout.paidAmount} marked as paid across ${payout.paidCount} ${payout.paidCount === 1 ? 'sale' : 'sales'}`
          : 'Nothing is waiting to be paid',
      );
      await onRefresh();
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="rounded-lg border border-border bg-card">
      <PanelHeader icon={HandCoins} title="Payouts" actionHref="/payouts" actionLabel="Open payouts" />
      <div className="space-y-3 p-4">
        {commissions.slice(0, 4).map((commission) => (
          <div key={commission.id} className="flex items-center justify-between rounded-md bg-background p-4">
            <div>
              <p className="text-sm font-semibold text-foreground">{commission.amount}</p>
              <p className="mt-1 text-xs text-muted-foreground">{commission.payoutReference ?? 'Not paid yet'}</p>
            </div>
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              {statusLabel(commission.status)}
            </span>
          </div>
        ))}
        <button
          type="button"
          onClick={() => void createBatch()}
          disabled={isCreating}
          className="inline-flex w-full items-center justify-center rounded-md border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isCreating ? 'Creating batch...' : 'Mark unpaid sales as paid'}
        </button>
        {message && <p className="text-xs text-muted-foreground">{message}</p>}
      </div>
    </div>
  );
}

function SellerSettingsPanel({
  seller,
  fetchWithAuth,
  onRefresh,
}: {
  seller: DashboardData['seller'];
  fetchWithAuth: FetchWithAuth;
  onRefresh: () => Promise<void>;
}) {
  const [storeName, setStoreName] = useState(seller.storeName);
  const [tagline, setTagline] = useState(seller.tagline ?? '');
  const [bio, setBio] = useState(seller.bio ?? '');
  const [country, setCountry] = useState('US');
  const [message, setMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isOnboarding, setIsOnboarding] = useState(false);

  async function saveSettings() {
    setIsSaving(true);
    setMessage(null);
    try {
      const response = await fetchWithAuth('/api/marketplace/seller', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeName,
          tagline: tagline || null,
          bio: bio || null,
        }),
      });
      if (!response.ok) {
        setMessage('Seller settings could not be saved');
        return;
      }
      setMessage('Seller settings saved');
      await onRefresh();
    } finally {
      setIsSaving(false);
    }
  }

  async function startOnboarding() {
    setIsOnboarding(true);
    setMessage(null);
    try {
      const response = await fetchWithAuth('/api/marketplace/seller/payout-onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country }),
      });
      if (!response.ok) {
        setMessage('Stripe setup could not be started');
        return;
      }
      const payload = (await response.json()) as {
        data?: { onboarding?: { onboardingUrl: string } };
      };
      const onboardingUrl = payload.data?.onboarding?.onboardingUrl;
      if (onboardingUrl) {
        window.location.assign(onboardingUrl);
        return;
      }
      setMessage('Payout account updated');
      await onRefresh();
    } finally {
      setIsOnboarding(false);
    }
  }

  return (
    <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="rounded-lg border border-border bg-card p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Store className="size-4 text-primary" />
          Seller settings
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm">
            <span className="font-medium text-foreground">Store name</span>
            <input
              value={storeName}
              onChange={(event) => setStoreName(event.target.value)}
              aria-label="Store name"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
            />
          </label>
          <label className="space-y-2 text-sm">
            <span className="font-medium text-foreground">Tagline</span>
            <input
              value={tagline}
              onChange={(event) => setTagline(event.target.value)}
              aria-label="Store tagline"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
            />
          </label>
          <label className="space-y-2 text-sm md:col-span-2">
            <span className="font-medium text-foreground">Seller policies and bio</span>
            <textarea
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              rows={4}
              aria-label="Seller policies and bio"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
            />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void saveSettings()}
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save className="size-4" />
            {isSaving ? 'Saving...' : 'Save seller profile'}
          </button>
          {message && <p className="text-sm text-muted-foreground">{message}</p>}
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <HandCoins className="size-4 text-primary" />
          Stripe Connect
        </div>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          Set up a Stripe account so the marketplace can pay you. Its status shows here once
          Stripe has checked your details.
        </p>
        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Payout status</dt>
            <dd className="font-semibold text-foreground">{seller.payoutStatus}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Connect account</dt>
            <dd className="max-w-40 truncate font-mono text-xs text-foreground">
              {seller.stripeAccountId ?? 'Not started'}
            </dd>
          </div>
        </dl>
        <label className="mt-5 block space-y-2 text-sm">
          <span className="font-medium text-foreground">Country</span>
          <input
            value={country}
            onChange={(event) => setCountry(event.target.value.toUpperCase().slice(0, 2))}
            aria-label="Seller payout country"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
          />
        </label>
        <button
          type="button"
          onClick={() => void startOnboarding()}
          disabled={isOnboarding}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground disabled:cursor-not-allowed disabled:opacity-60"
        >
          <ExternalLink className="size-4" />
          {isOnboarding ? 'Opening Stripe...' : 'Set up payouts with Stripe'}
        </button>
      </div>
    </section>
  );
}

function PanelHeader({
  icon: Icon,
  title,
  actionHref,
  actionLabel,
}: {
  icon: LucideIcon;
  title: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border p-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Icon className="size-4 text-primary" />
        {title}
      </div>
      {actionHref && actionLabel && (
        <Link href={actionHref} className="text-xs font-semibold text-primary">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
