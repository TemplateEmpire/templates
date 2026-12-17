import { pgTable, text, varchar, integer, bigint, boolean, uniqueIndex, index, primaryKey, timestamp, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ─── Users ──────────────────────────────────────────────
export const users = pgTable(
  'users',
  {
    id: text('id').primaryKey(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    emailVerified: boolean('email_verified').notNull().default(false),
    passwordHash: varchar('password_hash', { length: 255 }),
    name: varchar('name', { length: 100 }).notNull(),
    bio: text('bio'),
    avatarUrl: text('avatar_url'),
    role: varchar('role', { length: 20 }).notNull().default('user'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
    deletedAt: timestamp('deleted_at', { withTimezone: true, mode: 'string' }),
    // Account lockout (per-user, complements per-IP rate limiting).
    // Incremented on each failed login; reset to 0 on success. When >=
    // FAILED_LOGIN_THRESHOLD within FAILED_LOGIN_WINDOW_MS, lockedUntil is
    // set to now() + LOCKOUT_WINDOW_MS and subsequent logins return 423.
    failedLoginCount: integer('failed_login_count').notNull().default(0),
    lockedUntil: timestamp('locked_until', { withTimezone: true, mode: 'string' }),
  },
  (table) => [
    index('idx_users_role').on(table.role),
    index('idx_users_created_at').on(table.createdAt),
    index('idx_users_deleted_at').on(table.deletedAt),
  ],
);

// ─── Sessions ───────────────────────────────────────────
export const sessions = pgTable(
  'sessions',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: varchar('token_hash', { length: 255 }).notNull().unique(),
    userAgent: text('user_agent'),
    ipAddress: varchar('ip_address', { length: 45 }),
    expiresAt: timestamp('expires_at', { withTimezone: true, mode: 'string' }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_sessions_user_id').on(table.userId),
    index('idx_sessions_expires_at').on(table.expiresAt),
  ],
);

// ─── OAuth Accounts ─────────────────────────────────────
export const oauthAccounts = pgTable(
  'oauth_accounts',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    provider: varchar('provider', { length: 20 }).notNull(),
    providerUserId: varchar('provider_user_id', { length: 255 }).notNull(),
    providerEmail: varchar('provider_email', { length: 255 }),
    providerUsername: varchar('provider_username', { length: 255 }),
    providerAvatarUrl: text('provider_avatar_url'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    uniqueIndex('uniq_oauth_provider_user').on(table.provider, table.providerUserId),
    index('idx_oauth_user_id').on(table.userId),
  ],
);

// ─── Email Verifications ────────────────────────────────
export const emailVerifications = pgTable(
  'email_verifications',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: varchar('token_hash', { length: 255 }).notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true, mode: 'string' }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [index('idx_email_verifications_user_id').on(table.userId)],
);

// ─── Password Resets ────────────────────────────────────
export const passwordResets = pgTable(
  'password_resets',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: varchar('token_hash', { length: 255 }).notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true, mode: 'string' }).notNull(),
    usedAt: timestamp('used_at', { withTimezone: true, mode: 'string' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [index('idx_password_resets_user_id').on(table.userId)],
);

// ─── Magic Links ────────────────────────────────────────
export const magicLinks = pgTable(
  'magic_links',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: varchar('token_hash', { length: 255 }).notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true, mode: 'string' }).notNull(),
    usedAt: timestamp('used_at', { withTimezone: true, mode: 'string' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [index('idx_magic_links_user_id').on(table.userId)],
);

// ─── Rate Limits ────────────────────────────────────────
export const rateLimits = pgTable(
  'rate_limits',
  {
    key: text('key').primaryKey(),
    // bigint because this stores Date.now() (~1.78e12 today) which exceeds int4 range (~2.15e9).
    windowStartMs: bigint('window_start_ms', { mode: 'number' }).notNull(),
    hitCount: integer('hit_count').notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_rate_limits_window_start').on(table.windowStartMs),
  ],
);

// ─── Stripe Webhook Event Dedup ────────────────────────
// Tracks every Stripe event.id we've processed so retries (Stripe retries on
// non-2xx OR on connection drops) don't double-apply marketplace payment or
// payout updates. See src/app/api/webhooks/stripe/route.ts.
export const stripeEvents = pgTable(
  'stripe_events',
  {
    eventId: text('event_id').primaryKey(),
    eventType: varchar('event_type', { length: 100 }).notNull(),
    receivedAt: timestamp('received_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [index('idx_stripe_events_received').on(table.receivedAt)],
);

// ─── Audit Log ──────────────────────────────────────────
export const auditLog = pgTable(
  'audit_log',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').references(() => users.id, { onDelete: 'set null' }),
    action: varchar('action', { length: 50 }).notNull(),
    entityType: varchar('entity_type', { length: 50 }),
    entityId: text('entity_id'),
    details: text('details'),
    ipAddress: varchar('ip_address', { length: 45 }),
    userAgent: text('user_agent'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_audit_user_created').on(table.userId, table.createdAt, table.id),
    index('idx_audit_created_at').on(table.createdAt, table.id),
    index('idx_audit_action').on(table.action),
    index('idx_audit_entity').on(table.entityType, table.entityId),
  ],
);

// ─── Connect Accounts (Stripe Connect — marketplace primitive) ──
// Phase 3.3 shim. Vendors on a marketplace template (commerce.mode='marketplace')
// onboard via Stripe Connect Express; the platform records each vendor's
// `stripeAccountId` plus the capability flags Stripe reports back via
// `account.updated` webhooks. UI for onboarding/dashboard ships in Phase 5
// (Marketplace Stallwold build) — this table + the stripe-connect.service.ts module
// are deliberately shape-stable so the family build can compose against
// them without reinventing the schema.
export const connectAccounts = pgTable(
  'connect_accounts',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
    stripeAccountId: varchar('stripe_account_id', { length: 255 }).notNull().unique(),
    chargesEnabled: boolean('charges_enabled').notNull().default(false),
    payoutsEnabled: boolean('payouts_enabled').notNull().default(false),
    detailsSubmitted: boolean('details_submitted').notNull().default(false),
    country: varchar('country', { length: 2 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_connect_accounts_stripe_account').on(table.stripeAccountId),
    index('idx_connect_accounts_charges_enabled').on(table.chargesEnabled),
  ],
);

// Marketplace domain: sellers, catalogue, orders, reviews, commissions.
export const marketplaceSellers = pgTable(
  'marketplace_sellers',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
    storeName: varchar('store_name', { length: 120 }).notNull(),
    slug: varchar('slug', { length: 140 }).notNull().unique(),
    tagline: varchar('tagline', { length: 180 }),
    bio: text('bio'),
    status: varchar('status', { length: 24 }).notNull().default('active'),
    payoutStatus: varchar('payout_status', { length: 32 }).notNull().default('ready'),
    commissionRateBps: integer('commission_rate_bps').notNull().default(1200),
    stripeAccountId: varchar('stripe_account_id', { length: 255 }),
    ratingAverage: integer('rating_average').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_marketplace_sellers_user').on(table.userId),
    index('idx_marketplace_sellers_status').on(table.status),
    index('idx_marketplace_sellers_slug').on(table.slug),
  ],
);

export const marketplaceCategories = pgTable(
  'marketplace_categories',
  {
    id: text('id').primaryKey(),
    name: varchar('name', { length: 80 }).notNull(),
    slug: varchar('slug', { length: 100 }).notNull().unique(),
    description: text('description'),
    sortOrder: integer('sort_order').notNull().default(0),
    featured: boolean('featured').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_marketplace_categories_sort').on(table.sortOrder),
    index('idx_marketplace_categories_featured').on(table.featured),
  ],
);

export const marketplaceProducts = pgTable(
  'marketplace_products',
  {
    id: text('id').primaryKey(),
    sellerId: text('seller_id').notNull().references(() => marketplaceSellers.id, { onDelete: 'cascade' }),
    categoryId: text('category_id').references(() => marketplaceCategories.id, { onDelete: 'set null' }),
    title: varchar('title', { length: 160 }).notNull(),
    slug: varchar('slug', { length: 180 }).notNull().unique(),
    description: text('description'),
    status: varchar('status', { length: 24 }).notNull().default('draft'),
    priceCents: integer('price_cents').notNull(),
    compareAtCents: integer('compare_at_cents'),
    currency: varchar('currency', { length: 3 }).notNull().default('usd'),
    stockQuantity: integer('stock_quantity').notNull().default(0),
    reservedQuantity: integer('reserved_quantity').notNull().default(0),
    ratingAverage: integer('rating_average').notNull().default(0),
    reviewCount: integer('review_count').notNull().default(0),
    featured: boolean('featured').notNull().default(false),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_marketplace_products_seller').on(table.sellerId),
    index('idx_marketplace_products_category').on(table.categoryId),
    index('idx_marketplace_products_status_featured').on(table.status, table.featured),
    index('idx_marketplace_products_slug').on(table.slug),
  ],
);

export const marketplaceProductVariants = pgTable(
  'marketplace_product_variants',
  {
    id: text('id').primaryKey(),
    productId: text('product_id').notNull().references(() => marketplaceProducts.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 120 }).notNull(),
    sku: varchar('sku', { length: 80 }).notNull().unique(),
    priceCents: integer('price_cents'),
    stockQuantity: integer('stock_quantity').notNull().default(0),
    active: boolean('active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_marketplace_variants_product').on(table.productId),
    index('idx_marketplace_variants_active').on(table.active),
  ],
);

export const marketplaceProductImages = pgTable(
  'marketplace_product_images',
  {
    id: text('id').primaryKey(),
    productId: text('product_id').notNull().references(() => marketplaceProducts.id, { onDelete: 'cascade' }),
    url: text('url').notNull(),
    alt: varchar('alt', { length: 180 }).notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_marketplace_images_product_sort').on(table.productId, table.sortOrder),
  ],
);

export const marketplaceOrders = pgTable(
  'marketplace_orders',
  {
    id: text('id').primaryKey(),
    buyerUserId: text('buyer_user_id').references(() => users.id, { onDelete: 'set null' }),
    orderNumber: varchar('order_number', { length: 40 }).notNull().unique(),
    status: varchar('status', { length: 24 }).notNull().default('pending'),
    paymentStatus: varchar('payment_status', { length: 24 }).notNull().default('unpaid'),
    subtotalCents: integer('subtotal_cents').notNull(),
    platformFeeCents: integer('platform_fee_cents').notNull().default(0),
    totalCents: integer('total_cents').notNull(),
    currency: varchar('currency', { length: 3 }).notNull().default('usd'),
    buyerEmail: varchar('buyer_email', { length: 255 }).notNull(),
    buyerName: varchar('buyer_name', { length: 120 }),
    shippingCity: varchar('shipping_city', { length: 120 }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_marketplace_orders_buyer').on(table.buyerUserId),
    index('idx_marketplace_orders_status_created').on(table.status, table.createdAt),
    index('idx_marketplace_orders_number').on(table.orderNumber),
  ],
);

export const marketplaceOrderItems = pgTable(
  'marketplace_order_items',
  {
    id: text('id').primaryKey(),
    orderId: text('order_id').notNull().references(() => marketplaceOrders.id, { onDelete: 'cascade' }),
    sellerId: text('seller_id').notNull().references(() => marketplaceSellers.id, { onDelete: 'cascade' }),
    productId: text('product_id').notNull().references(() => marketplaceProducts.id, { onDelete: 'restrict' }),
    variantId: text('variant_id').references(() => marketplaceProductVariants.id, { onDelete: 'set null' }),
    productTitle: varchar('product_title', { length: 160 }).notNull(),
    quantity: integer('quantity').notNull(),
    unitPriceCents: integer('unit_price_cents').notNull(),
    totalCents: integer('total_cents').notNull(),
    fulfillmentStatus: varchar('fulfillment_status', { length: 24 }).notNull().default('queued'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_marketplace_order_items_order').on(table.orderId),
    index('idx_marketplace_order_items_seller').on(table.sellerId),
    index('idx_marketplace_order_items_product').on(table.productId),
  ],
);

export const marketplaceReviews = pgTable(
  'marketplace_reviews',
  {
    id: text('id').primaryKey(),
    productId: text('product_id').notNull().references(() => marketplaceProducts.id, { onDelete: 'cascade' }),
    sellerId: text('seller_id').notNull().references(() => marketplaceSellers.id, { onDelete: 'cascade' }),
    userId: text('user_id').references(() => users.id, { onDelete: 'set null' }),
    rating: integer('rating').notNull(),
    title: varchar('title', { length: 140 }).notNull(),
    body: text('body'),
    sellerResponse: text('seller_response'),
    sellerRespondedAt: timestamp('seller_responded_at', { withTimezone: true, mode: 'string' }),
    status: varchar('status', { length: 24 }).notNull().default('published'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_marketplace_reviews_product').on(table.productId),
    index('idx_marketplace_reviews_seller').on(table.sellerId),
    index('idx_marketplace_reviews_status').on(table.status),
  ],
);

export const marketplaceCommissions = pgTable(
  'marketplace_commissions',
  {
    id: text('id').primaryKey(),
    sellerId: text('seller_id').notNull().references(() => marketplaceSellers.id, { onDelete: 'cascade' }),
    orderItemId: text('order_item_id').references(() => marketplaceOrderItems.id, { onDelete: 'set null' }),
    amountCents: integer('amount_cents').notNull(),
    currency: varchar('currency', { length: 3 }).notNull().default('usd'),
    status: varchar('status', { length: 24 }).notNull().default('pending'),
    payoutReference: varchar('payout_reference', { length: 120 }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    paidAt: timestamp('paid_at', { withTimezone: true, mode: 'string' }),
  },
  (table) => [
    index('idx_marketplace_commissions_seller').on(table.sellerId),
    index('idx_marketplace_commissions_status').on(table.status),
  ],
);

// ─── API Keys ───────────────────────────────────────────
export const apiKeys = pgTable(
  'api_keys',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 100 }).notNull(),
    keyPrefix: varchar('key_prefix', { length: 16 }).notNull(),
    keyHash: varchar('key_hash', { length: 255 }).notNull(),
    lastUsedAt: timestamp('last_used_at', { withTimezone: true, mode: 'string' }),
    revokedAt: timestamp('revoked_at', { withTimezone: true, mode: 'string' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    uniqueIndex('idx_api_keys_key_hash').on(table.keyHash),
    index('idx_api_keys_user_created').on(table.userId, table.createdAt),
  ],
);

// ─── Webhooks ───────────────────────────────────────────
export const webhooks = pgTable(
  'webhooks',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    url: text('url').notNull(),
    encryptedSecret: varchar('encrypted_secret', { length: 255 }).notNull(),
    active: boolean('active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_webhooks_user_id').on(table.userId),
  ],
);

// ─── Webhook Events (junction) ──────────────────────────
export const webhookEvents = pgTable(
  'webhook_events',
  {
    webhookId: text('webhook_id').notNull().references(() => webhooks.id, { onDelete: 'cascade' }),
    eventType: varchar('event_type', { length: 50 }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.webhookId, table.eventType] }),
    index('idx_webhook_events_event_type').on(table.eventType),
  ],
);

// ─── Webhook Deliveries ─────────────────────────────────
export const webhookDeliveries = pgTable(
  'webhook_deliveries',
  {
    id: text('id').primaryKey(),
    webhookId: text('webhook_id').notNull().references(() => webhooks.id, { onDelete: 'cascade' }),
    eventType: varchar('event_type', { length: 50 }).notNull(),
    payload: text('payload').notNull(),
    responseStatus: integer('response_status'),
    responseBody: text('response_body'),
    deliveredAt: timestamp('delivered_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_webhook_deliveries_webhook_delivered').on(table.webhookId, table.deliveredAt),
  ],
);

// ─── Notifications ──────────────────────────────────────
export const notifications = pgTable(
  'notifications',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    type: varchar('type', { length: 50 }).notNull(),
    title: varchar('title', { length: 200 }).notNull(),
    body: text('body'),
    actionUrl: text('action_url'),
    readAt: timestamp('read_at', { withTimezone: true, mode: 'string' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_notifications_user_read').on(table.userId, table.readAt),
    index('idx_notifications_user_created').on(table.userId, table.createdAt),
  ],
);

// ─── Notification Preferences ───────────────────────────
export const notificationPreferences = pgTable(
  'notification_preferences',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    notificationType: varchar('notification_type', { length: 50 }).notNull(),
    emailEnabled: boolean('email_enabled').notNull().default(true),
    inAppEnabled: boolean('in_app_enabled').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    uniqueIndex('uniq_notif_pref_user_type').on(table.userId, table.notificationType),
  ],
);


// ─── Uploads ────────────────────────────────────────────
// Phase 3.6 file-upload abstraction. E-commerce product images, Project Management task
// attachments, Social / Community post media, and CRM CRM document attachments compose
// against this primitive rather than each spinning up their own pipeline.
export const uploads = pgTable(
  'uploads',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    filename: text('filename').notNull(),
    mimeType: varchar('mime_type', { length: 127 }).notNull(),
    size: integer('size').notNull(),
    storageKey: text('storage_key').notNull().unique(),
    storageProvider: varchar('storage_provider', { length: 20 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_uploads_user_created').on(table.userId, table.createdAt),
  ],
);

// ─── Activities ─────────────────────────────────────────
// Phase 3.7 — entity-scoped, user-meaningful event timeline.
//
// Distinct from `audit_log` (system-wide compliance trail). `activities` powers
// per-entity feeds — "what happened on this deal/project/task" rendered for
// human eyes. Consumers (a project board, a CRM, etc, etc.) compose
// against this primitive and supply their own renderer for each `type`.
//
// Index strategy: composite (entity_type, entity_id, created_at, id) is the
// hot path for `getActivityTimeline`. The trailing `id` column stabilises
// cursor pagination when two rows land in the same millisecond.
export const activities = pgTable(
  'activities',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').references(() => users.id, { onDelete: 'set null' }),
    // What was acted on. Generic string — consumers pick taxonomy
    // (e.g., 'project' / 'task' / 'deal' / 'contact').
    entityType: varchar('entity_type', { length: 64 }).notNull(),
    entityId: text('entity_id').notNull(),
    // Type of activity. Free string — consumers enforce taxonomy
    // (e.g., 'created' / 'status_changed' / 'comment_added' / 'note_added').
    type: varchar('type', { length: 64 }).notNull(),
    // Optional human title (e.g. "Status changed: Open → Closed").
    // If null, the renderer composes from `type` + `payload`.
    title: text('title'),
    // Optional structured payload (old/new values, mentions, attachment refs).
    payload: jsonb('payload').$type<Record<string, unknown>>(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_activities_entity_created').on(
      table.entityType,
      table.entityId,
      table.createdAt,
      table.id,
    ),
    index('idx_activities_user_created').on(table.userId, table.createdAt, table.id),
    index('idx_activities_type').on(table.type),
  ],
);

// ─── Analytics Events ───────────────────────────────────
export const analyticsEvents = pgTable(
  'analytics_events',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').references(() => users.id, { onDelete: 'set null' }),
    eventType: varchar('event_type', { length: 30 }).notNull().default('page_view'),
    pagePath: varchar('page_path', { length: 500 }),
    referrer: text('referrer'),
    source: varchar('source', { length: 30 }),
    sessionId: varchar('session_id', { length: 100 }),
    durationMs: integer('duration_ms'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_analytics_created_at').on(table.createdAt),
    index('idx_analytics_event_type').on(table.eventType),
    index('idx_analytics_event_type_created').on(table.eventType, table.createdAt),
    index('idx_analytics_user_created').on(table.userId, table.createdAt),
    index('idx_analytics_page_created').on(table.pagePath, table.createdAt),
    index('idx_analytics_source_created').on(table.source, table.createdAt),
    index('idx_analytics_session_created').on(table.sessionId, table.createdAt),
  ],
);

// ─── Relations ──────────────────────────────────────────
export const usersRelations = relations(users, ({ many, one }) => ({
  sessions: many(sessions),
  oauthAccounts: many(oauthAccounts),
  emailVerifications: many(emailVerifications),
  passwordResets: many(passwordResets),
  magicLinks: many(magicLinks),
  connectAccount: one(connectAccounts),
  marketplaceSeller: one(marketplaceSellers),
  marketplaceOrders: many(marketplaceOrders),
  marketplaceReviews: many(marketplaceReviews),
  apiKeys: many(apiKeys),
  webhooks: many(webhooks),
  notifications: many(notifications),
  notificationPreferences: many(notificationPreferences),
  analyticsEvents: many(analyticsEvents),
  activities: many(activities),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const oauthAccountsRelations = relations(oauthAccounts, ({ one }) => ({
  user: one(users, { fields: [oauthAccounts.userId], references: [users.id] }),
}));

export const connectAccountsRelations = relations(connectAccounts, ({ one }) => ({
  user: one(users, { fields: [connectAccounts.userId], references: [users.id] }),
}));

export const marketplaceSellersRelations = relations(marketplaceSellers, ({ one, many }) => ({
  user: one(users, { fields: [marketplaceSellers.userId], references: [users.id] }),
  products: many(marketplaceProducts),
  orderItems: many(marketplaceOrderItems),
  reviews: many(marketplaceReviews),
  commissions: many(marketplaceCommissions),
}));

export const marketplaceCategoriesRelations = relations(marketplaceCategories, ({ many }) => ({
  products: many(marketplaceProducts),
}));

export const marketplaceProductsRelations = relations(marketplaceProducts, ({ one, many }) => ({
  seller: one(marketplaceSellers, { fields: [marketplaceProducts.sellerId], references: [marketplaceSellers.id] }),
  category: one(marketplaceCategories, { fields: [marketplaceProducts.categoryId], references: [marketplaceCategories.id] }),
  variants: many(marketplaceProductVariants),
  images: many(marketplaceProductImages),
  orderItems: many(marketplaceOrderItems),
  reviews: many(marketplaceReviews),
}));

export const marketplaceProductVariantsRelations = relations(marketplaceProductVariants, ({ one }) => ({
  product: one(marketplaceProducts, { fields: [marketplaceProductVariants.productId], references: [marketplaceProducts.id] }),
}));

export const marketplaceProductImagesRelations = relations(marketplaceProductImages, ({ one }) => ({
  product: one(marketplaceProducts, { fields: [marketplaceProductImages.productId], references: [marketplaceProducts.id] }),
}));

export const marketplaceOrdersRelations = relations(marketplaceOrders, ({ one, many }) => ({
  buyer: one(users, { fields: [marketplaceOrders.buyerUserId], references: [users.id] }),
  items: many(marketplaceOrderItems),
}));

export const marketplaceOrderItemsRelations = relations(marketplaceOrderItems, ({ one, many }) => ({
  order: one(marketplaceOrders, { fields: [marketplaceOrderItems.orderId], references: [marketplaceOrders.id] }),
  seller: one(marketplaceSellers, { fields: [marketplaceOrderItems.sellerId], references: [marketplaceSellers.id] }),
  product: one(marketplaceProducts, { fields: [marketplaceOrderItems.productId], references: [marketplaceProducts.id] }),
  variant: one(marketplaceProductVariants, { fields: [marketplaceOrderItems.variantId], references: [marketplaceProductVariants.id] }),
  commissions: many(marketplaceCommissions),
}));

export const marketplaceReviewsRelations = relations(marketplaceReviews, ({ one }) => ({
  product: one(marketplaceProducts, { fields: [marketplaceReviews.productId], references: [marketplaceProducts.id] }),
  seller: one(marketplaceSellers, { fields: [marketplaceReviews.sellerId], references: [marketplaceSellers.id] }),
  user: one(users, { fields: [marketplaceReviews.userId], references: [users.id] }),
}));

export const marketplaceCommissionsRelations = relations(marketplaceCommissions, ({ one }) => ({
  seller: one(marketplaceSellers, { fields: [marketplaceCommissions.sellerId], references: [marketplaceSellers.id] }),
  orderItem: one(marketplaceOrderItems, { fields: [marketplaceCommissions.orderItemId], references: [marketplaceOrderItems.id] }),
}));

export const apiKeysRelations = relations(apiKeys, ({ one }) => ({
  user: one(users, { fields: [apiKeys.userId], references: [users.id] }),
}));

export const webhooksRelations = relations(webhooks, ({ one, many }) => ({
  user: one(users, { fields: [webhooks.userId], references: [users.id] }),
  events: many(webhookEvents),
  deliveries: many(webhookDeliveries),
}));

export const webhookEventsRelations = relations(webhookEvents, ({ one }) => ({
  webhook: one(webhooks, { fields: [webhookEvents.webhookId], references: [webhooks.id] }),
}));

export const webhookDeliveriesRelations = relations(webhookDeliveries, ({ one }) => ({
  webhook: one(webhooks, { fields: [webhookDeliveries.webhookId], references: [webhooks.id] }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, { fields: [notifications.userId], references: [users.id] }),
}));

export const notificationPreferencesRelations = relations(notificationPreferences, ({ one }) => ({
  user: one(users, { fields: [notificationPreferences.userId], references: [users.id] }),
}));

export const analyticsEventsRelations = relations(analyticsEvents, ({ one }) => ({
  user: one(users, { fields: [analyticsEvents.userId], references: [users.id] }),
}));

export const auditLogRelations = relations(auditLog, ({ one }) => ({
  user: one(users, { fields: [auditLog.userId], references: [users.id] }),
}));

export const uploadsRelations = relations(uploads, ({ one }) => ({
  user: one(users, { fields: [uploads.userId], references: [users.id] }),
}));

export const activitiesRelations = relations(activities, ({ one }) => ({
  user: one(users, { fields: [activities.userId], references: [users.id] }),
}));
