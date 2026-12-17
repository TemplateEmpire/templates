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
    // Per-user profile visibility.
    // 'public' = any signed-in user can view profile + post history.
    // 'private' = only the owner + followers (when following relation exists) can view.
    profileVisibility: varchar('profile_visibility', { length: 10 }).notNull().default('public'),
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

// Stripe webhook event dedup table removed — billing is intentionally absent.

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

// Billing (plans/subscriptions/invoices) intentionally absent — pair this
// with a SaaS-starter template if Stripe checkout / portal is required.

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

// ─── Posts (content) ───────────────────────────────
// Text posts authored by users. Soft-deletable via deletedAt.
// Visibility 'public' (default) is visible to any viewer of the author's
// profile. 'followers' is visible to the author and confirmed followers only.
// Note: post visibility composes with author profile visibility — a public post
// on a private profile is still hidden from non-followers (same rule applies
// at the list layer).
export const posts = pgTable(
  'posts',
  {
    id: text('id').primaryKey(),
    authorId: text('author_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    content: text('content').notNull(),
    visibility: varchar('visibility', { length: 20 }).notNull().default('public'),
    // Optional single image attachment. Stores a URL (local /uploads or S3/R2).
    imageUrl: text('image_url'),
    // Auto-extracted link preview when the post contains a URL. Stored as JSON:
    // { url, title, description, imageUrl }. Populated asynchronously after insert.
    linkPreview: jsonb('link_preview').$type<{
      url: string;
      title: string | null;
      description: string | null;
      imageUrl: string | null;
    } | null>(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
    deletedAt: timestamp('deleted_at', { withTimezone: true, mode: 'string' }),
  },
  (table) => [
    index('idx_posts_author_created').on(table.authorId, table.createdAt),
    index('idx_posts_created_at').on(table.createdAt),
    index('idx_posts_deleted_at').on(table.deletedAt),
  ],
);

// ─── Comments (content) ─────────────────────────────
// Threaded comments on posts. Reply nesting via parent_id self-reference.
// UI-side threading is done by grouping same-post rows by parent_id.
// Two-level threading (top-level + one reply level) is supported natively;
// deeper nesting is allowed but not enforced at the schema level.
export const comments = pgTable(
  'comments',
  {
    id: text('id').primaryKey(),
    postId: text('post_id').notNull().references(() => posts.id, { onDelete: 'cascade' }),
    authorId: text('author_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    parentId: text('parent_id'),
    content: text('content').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
    deletedAt: timestamp('deleted_at', { withTimezone: true, mode: 'string' }),
  },
  (table) => [
    index('idx_comments_post_created').on(table.postId, table.createdAt),
    index('idx_comments_parent').on(table.parentId),
    index('idx_comments_author').on(table.authorId),
    index('idx_comments_deleted_at').on(table.deletedAt),
  ],
);

// ─── Post Likes (engagement) ────────────────────────
// One like per (user, post). Composite PK prevents duplicates.
// Cascade delete on both sides — removing a user or a post wipes their likes.
export const postLikes = pgTable(
  'post_likes',
  {
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    postId: text('post_id').notNull().references(() => posts.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.postId] }),
    index('idx_post_likes_post').on(table.postId),
    index('idx_post_likes_user').on(table.userId),
  ],
);

// ─── Post Hashtags (discovery) ──────────────────────
// Normalized hashtag index. One row per (post, tag). Tag is stored lowercase
// with no leading '#'. Composite PK prevents dup rows when the same tag
// appears twice in one post's content.
export const postHashtags = pgTable(
  'post_hashtags',
  {
    postId: text('post_id').notNull().references(() => posts.id, { onDelete: 'cascade' }),
    tag: varchar('tag', { length: 64 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.postId, table.tag] }),
    index('idx_post_hashtags_tag_created').on(table.tag, table.createdAt),
  ],
);

// ─── Post Bookmarks (engagement) ────────────────────
// Personal "save for later" collection. Composite PK prevents duplicates.
// Cascade on both sides — removing user or post wipes their bookmarks.
export const postBookmarks = pgTable(
  'post_bookmarks',
  {
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    postId: text('post_id').notNull().references(() => posts.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.postId] }),
    index('idx_post_bookmarks_user_created').on(table.userId, table.createdAt),
    index('idx_post_bookmarks_post').on(table.postId),
  ],
);

// ─── Blocked Users (moderation) ─────────────────────
// Directed block relation. blockerId has blocked blockedId.
// Both sides cascade on user delete. A block is mutual in effect —
// content from blocked users is hidden from the blocker, and the blocker's
// content is hidden from the blocked user (both directions checked at the
// visibility layer).
export const blockedUsers = pgTable(
  'blocked_users',
  {
    blockerId: text('blocker_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    blockedId: text('blocked_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.blockerId, table.blockedId] }),
    index('idx_blocked_users_blocker').on(table.blockerId),
    index('idx_blocked_users_blocked').on(table.blockedId),
  ],
);

// ─── Reports (moderation) ───────────────────────────
// Content reports filed by users. target_type is 'post' or 'comment'.
// Soft-association: reporterId is SET NULL on user delete to preserve the
// moderation record. status transitions: pending → reviewed | dismissed.
export const reports = pgTable(
  'reports',
  {
    id: text('id').primaryKey(),
    reporterId: text('reporter_id').references(() => users.id, { onDelete: 'set null' }),
    targetType: varchar('target_type', { length: 10 }).notNull(),
    targetId: text('target_id').notNull(),
    reason: varchar('reason', { length: 500 }).notNull(),
    status: varchar('status', { length: 20 }).notNull().default('pending'),
    reviewedBy: text('reviewed_by').references(() => users.id, { onDelete: 'set null' }),
    reviewedAt: timestamp('reviewed_at', { withTimezone: true, mode: 'string' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_reports_status_created').on(table.status, table.createdAt),
    index('idx_reports_target').on(table.targetType, table.targetId),
    index('idx_reports_reporter').on(table.reporterId),
  ],
);

// ─── Post Reposts (engagement) ──────────────────────
// One repost per (reposter, original post). Composite PK prevents double-repost.
// Cascade on both sides — removing user or post wipes their reposts.
export const postReposts = pgTable(
  'post_reposts',
  {
    reposterId: text('reposter_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    originalPostId: text('original_post_id').notNull().references(() => posts.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.reposterId, table.originalPostId] }),
    index('idx_post_reposts_original').on(table.originalPostId),
    index('idx_post_reposts_reposter_created').on(table.reposterId, table.createdAt),
  ],
);

// ─── Follows (social graph) ─────────────────────────
// Directed follow relation. followerId follows followeeId.
// Composite PK on (follower, followee) prevents duplicate follow rows.
// Both sides cascade on user delete.
export const follows = pgTable(
  'follows',
  {
    followerId: text('follower_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    followeeId: text('followee_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.followerId, table.followeeId] }),
    index('idx_follows_followee').on(table.followeeId),
    index('idx_follows_follower').on(table.followerId),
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
  followers: many(follows, { relationName: 'followee' }),
  following: many(follows, { relationName: 'follower' }),
  posts: many(posts),
  reposts: many(postReposts),
  blocking: many(blockedUsers, { relationName: 'blocker' }),
  blockedBy: many(blockedUsers, { relationName: 'blocked' }),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  author: one(users, { fields: [posts.authorId], references: [users.id] }),
  likes: many(postLikes),
  comments: many(comments),
  hashtags: many(postHashtags),
  reposts: many(postReposts),
}));

export const postRepostsRelations = relations(postReposts, ({ one }) => ({
  reposter: one(users, { fields: [postReposts.reposterId], references: [users.id] }),
  originalPost: one(posts, { fields: [postReposts.originalPostId], references: [posts.id] }),
}));

export const blockedUsersRelations = relations(blockedUsers, ({ one }) => ({
  blocker: one(users, { fields: [blockedUsers.blockerId], references: [users.id], relationName: 'blocker' }),
  blocked: one(users, { fields: [blockedUsers.blockedId], references: [users.id], relationName: 'blocked' }),
}));

export const reportsRelations = relations(reports, ({ one }) => ({
  reporter: one(users, { fields: [reports.reporterId], references: [users.id], relationName: 'reporter' }),
  reviewer: one(users, { fields: [reports.reviewedBy], references: [users.id], relationName: 'reviewer' }),
}));

export const postHashtagsRelations = relations(postHashtags, ({ one }) => ({
  post: one(posts, { fields: [postHashtags.postId], references: [posts.id] }),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  post: one(posts, { fields: [comments.postId], references: [posts.id] }),
  author: one(users, { fields: [comments.authorId], references: [users.id] }),
}));

export const postLikesRelations = relations(postLikes, ({ one }) => ({
  user: one(users, { fields: [postLikes.userId], references: [users.id] }),
  post: one(posts, { fields: [postLikes.postId], references: [posts.id] }),
}));

export const followsRelations = relations(follows, ({ one }) => ({
  follower: one(users, {
    fields: [follows.followerId],
    references: [users.id],
    relationName: 'follower',
  }),
  followee: one(users, {
    fields: [follows.followeeId],
    references: [users.id],
    relationName: 'followee',
  }),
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

export const activitiesRelations = relations(activities, ({ one }) => ({
  user: one(users, { fields: [activities.userId], references: [users.id] }),
}));
