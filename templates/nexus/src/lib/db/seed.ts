import { basename } from 'node:path';
import { loadEnvConfig } from '@next/env';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { createHash, createCipheriv, randomBytes } from 'crypto';
import * as schema from './schema';
import type { AppDatabase } from './index';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';

loadEnvConfig(process.cwd());

function encryptWebhookSecret(plaintext: string): string {
  const secret = process.env.WEBHOOK_ENCRYPTION_KEY || process.env.JWT_SECRET || 'dev-only-webhook-key';
  const key = createHash('sha256').update(`webhook-secret-encryption:${secret}`).digest();
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64');
}

// Override via SEED_PASSWORD env var; defaults are for local development only.
const DEMO_PASSWORD = process.env.SEED_PASSWORD || 'Password123!!';

function daysAgo(n: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString();
}

export async function seedDatabase(db: AppDatabase): Promise<void> {
  if (process.env.NODE_ENV === 'production' && process.env.DEMO_MODE !== 'true') {
    logger.warn('Refusing to seed in production. Set NODE_ENV=development or DEMO_MODE=true to seed.');
    return;
  }

  // Idempotency guard - skip if the canonical demo admin already exists.
  // Re-running `pnpm db:seed` on a populated dev/demo database should be a
  // no-op, not a unique-constraint crash.
  const existing = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, 'admin@example.com'))
    .limit(1);
  if (existing.length > 0) {
    logger.info('Seed skipped: admin@example.com already exists. Delete or truncate the users table to re-seed.');
    return;
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  const now = new Date().toISOString();

  const adminId = uuidv4();
  const userId = uuidv4();
  const demoApiKey = `${SITE_CONFIG.apiKeys.prefix}demo_000000000000000000000000`;
  const oldDemoApiKey = `${SITE_CONFIG.apiKeys.prefix}old_0000000000000000000000000`;

  await db.transaction(async (tx) => {
    // --- RBAC Roles -------------------------------------
    // Phase 4 B1. Three predefined system roles. Admin sees everything,
    // Editor can read users / write data / export, Viewer is read-only.
    const adminRoleId = uuidv4();
    const editorRoleId = uuidv4();
    const viewerRoleId = uuidv4();

    await tx.insert(schema.roles)
      .values([
        {
          id: adminRoleId,
          slug: 'admin',
          label: 'Admin',
          description: 'Full access to all platform features.',
          isSystem: true,
          createdAt: now,
        },
        {
          id: editorRoleId,
          slug: 'editor',
          label: 'Editor',
          description: 'Can read and write content; cannot manage users or roles.',
          isSystem: true,
          createdAt: now,
        },
        {
          id: viewerRoleId,
          slug: 'viewer',
          label: 'Viewer',
          description: 'Read-only access. Cannot modify any data.',
          isSystem: true,
          createdAt: now,
        },
      ]);

    // --- RBAC Permissions -------------------------------
    type PermSeed = { slug: string; label: string; group: string; description: string };
    const permissionSeeds: PermSeed[] = [
      // Users
      { slug: 'users:read', label: 'View users', group: 'Users', description: 'List and view user profiles.' },
      { slug: 'users:write', label: 'Edit users', group: 'Users', description: 'Edit user profile data.' },
      { slug: 'users:delete', label: 'Delete users', group: 'Users', description: 'Delete or deactivate user accounts.' },
      { slug: 'users:invite', label: 'Invite users', group: 'Users', description: 'Send invitations to new users.' },
      // Roles
      { slug: 'roles:read', label: 'View roles', group: 'Roles', description: 'View role definitions and permissions.' },
      { slug: 'roles:assign', label: 'Assign roles', group: 'Roles', description: "Change a user's assigned role." },
      // Data
      { slug: 'data:read', label: 'Read data', group: 'Data', description: 'Read application data.' },
      { slug: 'data:write', label: 'Write data', group: 'Data', description: 'Create or update application data.' },
      { slug: 'data:delete', label: 'Delete data', group: 'Data', description: 'Delete application data.' },
      { slug: 'data:export', label: 'Export data', group: 'Data', description: 'Export data to CSV / JSON.' },
      { slug: 'data:import', label: 'Import data', group: 'Data', description: 'Import data from CSV / JSON.' },
      // Settings
      { slug: 'settings:read', label: 'View settings', group: 'Settings', description: 'View workspace settings.' },
      { slug: 'settings:write', label: 'Edit settings', group: 'Settings', description: 'Modify workspace settings.' },
      // Audit
      { slug: 'audit:read', label: 'View audit log', group: 'Audit', description: 'Read the audit log.' },
      { slug: 'audit:export', label: 'Export audit log', group: 'Audit', description: 'Export audit log entries.' },
      // Security
      { slug: 'security:read', label: 'View security events', group: 'Security', description: 'Read security-related events.' },
      { slug: 'security:force-logout', label: 'Force logout', group: 'Security', description: 'Force-logout any user session.' },
    ];

    const permissionIdBySlug = new Map<string, string>();
    for (const seed of permissionSeeds) {
      const id = uuidv4();
      permissionIdBySlug.set(seed.slug, id);
      await tx.insert(schema.permissions).values({
        id,
        slug: seed.slug,
        label: seed.label,
        description: seed.description,
        group: seed.group,
        createdAt: now,
      });
    }

    // --- Role-Permission Mapping ------------------------
    const adminPerms = permissionSeeds.map((p) => p.slug);
    const editorPerms = ['users:read', 'roles:read', 'data:read', 'data:write', 'data:export', 'audit:read'];
    const viewerPerms = ['users:read', 'roles:read', 'data:read', 'audit:read'];

    async function attachPerms(roleId: string, slugs: string[]): Promise<void> {
      for (const slug of slugs) {
        const permissionId = permissionIdBySlug.get(slug);
        if (!permissionId) continue;
        await tx.insert(schema.rolePermissions).values({
          roleId,
          permissionId,
          createdAt: now,
        });
      }
    }
    await attachPerms(adminRoleId, adminPerms);
    await attachPerms(editorRoleId, editorPerms);
    await attachPerms(viewerRoleId, viewerPerms);

    // --- Users ------------------------------------------
    // Phase 4 B1 - backfill `roleId` from the legacy varchar at seed time.
    // Admin user ' admin role; demo user (legacy 'user' ' least-privilege
    // 'viewer' role) keeps the varchar 'user' so existing role-string
    // comparisons in auth.service / get-session still work.
    await tx.insert(schema.users)
      .values([
        {
          id: adminId,
          email: 'admin@example.com',
          emailVerified: true,
          passwordHash,
          name: 'Admin',
          role: 'admin',
          roleId: adminRoleId,
          status: 'active',
          createdAt: now,
          updatedAt: now,
        },
        {
          id: userId,
          email: 'demo@example.com',
          emailVerified: true,
          passwordHash,
          name: 'Demo User',
          role: 'user',
          roleId: viewerRoleId,
          status: 'active',
          createdAt: now,
          updatedAt: now,
        },
      ]);

    // --- API Keys (1 active, 1 revoked) -----------------
    await tx.insert(schema.apiKeys)
      .values([
        {
          id: uuidv4(),
          userId,
          name: 'Production Key',
          keyPrefix: demoApiKey.slice(0, 16),
          keyHash: createHash('sha256').update(demoApiKey).digest('hex'),
          lastUsedAt: daysAgo(1),
          revokedAt: null,
          createdAt: daysAgo(60),
        },
        {
          id: uuidv4(),
          userId,
          name: 'Old Test Key',
          keyPrefix: oldDemoApiKey.slice(0, 16),
          keyHash: createHash('sha256').update(oldDemoApiKey).digest('hex'),
          lastUsedAt: daysAgo(30),
          revokedAt: daysAgo(14),
          createdAt: daysAgo(80),
        },
      ]);

    // --- Webhook + Events + Deliveries ------------------
    const webhookId = uuidv4();
    const demoWebhookSecret = 'whsec_demo_000000000000000000000000000000000000000000000000';
    await tx.insert(schema.webhooks)
      .values({
        id: webhookId,
        userId,
        url: 'https://example.com/webhook',
        encryptedSecret: encryptWebhookSecret(demoWebhookSecret),
        active: true,
        createdAt: daysAgo(30),
        updatedAt: now,
      });

    const eventTypes = ['user.invited', 'user.status_changed', 'user.role_changed', 'data.imported', 'data.exported'];
    await tx.insert(schema.webhookEvents)
      .values(eventTypes.map((et) => ({ webhookId, eventType: et })));

    for (let i = 0; i < 5; i++) {
      await tx.insert(schema.webhookDeliveries)
        .values({
          id: uuidv4(),
          webhookId,
          eventType: eventTypes[i]!,
          payload: JSON.stringify({ event: eventTypes[i], timestamp: daysAgo(i) }),
          responseStatus: 200,
          responseBody: '{"ok":true}',
          deliveredAt: daysAgo(i),
        });
    }

    // --- Notifications (25, mix of read/unread) ---------
    const notifTypes = ['security', 'system', 'operations', 'data', 'product'];
    const notifTitles: Record<string, string[]> = {
      operations: ['User invited', 'Role changed', 'CSV import completed', 'Export ready', 'Webhook delivered'],
      security: ['New login detected', 'Password changed', 'API key created', 'Session revoked', 'Two-factor enabled'],
      system: ['Maintenance scheduled', 'New feature available', 'Terms of service updated', 'Welcome to Nexus', 'System update complete'],
      data: ['Import validated', 'Export prepared', 'Table sync completed', 'Audit export ready', 'Retention sweep complete'],
      product: ['New feature released', 'Product update available', 'Beta access granted', 'Feature deprecated', 'Usage report ready'],
    };
    for (let i = 0; i < 25; i++) {
      const type = notifTypes[i % 5]!;
      const titles = notifTitles[type]!;
      await tx.insert(schema.notifications)
        .values({
          id: uuidv4(),
          userId,
          type,
          title: titles[Math.floor(i / 5)]!,
          body: `Details for notification ${i + 1}`,
          actionUrl: i % 3 === 0 ? '/settings' : null,
          readAt: i < 15 ? daysAgo(i) : null,
          createdAt: daysAgo(i),
        });
    }

    // --- Notification Preferences (5 types) -------------
    for (const type of notifTypes) {
      await tx.insert(schema.notificationPreferences)
        .values({
          id: uuidv4(),
          userId,
          notificationType: type,
          emailEnabled: type !== 'system',
          inAppEnabled: true,
          createdAt: now,
          updatedAt: now,
        });
    }

    // --- System Settings (Phase 4 B7) -------------------
    // Application-wide key-value config. Categories are free-text but the
    // UI groups by them, so keep them stable. Secret-marked keys mask in
    // API responses; the developer can flip `isSecret` in their own seed if
    // they decide a key should be visible.
    type SettingSeed = {
      key: string;
      value: unknown;
      category: 'general' | 'security' | 'email' | 'integrations';
      label: string;
      description: string;
      type: 'string' | 'number' | 'boolean' | 'json' | 'select';
      metadata?: Record<string, unknown>;
      isSecret?: boolean;
    };
    const settingSeeds: SettingSeed[] = [
      // General
      {
        key: 'general.platform_name',
        value: 'Nexus Admin',
        category: 'general',
        label: 'Platform name',
        description: 'Brand name shown in emails and the topbar.',
        type: 'string',
        metadata: { maxLength: 64 },
      },
      {
        key: 'general.support_email',
        value: 'support@example.com',
        category: 'general',
        label: 'Support email',
        description: 'Where support requests are routed.',
        type: 'string',
        metadata: { maxLength: 254 },
      },
      {
        key: 'general.maintenance_mode',
        value: false,
        category: 'general',
        label: 'Maintenance mode',
        description: 'When on, non-admin users see a maintenance banner.',
        type: 'boolean',
      },
      // Security
      {
        key: 'security.session_max_idle_minutes',
        value: 30,
        category: 'security',
        label: 'Session idle timeout (minutes)',
        description: 'Sessions idle longer than this are revoked.',
        type: 'number',
        metadata: { min: 5, max: 1440 },
      },
      {
        key: 'security.password_min_length',
        value: 12,
        category: 'security',
        label: 'Password minimum length',
        description: 'Minimum character count for new passwords.',
        type: 'number',
        metadata: { min: 8, max: 128 },
      },
      {
        key: 'security.require_strong_password',
        value: true,
        category: 'security',
        label: 'Require strong passwords',
        description: 'Enforce uppercase / lowercase / digit / symbol on new passwords.',
        type: 'boolean',
      },
      {
        key: 'security.failed_login_lockout_threshold',
        value: 5,
        category: 'security',
        label: 'Failed login lockout threshold',
        description: 'Consecutive failed logins before the account is temporarily locked.',
        type: 'number',
        metadata: { min: 3, max: 20 },
      },
      // Email
      {
        key: 'email.from_address',
        value: 'no-reply@example.com',
        category: 'email',
        label: 'From address',
        description: 'Sender address used by transactional emails.',
        type: 'string',
        metadata: { maxLength: 254 },
      },
      {
        key: 'email.signature_html',
        value: { html: '<p>- The Nexus Admin team</p>' },
        category: 'email',
        label: 'Email signature',
        description: 'HTML signature appended to outbound transactional emails.',
        type: 'json',
      },
      {
        key: 'email.send_welcome_email_on_invite',
        value: true,
        category: 'email',
        label: 'Send welcome email on invite',
        description: 'When on, invited users receive a welcome email.',
        type: 'boolean',
      },
      // Integrations
      {
        key: 'integrations.webhook_signing_secret',
        value: 'whsec_demo_replace_in_prod',
        category: 'integrations',
        label: 'Webhook signing secret',
        description: 'HMAC secret used to sign outbound webhook payloads.',
        type: 'string',
        metadata: { maxLength: 128 },
        isSecret: true,
      },
      {
        key: 'integrations.api_rate_limit_per_minute',
        value: 60,
        category: 'integrations',
        label: 'API rate limit (per minute)',
        description: 'Per-token request budget on /api/v1/* endpoints.',
        type: 'number',
        metadata: { min: 10, max: 10000 },
      },
    ];
    for (const s of settingSeeds) {
      await tx.insert(schema.systemSettings).values({
        key: s.key,
        value: s.value as never,
        category: s.category,
        label: s.label,
        description: s.description,
        type: s.type,
        metadata: s.metadata ?? {},
        isSecret: s.isSecret ?? false,
        updatedAt: now,
        updatedBy: adminId,
      });
    }

    // --- Audit Log (60 entries) -------------------------
    const auditActions = [
      'user.login', 'user.logout', 'user.invited', 'user.profile.update', 'user.email.change',
      'user.password.change', 'api_key.created', 'api_key.revoked',
      'webhook.created', 'webhook.updated', 'data.imported',
      'notification.preferences_updated', 'user.role_changed',
    ];
    for (let i = 0; i < 60; i++) {
      await tx.insert(schema.auditLog)
        .values({
          id: uuidv4(),
          userId: i % 3 === 0 ? adminId : userId,
          action: auditActions[i % auditActions.length]!,
          entityType: 'user',
          entityId: i % 3 === 0 ? adminId : userId,
          details: null,
          ipAddress: '127.0.0.1',
          userAgent: 'Mozilla/5.0',
          createdAt: daysAgo(i),
        });
    }

    // --- Analytics Events (600, growth trend) -----------
    const pages = ['/dashboard', '/users', '/roles', '/data/import', '/data/export', '/settings', '/webhooks', '/analytics', '/notifications', '/audit-log'];
    const sources = ['direct', 'google', 'twitter', 'github', 'referral'];
    for (let i = 0; i < 600; i++) {
      // Weight towards recent dates for growth trend
      const maxDays = 90;
      const dayOffset = Math.floor(Math.pow(Math.random(), 1.5) * maxDays);
      // Cycle: session_start, page_view(s), session_end
      const posInSession = i % 3;
      const eventType = posInSession === 0 ? 'session_start' : posInSession === 2 ? 'session_end' : 'page_view';
      await tx.insert(schema.analyticsEvents)
        .values({
          id: uuidv4(),
          userId: i % 4 === 0 ? null : userId,
          eventType,
          pagePath: pages[i % pages.length]!,
          referrer: i % 5 === 0 ? 'https://google.com' : null,
          source: sources[i % sources.length]!,
          sessionId: `sess_${Math.floor(i / 3)}`,
          durationMs: eventType === 'session_end' ? Math.floor(Math.random() * 300000) + 5000 : Math.floor(Math.random() * 30000) + 1000,
          createdAt: daysAgo(dayOffset),
        });
    }
  });

  if (!process.env.SEED_PASSWORD) {
    logger.warn('Using default demo credentials. Set SEED_PASSWORD env var before deploying.');
  }
  logger.info('Seed data inserted: admin@example.com / demo@example.com (with full demo data)');
}

// CLI entrypoint: pnpm db:seed
const entrypoint = process.argv[1] ? basename(process.argv[1]).replace(/\.[cm]?[tj]sx?$/, '') : '';
const isMain = entrypoint === 'seed';
if (isMain) {
  void import('./index')
    .then(async ({ db, closeDatabase }) => {
      try {
        await seedDatabase(db);
      } finally {
        await closeDatabase();
      }
    })
    .catch((error: unknown) => {
      logger.error({ error }, 'Seed failed');
      process.exitCode = 1;
    });
}
