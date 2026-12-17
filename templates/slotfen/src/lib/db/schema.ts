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
// Booking domain (Booking / Scheduling Slotfen)
export const bookingServices = pgTable(
  'booking_services',
  {
    id: text('id').primaryKey(),
    slug: varchar('slug', { length: 120 }).notNull().unique(),
    name: varchar('name', { length: 160 }).notNull(),
    description: text('description').notNull(),
    durationMinutes: integer('duration_minutes').notNull(),
    priceCents: integer('price_cents').notNull().default(0),
    bufferMinutes: integer('buffer_minutes').notNull().default(0),
    leadTimeHours: integer('lead_time_hours').notNull().default(0),
    category: varchar('category', { length: 40 }).notNull(),
    active: boolean('active').notNull().default(true),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_booking_services_active_sort').on(table.active, table.sortOrder),
    index('idx_booking_services_slug').on(table.slug),
  ],
);

export const bookingAvailabilityRules = pgTable(
  'booking_availability_rules',
  {
    id: text('id').primaryKey(),
    serviceId: text('service_id').notNull().references(() => bookingServices.id, { onDelete: 'cascade' }),
    weekday: integer('weekday').notNull(),
    startsMinute: integer('starts_minute').notNull(),
    endsMinute: integer('ends_minute').notNull(),
    timezone: varchar('timezone', { length: 80 }).notNull(),
    maxBookings: integer('max_bookings').notNull().default(8),
    active: boolean('active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_booking_availability_service_weekday').on(table.serviceId, table.weekday),
  ],
);

export const bookingBlockedDates = pgTable(
  'booking_blocked_dates',
  {
    id: text('id').primaryKey(),
    serviceId: text('service_id').references(() => bookingServices.id, { onDelete: 'cascade' }),
    date: varchar('date', { length: 10 }).notNull(),
    reason: text('reason').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_booking_blocked_dates_date').on(table.date),
    index('idx_booking_blocked_dates_service').on(table.serviceId),
  ],
);

export const bookingSlots = pgTable(
  'booking_slots',
  {
    id: text('id').primaryKey(),
    serviceId: text('service_id').notNull().references(() => bookingServices.id, { onDelete: 'cascade' }),
    date: varchar('date', { length: 10 }).notNull(),
    startsAt: timestamp('starts_at', { withTimezone: true, mode: 'string' }).notNull(),
    endsAt: timestamp('ends_at', { withTimezone: true, mode: 'string' }).notNull(),
    localTime: varchar('local_time', { length: 10 }).notNull(),
    timezone: varchar('timezone', { length: 80 }).notNull(),
    status: varchar('status', { length: 20 }).notNull().default('available'),
    room: varchar('room', { length: 120 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_booking_slots_service_starts').on(table.serviceId, table.startsAt, table.id),
    index('idx_booking_slots_date_status').on(table.date, table.status),
    uniqueIndex('uniq_booking_slot_room_start').on(table.room, table.startsAt),
  ],
);

export const bookings = pgTable(
  'bookings',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').references(() => users.id, { onDelete: 'set null' }),
    serviceId: text('service_id').notNull().references(() => bookingServices.id, { onDelete: 'restrict' }),
    slotId: text('slot_id').notNull().references(() => bookingSlots.id, { onDelete: 'restrict' }).unique(),
    customerName: varchar('customer_name', { length: 160 }).notNull(),
    customerEmail: varchar('customer_email', { length: 255 }).notNull(),
    customerPhone: varchar('customer_phone', { length: 40 }),
    startsAt: timestamp('starts_at', { withTimezone: true, mode: 'string' }).notNull(),
    endsAt: timestamp('ends_at', { withTimezone: true, mode: 'string' }).notNull(),
    timezone: varchar('timezone', { length: 80 }).notNull(),
    status: varchar('status', { length: 24 }).notNull().default('pending'),
    paymentStatus: varchar('payment_status', { length: 24 }).notNull().default('not_required'),
    paymentMode: varchar('payment_mode', { length: 24 }).notNull().default('none'),
    amountDueCents: integer('amount_due_cents').notNull().default(0),
    amountPaidCents: integer('amount_paid_cents').notNull().default(0),
    stripeCheckoutSessionId: varchar('stripe_checkout_session_id', { length: 255 }),
    stripePaymentIntentId: varchar('stripe_payment_intent_id', { length: 255 }),
    refundStatus: varchar('refund_status', { length: 24 }).notNull().default('none'),
    refundedAt: timestamp('refunded_at', { withTimezone: true, mode: 'string' }),
    customerNotes: text('customer_notes'),
    cancellationReason: text('cancellation_reason'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_bookings_user_starts').on(table.userId, table.startsAt, table.id),
    index('idx_bookings_service_starts').on(table.serviceId, table.startsAt, table.id),
    index('idx_bookings_email_starts').on(table.customerEmail, table.startsAt, table.id),
    index('idx_bookings_status').on(table.status),
    index('idx_bookings_payment_status').on(table.paymentStatus),
    index('idx_bookings_stripe_checkout_session').on(table.stripeCheckoutSessionId),
    index('idx_bookings_stripe_payment_intent').on(table.stripePaymentIntentId),
  ],
);

export const bookingNotes = pgTable(
  'booking_notes',
  {
    id: text('id').primaryKey(),
    bookingId: text('booking_id').notNull().references(() => bookings.id, { onDelete: 'cascade' }),
    userId: text('user_id').references(() => users.id, { onDelete: 'set null' }),
    note: text('note').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_booking_notes_booking_created').on(table.bookingId, table.createdAt),
  ],
);

export const bookingReminders = pgTable(
  'booking_reminders',
  {
    id: text('id').primaryKey(),
    bookingId: text('booking_id').notNull().references(() => bookings.id, { onDelete: 'cascade' }),
    reminderType: varchar('reminder_type', { length: 40 }).notNull(),
    scheduledFor: timestamp('scheduled_for', { withTimezone: true, mode: 'string' }).notNull(),
    status: varchar('status', { length: 24 }).notNull().default('queued'),
    sentAt: timestamp('sent_at', { withTimezone: true, mode: 'string' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull(),
  },
  (table) => [
    index('idx_booking_reminders_due').on(table.status, table.scheduledFor),
    index('idx_booking_reminders_booking').on(table.bookingId),
  ],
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
  analyticsEvents: many(analyticsEvents),
  activities: many(activities),
  bookings: many(bookings),
  bookingNotes: many(bookingNotes),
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

export const bookingServicesRelations = relations(bookingServices, ({ many }) => ({
  availabilityRules: many(bookingAvailabilityRules),
  blockedDates: many(bookingBlockedDates),
  slots: many(bookingSlots),
  bookings: many(bookings),
}));

export const bookingAvailabilityRulesRelations = relations(bookingAvailabilityRules, ({ one }) => ({
  service: one(bookingServices, {
    fields: [bookingAvailabilityRules.serviceId],
    references: [bookingServices.id],
  }),
}));

export const bookingBlockedDatesRelations = relations(bookingBlockedDates, ({ one }) => ({
  service: one(bookingServices, {
    fields: [bookingBlockedDates.serviceId],
    references: [bookingServices.id],
  }),
}));

export const bookingSlotsRelations = relations(bookingSlots, ({ one, many }) => ({
  service: one(bookingServices, { fields: [bookingSlots.serviceId], references: [bookingServices.id] }),
  bookings: many(bookings),
}));

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  user: one(users, { fields: [bookings.userId], references: [users.id] }),
  service: one(bookingServices, { fields: [bookings.serviceId], references: [bookingServices.id] }),
  slot: one(bookingSlots, { fields: [bookings.slotId], references: [bookingSlots.id] }),
  notes: many(bookingNotes),
  reminders: many(bookingReminders),
}));

export const bookingNotesRelations = relations(bookingNotes, ({ one }) => ({
  booking: one(bookings, { fields: [bookingNotes.bookingId], references: [bookings.id] }),
  user: one(users, { fields: [bookingNotes.userId], references: [users.id] }),
}));

export const bookingRemindersRelations = relations(bookingReminders, ({ one }) => ({
  booking: one(bookings, { fields: [bookingReminders.bookingId], references: [bookings.id] }),
}));

export const activitiesRelations = relations(activities, ({ one }) => ({
  user: one(users, { fields: [activities.userId], references: [users.id] }),
}));
