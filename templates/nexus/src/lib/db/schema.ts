import { pgTable, text, varchar, integer, bigint, boolean, uniqueIndex, index, primaryKey, timestamp, jsonb, uuid } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// --- Users ----------------------------------------------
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
    // Legacy free-text role string. Phase 4 B1 introduced the relational
    // `roles` table and `users.role_id` FK below; this column is kept
    // alongside during the migration window because auth.service, get-session,
    // user.service, and audit/UI consumers still read `users.role`. New code
    // should prefer `userHasPermission(...)` from rbac.service. When all
    // legacy reads are migrated, this column can be dropped in a later phase.
    role: varchar('role', { length: 20 }).notNull().default('user'),
    // Phase 4 B1 - relational RBAC link. Nullable so existing rows continue
    // to work; seed + assignRoleToUser populate it for new/updated users.
    roleId: uuid('role_id').references(() => roles.id, { onDelete: 'set null' }),
    // Phase 4 B2 - admin-controlled lifecycle. Distinct from email_verified
    // (verification flag), lockedUntil (auth lockout window), and deletedAt
    // (GDPR soft-delete). Values:
    //   'active'    - normal user, may sign in
    //   'pending'   - invited but has not set a password yet
    //   'suspended' - admin has frozen the account; sign-in is blocked
    // Backfill (migration 0009): rows with null passwordHash -> 'pending'
    // (the invite-only flow), all others -> 'active'.
    status: varchar('status', { length: 20 }).notNull().default('active'),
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
    index('idx_users_role_id').on(table.roleId),
    index('idx_users_status').on(table.status),
    index('idx_users_created_at').on(table.createdAt),
    index('idx_users_deleted_at').on(table.deletedAt),
  ],
);

// --- RBAC -----------------------------------------------
// Phase 4 B1. Predefined roles at TL tier (Admin / Editor / Viewer); custom
// roles are a TP02 feature not enabled at TL. The relational model is shipped
// at TL so the admin UI (B2) can read/write against real tables and so TP/TX
// upgrades extend this schema rather than re-architect it.
//
// `slug` is the stable identifier (e.g. 'admin' / 'editor'); `label` is the
// human display string. `isSystem` flags the three predefined roles as
// non-deletable. `permissions` is its own entity so the UI can render the
// permission matrix per role and TP02 can let admins toggle bits per role.
export const roles = pgTable('roles', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: varchar('slug', { length: 32 }).notNull().unique(),
  label: varchar('label', { length: 64 }).notNull(),
  description: text('description'),
  isSystem: boolean('is_system').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const permissions = pgTable('permissions', {
  id: uuid('id').primaryKey().defaultRandom(),
  // Slug like 'users:read', 'roles:assign', 'data:export'.
  slug: varchar('slug', { length: 64 }).notNull().unique(),
  label: varchar('label', { length: 96 }).notNull(),
  description: text('description'),
  // Group for UI organisation (e.g. 'Users', 'Roles', 'Data', 'Settings').
  group: varchar('group', { length: 32 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const rolePermissions = pgTable(
  'role_permissions',
  {
    roleId: uuid('role_id').references(() => roles.id, { onDelete: 'cascade' }).notNull(),
    permissionId: uuid('permission_id').references(() => permissions.id, { onDelete: 'cascade' }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.roleId, table.permissionId] }),
    index('idx_role_permissions_perm').on(table.permissionId),
  ],
);

// --- Sessions -------------------------------------------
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

// --- Password Resets ------------------------------------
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

// --- Invitation Tokens ----------------------------------------
export const invitationTokens = pgTable(
  'invitation_tokens',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: varchar('token_hash', { length: 255 }).notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true, mode: 'string' }).notNull(),
    usedAt: timestamp('used_at', { withTimezone: true, mode: 'string' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [index('idx_invitation_tokens_user_id').on(table.userId)],
);

// --- Rate Limits ----------------------------------------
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

// --- Audit Log ------------------------------------------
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

// --- API Keys -------------------------------------------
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

// --- Webhooks -------------------------------------------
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

// --- Webhook Events (junction) --------------------------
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

// --- Webhook Deliveries ---------------------------------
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

// --- Notifications --------------------------------------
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

// --- Notification Preferences ---------------------------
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


// --- Uploads --------------------------------------------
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

// --- Activities -----------------------------------------
// Phase 3.7 - entity-scoped, user-meaningful event timeline.
//
// Distinct from `audit_log` (system-wide compliance trail). `activities` powers
// per-entity feeds - "what happened on this deal/project/task" rendered for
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
    // What was acted on. Generic string - consumers pick taxonomy
    // (e.g., 'project' / 'task' / 'deal' / 'contact').
    entityType: varchar('entity_type', { length: 64 }).notNull(),
    entityId: text('entity_id').notNull(),
    // Type of activity. Free string - consumers enforce taxonomy
    // (e.g., 'created' / 'status_changed' / 'comment_added' / 'note_added').
    type: varchar('type', { length: 64 }).notNull(),
    // Optional human title (e.g. "Status changed: Open -> Closed").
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

// --- Import Sessions (Phase 4 B4) -----------------------
// Tracks the lifecycle of an admin's CSV import (parse -> validate -> commit).
// One row per attempt; preserved across status transitions so the recent-
// imports surface can read the audit trail without joining audit_log.
//
// `entity_type` keeps the table reusable for future Phase 5 family imports
// (CRM contacts, products, etc.) - for B4 only `'users'` is wired.
//
// Using `text('id')` PK with client-generated `uuidv4()` to match the rest of
// the template (uploads, activities, etc.) - NOT `uuid().defaultRandom()`.
export const importSessions = pgTable(
  'import_sessions',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    uploadId: text('upload_id').notNull().references(() => uploads.id, { onDelete: 'cascade' }),
    entityType: varchar('entity_type', { length: 32 }).notNull(),
    status: varchar('status', { length: 16 }).notNull(),
    totalRows: integer('total_rows'),
    columnMapping: jsonb('column_mapping').$type<Record<string, string>>(),
    validationReport: jsonb('validation_report').$type<Record<string, unknown>>(),
    committedCount: integer('committed_count'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_import_sessions_user_created').on(table.userId, table.createdAt),
  ],
);

// --- System Settings (Phase 4 B7) -----------------------
// Application-wide key-value configuration store. Keys are seed-driven
// (admins edit values; adding new keys is a TP+ feature). `value` is jsonb
// so any of string/number/boolean/object/array round-trips without coercion.
// `type` is the editor hint that drives validation on writes.
//
// `isSecret` flips the response shape: list/get endpoints mask the value
// (return `'***'`) until the caller explicitly opts in via a reveal action.
//
// `updatedBy` is `text` to FK against `users.id` (which is also `text` -
// see the Users table above). Using `uuid` here would crash the migration.
export const systemSettings = pgTable(
  'system_settings',
  {
    key: varchar('key', { length: 128 }).primaryKey(),
    value: jsonb('value').$type<unknown>().notNull(),
    // Free-text category for UI grouping (e.g. 'general', 'security',
    // 'email', 'integrations'). 32 chars is plenty for slugs.
    category: varchar('category', { length: 32 }).notNull(),
    label: varchar('label', { length: 128 }).notNull(),
    description: text('description'),
    // Editor type hint: 'string' | 'number' | 'boolean' | 'json' | 'select'.
    // 'select' uses options from `metadata.options[]`.
    type: varchar('type', { length: 16 }).notNull(),
    // Per-key metadata: validation rules, default, options for select, etc.
    metadata: jsonb('metadata').$type<Record<string, unknown>>().default({}).notNull(),
    // Sensitive values (API keys, secrets) are masked in API responses.
    isSecret: boolean('is_secret').default(false).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
    updatedBy: text('updated_by').references(() => users.id, { onDelete: 'set null' }),
  },
  (table) => [
    index('idx_system_settings_category').on(table.category),
  ],
);

// --- Analytics Events -----------------------------------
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

// --- Relations ------------------------------------------
export const usersRelations = relations(users, ({ many, one }) => ({
  sessions: many(sessions),
  passwordResets: many(passwordResets),
  invitationTokens: many(invitationTokens),
  apiKeys: many(apiKeys),
  webhooks: many(webhooks),
  notifications: many(notifications),
  notificationPreferences: many(notificationPreferences),
  analyticsEvents: many(analyticsEvents),
  activities: many(activities),
  // Phase 4 B1 - relational role link. Resolves the role row joined via
  // users.role_id when present; legacy rows where role_id is null fall
  // through and rely on the varchar `role` column.
  roleRef: one(roles, { fields: [users.roleId], references: [roles.id] }),
}));

export const rolesRelations = relations(roles, ({ many }) => ({
  permissions: many(rolePermissions),
  users: many(users),
}));

export const permissionsRelations = relations(permissions, ({ many }) => ({
  roles: many(rolePermissions),
}));

export const rolePermissionsRelations = relations(rolePermissions, ({ one }) => ({
  role: one(roles, { fields: [rolePermissions.roleId], references: [roles.id] }),
  permission: one(permissions, { fields: [rolePermissions.permissionId], references: [permissions.id] }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const invitationTokensRelations = relations(invitationTokens, ({ one }) => ({
  user: one(users, { fields: [invitationTokens.userId], references: [users.id] }),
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

export const importSessionsRelations = relations(importSessions, ({ one }) => ({
  user: one(users, { fields: [importSessions.userId], references: [users.id] }),
  upload: one(uploads, { fields: [importSessions.uploadId], references: [uploads.id] }),
}));

export const systemSettingsRelations = relations(systemSettings, ({ one }) => ({
  updater: one(users, { fields: [systemSettings.updatedBy], references: [users.id] }),
}));
