import { pgTable, text, varchar, integer, bigint, boolean, uniqueIndex, index, primaryKey, timestamp, jsonb, type AnyPgColumn } from 'drizzle-orm/pg-core';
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
// non-2xx OR on connection drops) don't double-apply subscription updates,
// invoice insertions, etc. See src/app/api/webhooks/stripe/route.ts.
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

// ─── Blog / CMS CMS Domain ─────────────────────────────────────────
export const cmsCategories = pgTable(
  'cms_categories',
  {
    id: text('id').primaryKey(),
    parentId: text('parent_id').references((): AnyPgColumn => cmsCategories.id, { onDelete: 'set null' }),
    name: varchar('name', { length: 120 }).notNull(),
    slug: varchar('slug', { length: 160 }).notNull().unique(),
    description: text('description'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_cms_categories_parent').on(table.parentId),
    index('idx_cms_categories_slug').on(table.slug),
  ],
);

export const cmsTags = pgTable(
  'cms_tags',
  {
    id: text('id').primaryKey(),
    name: varchar('name', { length: 120 }).notNull(),
    slug: varchar('slug', { length: 160 }).notNull().unique(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [index('idx_cms_tags_slug').on(table.slug)],
);

export const cmsPosts = pgTable(
  'cms_posts',
  {
    id: text('id').primaryKey(),
    type: varchar('type', { length: 20 }).notNull().default('post'),
    authorId: text('author_id').references(() => users.id, { onDelete: 'set null' }),
    categoryId: text('category_id').references(() => cmsCategories.id, { onDelete: 'set null' }),
    featuredImageUploadId: text('featured_image_upload_id').references(() => uploads.id, { onDelete: 'set null' }),
    title: varchar('title', { length: 220 }).notNull(),
    slug: varchar('slug', { length: 240 }).notNull().unique(),
    excerpt: text(),
    bodyMarkdown: text('body_markdown').notNull(),
    bodyHtml: text('body_html'),
    status: varchar('status', { length: 20 }).notNull().default('draft'),
    seoTitle: varchar('seo_title', { length: 255 }),
    seoDescription: varchar('seo_description', { length: 320 }),
    canonicalUrl: text('canonical_url'),
    ogImageUploadId: text('og_image_upload_id').references(() => uploads.id, { onDelete: 'set null' }),
    readingTimeMinutes: integer('reading_time_minutes').notNull().default(1),
    tableOfContents: jsonb('table_of_contents').$type<Array<{ level: number; text: string; slug: string }>>().notNull().default([]),
    scheduledAt: timestamp('scheduled_at', { withTimezone: true, mode: 'string' }),
    publishedAt: timestamp('published_at', { withTimezone: true, mode: 'string' }),
    archivedAt: timestamp('archived_at', { withTimezone: true, mode: 'string' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_cms_posts_author_created').on(table.authorId, table.createdAt, table.id),
    index('idx_cms_posts_category_created').on(table.categoryId, table.createdAt, table.id),
    index('idx_cms_posts_status_published').on(table.status, table.publishedAt, table.id),
    index('idx_cms_posts_type_status_published').on(table.type, table.status, table.publishedAt, table.id),
    index('idx_cms_posts_slug').on(table.slug),
  ],
);

export const cmsPostTags = pgTable(
  'cms_post_tags',
  {
    postId: text('post_id').notNull().references(() => cmsPosts.id, { onDelete: 'cascade' }),
    tagId: text('tag_id').notNull().references(() => cmsTags.id, { onDelete: 'cascade' }),
  },
  (table) => [
    primaryKey({ columns: [table.postId, table.tagId] }),
    index('idx_cms_post_tags_tag').on(table.tagId),
  ],
);

export const cmsPostRevisions = pgTable(
  'cms_post_revisions',
  {
    id: text('id').primaryKey(),
    postId: text('post_id').notNull().references(() => cmsPosts.id, { onDelete: 'cascade' }),
    editorId: text('editor_id').references(() => users.id, { onDelete: 'set null' }),
    version: integer('version').notNull(),
    title: varchar('title', { length: 220 }).notNull(),
    slug: varchar('slug', { length: 240 }).notNull(),
    bodyMarkdown: text('body_markdown').notNull(),
    bodyHtml: text('body_html'),
    status: varchar('status', { length: 20 }).notNull(),
    snapshot: jsonb('snapshot').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_cms_revisions_post_created').on(table.postId, table.createdAt, table.id),
  ],
);

export const cmsComments = pgTable(
  'cms_comments',
  {
    id: text('id').primaryKey(),
    postId: text('post_id').notNull().references(() => cmsPosts.id, { onDelete: 'cascade' }),
    userId: text('user_id').references(() => users.id, { onDelete: 'set null' }),
    displayName: varchar('display_name', { length: 120 }).notNull(),
    emailHash: varchar('email_hash', { length: 64 }),
    body: text('body').notNull(),
    status: varchar('status', { length: 20 }).notNull().default('pending'),
    moderatedBy: text('moderated_by').references(() => users.id, { onDelete: 'set null' }),
    moderatedAt: timestamp('moderated_at', { withTimezone: true, mode: 'string' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_cms_comments_post_status_created').on(table.postId, table.status, table.createdAt, table.id),
    index('idx_cms_comments_user_created').on(table.userId, table.createdAt, table.id),
  ],
);

export const cmsMediaItems = pgTable(
  'cms_media_items',
  {
    id: text('id').primaryKey(),
    uploadId: text('upload_id').notNull().references(() => uploads.id, { onDelete: 'cascade' }).unique(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    altText: varchar('alt_text', { length: 255 }),
    caption: text('caption'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_cms_media_user_created').on(table.userId, table.createdAt, table.id),
    index('idx_cms_media_upload').on(table.uploadId),
  ],
);

export const cmsPostViews = pgTable(
  'cms_post_views',
  {
    id: text('id').primaryKey(),
    postId: text('post_id').notNull().references(() => cmsPosts.id, { onDelete: 'cascade' }),
    sessionIdHash: varchar('session_id_hash', { length: 64 }),
    referrer: text('referrer'),
    userAgentHash: varchar('user_agent_hash', { length: 64 }),
    viewedAt: timestamp('viewed_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_cms_post_views_post_viewed').on(table.postId, table.viewedAt, table.id),
    index('idx_cms_post_views_viewed').on(table.viewedAt, table.id),
  ],
);

// ─── Activities ─────────────────────────────────────────
// Phase 3.7 — entity-scoped, user-meaningful event timeline.
//
// Distinct from `audit_log` (system-wide compliance trail). `activities` powers
// per-entity feeds — "what happened on this deal/project/task" rendered for
// human eyes. Consumers (Project Management ProjectHub, CRM Pipeline CRM, etc.) compose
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
  analyticsEvents: many(analyticsEvents),
  activities: many(activities),
  cmsPosts: many(cmsPosts),
  cmsComments: many(cmsComments),
  cmsMediaItems: many(cmsMediaItems),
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

export const cmsCategoriesRelations = relations(cmsCategories, ({ one, many }) => ({
  parent: one(cmsCategories, {
    fields: [cmsCategories.parentId],
    references: [cmsCategories.id],
    relationName: 'category_children',
  }),
  children: many(cmsCategories, { relationName: 'category_children' }),
  posts: many(cmsPosts),
}));

export const cmsTagsRelations = relations(cmsTags, ({ many }) => ({
  postTags: many(cmsPostTags),
}));

export const cmsPostsRelations = relations(cmsPosts, ({ one, many }) => ({
  author: one(users, { fields: [cmsPosts.authorId], references: [users.id] }),
  category: one(cmsCategories, { fields: [cmsPosts.categoryId], references: [cmsCategories.id] }),
  featuredImage: one(uploads, { fields: [cmsPosts.featuredImageUploadId], references: [uploads.id] }),
  ogImage: one(uploads, { fields: [cmsPosts.ogImageUploadId], references: [uploads.id] }),
  postTags: many(cmsPostTags),
  revisions: many(cmsPostRevisions),
  comments: many(cmsComments),
  views: many(cmsPostViews),
}));

export const cmsPostTagsRelations = relations(cmsPostTags, ({ one }) => ({
  post: one(cmsPosts, { fields: [cmsPostTags.postId], references: [cmsPosts.id] }),
  tag: one(cmsTags, { fields: [cmsPostTags.tagId], references: [cmsTags.id] }),
}));

export const cmsPostRevisionsRelations = relations(cmsPostRevisions, ({ one }) => ({
  post: one(cmsPosts, { fields: [cmsPostRevisions.postId], references: [cmsPosts.id] }),
  editor: one(users, { fields: [cmsPostRevisions.editorId], references: [users.id] }),
}));

export const cmsCommentsRelations = relations(cmsComments, ({ one }) => ({
  post: one(cmsPosts, { fields: [cmsComments.postId], references: [cmsPosts.id] }),
  user: one(users, { fields: [cmsComments.userId], references: [users.id] }),
  moderator: one(users, { fields: [cmsComments.moderatedBy], references: [users.id] }),
}));

export const cmsMediaItemsRelations = relations(cmsMediaItems, ({ one }) => ({
  upload: one(uploads, { fields: [cmsMediaItems.uploadId], references: [uploads.id] }),
  user: one(users, { fields: [cmsMediaItems.userId], references: [users.id] }),
}));

export const cmsPostViewsRelations = relations(cmsPostViews, ({ one }) => ({
  post: one(cmsPosts, { fields: [cmsPostViews.postId], references: [cmsPosts.id] }),
}));

export const activitiesRelations = relations(activities, ({ one }) => ({
  user: one(users, { fields: [activities.userId], references: [users.id] }),
}));
