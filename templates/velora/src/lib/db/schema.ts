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
// non-2xx OR on connection drops) don't double-apply store order payment
// updates. See src/app/api/webhooks/stripe/route.ts.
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
// Commerce domain
export const storeCategories = pgTable(
  'store_categories',
  {
    id: text('id').primaryKey(),
    slug: varchar('slug', { length: 120 }).notNull().unique(),
    name: varchar('name', { length: 120 }).notNull(),
    parentId: text('parent_id'),
    description: text().notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_store_categories_parent').on(table.parentId),
    index('idx_store_categories_slug').on(table.slug),
  ],
);

export const storeProducts = pgTable(
  'store_products',
  {
    id: text('id').primaryKey(),
    categoryId: text('category_id').notNull().references(() => storeCategories.id, { onDelete: 'restrict' }),
    slug: varchar('slug', { length: 160 }).notNull().unique(),
    name: varchar('name', { length: 180 }).notNull(),
    description: text().notNull(),
    priceCents: integer('price_cents').notNull(),
    compareAtCents: integer('compare_at_cents'),
    stockQuantity: integer('stock_quantity').notNull().default(0),
    status: varchar('status', { length: 24 }).notNull().default('draft'),
    badges: jsonb('badges').$type<string[]>().notNull().default([]),
    imageTone: text('image_tone').notNull().default('from-primary/30 to-secondary/30'),
    seoTitle: varchar('seo_title', { length: 180 }).notNull(),
    seoDescription: text('seo_description').notNull(),
    digitalDelivery: boolean('digital_delivery').notNull().default(false),
    featured: boolean().notNull().default(false),
    popularity: integer().notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_store_products_category').on(table.categoryId),
    index('idx_store_products_status_created').on(table.status, table.createdAt),
    index('idx_store_products_featured').on(table.featured),
    index('idx_store_products_slug').on(table.slug),
  ],
);

export const storeProductVariants = pgTable(
  'store_product_variants',
  {
    id: text('id').primaryKey(),
    productId: text('product_id').notNull().references(() => storeProducts.id, { onDelete: 'cascade' }),
    label: varchar('label', { length: 80 }).notNull(),
    option: varchar('option', { length: 120 }).notNull(),
    priceCents: integer('price_cents').notNull(),
    stock: integer().notNull().default(0),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [index('idx_store_variants_product').on(table.productId)],
);

export const storeProductImages = pgTable(
  'store_product_images',
  {
    id: text('id').primaryKey(),
    productId: text('product_id').notNull().references(() => storeProducts.id, { onDelete: 'cascade' }),
    uploadId: text('upload_id').references(() => uploads.id, { onDelete: 'set null' }),
    url: text().notNull(),
    altText: varchar('alt_text', { length: 180 }).notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [index('idx_store_images_product').on(table.productId)],
);

export const storeCoupons = pgTable(
  'store_coupons',
  {
    id: text('id').primaryKey(),
    code: varchar('code', { length: 40 }).notNull().unique(),
    type: varchar('type', { length: 20 }).notNull(),
    value: integer().notNull(),
    minOrderCents: integer('min_order_cents').notNull().default(0),
    maxUses: integer('max_uses').notNull().default(0),
    usedCount: integer('used_count').notNull().default(0),
    startsAt: timestamp('starts_at', { withTimezone: true, mode: 'string' }).notNull(),
    endsAt: timestamp('ends_at', { withTimezone: true, mode: 'string' }).notNull(),
    active: boolean().notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [index('idx_store_coupons_active_window').on(table.active, table.startsAt, table.endsAt)],
);

export const storeCarts = pgTable(
  'store_carts',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }),
    guestKey: varchar('guest_key', { length: 120 }).unique(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [index('idx_store_carts_user').on(table.userId)],
);

export const storeCartItems = pgTable(
  'store_cart_items',
  {
    id: text('id').primaryKey(),
    cartId: text('cart_id').notNull().references(() => storeCarts.id, { onDelete: 'cascade' }),
    productId: text('product_id').notNull().references(() => storeProducts.id, { onDelete: 'cascade' }),
    variantId: text('variant_id').references(() => storeProductVariants.id, { onDelete: 'set null' }),
    quantity: integer().notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [index('idx_store_cart_items_cart').on(table.cartId)],
);

export const storeWishlistItems = pgTable(
  'store_wishlist_items',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    productId: text('product_id').notNull().references(() => storeProducts.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    uniqueIndex('uniq_store_wishlist_user_product').on(table.userId, table.productId),
    index('idx_store_wishlist_user').on(table.userId),
  ],
);

export const storeOrders = pgTable(
  'store_orders',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').references(() => users.id, { onDelete: 'set null' }),
    orderNumber: varchar('order_number', { length: 40 }).notNull().unique(),
    customerEmail: varchar('customer_email', { length: 255 }).notNull(),
    customerName: varchar('customer_name', { length: 160 }).notNull(),
    status: varchar('status', { length: 32 }).notNull().default('processing'),
    subtotalCents: integer('subtotal_cents').notNull(),
    discountCents: integer('discount_cents').notNull().default(0),
    shippingCents: integer('shipping_cents').notNull().default(0),
    taxCents: integer('tax_cents').notNull().default(0),
    totalCents: integer('total_cents').notNull(),
    currency: varchar('currency', { length: 3 }).notNull().default('USD'),
    couponCode: varchar('coupon_code', { length: 40 }),
    orderAccessTokenHash: varchar('order_access_token_hash', { length: 255 }).notNull(),
    stripeCheckoutSessionId: varchar('stripe_checkout_session_id', { length: 255 }),
    stripePaymentIntentId: varchar('stripe_payment_intent_id', { length: 255 }),
    invoiceNumber: varchar('invoice_number', { length: 60 }).notNull(),
    invoicePdfUrl: text('invoice_pdf_url'),
    shippingAddress: jsonb('shipping_address').$type<Record<string, string>>().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_store_orders_user_created').on(table.userId, table.createdAt),
    index('idx_store_orders_status').on(table.status),
    index('idx_store_orders_email_created').on(table.customerEmail, table.createdAt),
    index('idx_store_orders_access_token_hash').on(table.orderAccessTokenHash),
  ],
);

export const storeOrderItems = pgTable(
  'store_order_items',
  {
    id: text('id').primaryKey(),
    orderId: text('order_id').notNull().references(() => storeOrders.id, { onDelete: 'cascade' }),
    productId: text('product_id').references(() => storeProducts.id, { onDelete: 'set null' }),
    variantId: text('variant_id').references(() => storeProductVariants.id, { onDelete: 'set null' }),
    productName: varchar('product_name', { length: 180 }).notNull(),
    variantLabel: varchar('variant_label', { length: 180 }).notNull(),
    quantity: integer().notNull(),
    unitCents: integer('unit_cents').notNull(),
    lineCents: integer('line_cents').notNull(),
    digitalDelivery: boolean('digital_delivery').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [index('idx_store_order_items_order').on(table.orderId)],
);

export const storeOrderEvents = pgTable(
  'store_order_events',
  {
    id: text('id').primaryKey(),
    orderId: text('order_id').notNull().references(() => storeOrders.id, { onDelete: 'cascade' }),
    eventType: varchar('event_type', { length: 80 }).notNull(),
    label: text().notNull(),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [index('idx_store_order_events_order_created').on(table.orderId, table.createdAt)],
);

export const storeReviews = pgTable(
  'store_reviews',
  {
    id: text('id').primaryKey(),
    productId: text('product_id').notNull().references(() => storeProducts.id, { onDelete: 'cascade' }),
    userId: text('user_id').references(() => users.id, { onDelete: 'set null' }),
    author: varchar('author', { length: 120 }).notNull(),
    rating: integer().notNull(),
    body: text().notNull(),
    status: varchar('status', { length: 24 }).notNull().default('pending'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [index('idx_store_reviews_product_status').on(table.productId, table.status)],
);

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
export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  oauthAccounts: many(oauthAccounts),
  emailVerifications: many(emailVerifications),
  passwordResets: many(passwordResets),
  magicLinks: many(magicLinks),
  apiKeys: many(apiKeys),
  webhooks: many(webhooks),
  notifications: many(notifications),
  notificationPreferences: many(notificationPreferences),
  storeCarts: many(storeCarts),
  storeOrders: many(storeOrders),
  storeWishlistItems: many(storeWishlistItems),
  storeReviews: many(storeReviews),
  analyticsEvents: many(analyticsEvents),
  activities: many(activities),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const oauthAccountsRelations = relations(oauthAccounts, ({ one }) => ({
  user: one(users, { fields: [oauthAccounts.userId], references: [users.id] }),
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

export const storeCategoriesRelations = relations(storeCategories, ({ one, many }) => ({
  parent: one(storeCategories, { fields: [storeCategories.parentId], references: [storeCategories.id] }),
  products: many(storeProducts),
}));

export const storeProductsRelations = relations(storeProducts, ({ one, many }) => ({
  category: one(storeCategories, { fields: [storeProducts.categoryId], references: [storeCategories.id] }),
  variants: many(storeProductVariants),
  images: many(storeProductImages),
  reviews: many(storeReviews),
  wishlistItems: many(storeWishlistItems),
}));

export const storeProductVariantsRelations = relations(storeProductVariants, ({ one, many }) => ({
  product: one(storeProducts, { fields: [storeProductVariants.productId], references: [storeProducts.id] }),
  cartItems: many(storeCartItems),
  orderItems: many(storeOrderItems),
}));

export const storeProductImagesRelations = relations(storeProductImages, ({ one }) => ({
  product: one(storeProducts, { fields: [storeProductImages.productId], references: [storeProducts.id] }),
  upload: one(uploads, { fields: [storeProductImages.uploadId], references: [uploads.id] }),
}));

export const storeCartsRelations = relations(storeCarts, ({ one, many }) => ({
  user: one(users, { fields: [storeCarts.userId], references: [users.id] }),
  items: many(storeCartItems),
}));

export const storeCartItemsRelations = relations(storeCartItems, ({ one }) => ({
  cart: one(storeCarts, { fields: [storeCartItems.cartId], references: [storeCarts.id] }),
  product: one(storeProducts, { fields: [storeCartItems.productId], references: [storeProducts.id] }),
  variant: one(storeProductVariants, { fields: [storeCartItems.variantId], references: [storeProductVariants.id] }),
}));

export const storeWishlistItemsRelations = relations(storeWishlistItems, ({ one }) => ({
  user: one(users, { fields: [storeWishlistItems.userId], references: [users.id] }),
  product: one(storeProducts, { fields: [storeWishlistItems.productId], references: [storeProducts.id] }),
}));

export const storeOrdersRelations = relations(storeOrders, ({ one, many }) => ({
  user: one(users, { fields: [storeOrders.userId], references: [users.id] }),
  items: many(storeOrderItems),
  events: many(storeOrderEvents),
}));

export const storeOrderItemsRelations = relations(storeOrderItems, ({ one }) => ({
  order: one(storeOrders, { fields: [storeOrderItems.orderId], references: [storeOrders.id] }),
  product: one(storeProducts, { fields: [storeOrderItems.productId], references: [storeProducts.id] }),
  variant: one(storeProductVariants, { fields: [storeOrderItems.variantId], references: [storeProductVariants.id] }),
}));

export const storeOrderEventsRelations = relations(storeOrderEvents, ({ one }) => ({
  order: one(storeOrders, { fields: [storeOrderEvents.orderId], references: [storeOrders.id] }),
}));

export const storeReviewsRelations = relations(storeReviews, ({ one }) => ({
  product: one(storeProducts, { fields: [storeReviews.productId], references: [storeProducts.id] }),
  user: one(users, { fields: [storeReviews.userId], references: [users.id] }),
}));

export const activitiesRelations = relations(activities, ({ one }) => ({
  user: one(users, { fields: [activities.userId], references: [users.id] }),
}));
