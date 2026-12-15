/* DEMO_CONTENT */
/**
 * Admin Dashboard demo-mode extended seed — Phase 4 B8.
 *
 * Runs AFTER the canonical `seedDatabase()` so the base admin/demo users +
 * roles + permissions + system settings already exist. Adds:
 *
 *  - 18 demo end-users (mix of roles, statuses, createdAt spread over 90 days)
 *  - 30 days of audit-log entries with varied actions and entity types
 *  - 10 sample notifications for the demo admin user
 *  - A handful of system-settings overrides demonstrating the editor UI
 *
 * Idempotency contract: running twice is a no-op. The function checks for a
 * sentinel demo email (`alex.kim@example.demo`) and short-circuits if found,
 * mirroring the pattern in `seed.ts`. Developers can wipe demo data with
 * `pnpm db:cleanup` or by deleting the sentinel rows.
 *
 * Why a separate file rather than a flag in `seed.ts`?
 *  - Keeps the canonical seed terse and predictable (it's referenced from CI
 *    and integration tests, which want a small, deterministic dataset).
 *  - The demo-mode dataset is large (~80 INSERTs) and grows with each
 *    template. Confining it to its own module keeps `seed.ts` reviewable.
 */
import { basename } from 'node:path';
import { loadEnvConfig } from '@next/env';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import * as schema from './schema';
import type { AppDatabase } from './index';
import { logger } from '@/lib/logger';
import { seedDatabase } from './seed';

loadEnvConfig(process.cwd());

const DEMO_PASSWORD = process.env.SEED_PASSWORD || 'Password123!!';
const SENTINEL_EMAIL = 'alex.kim@example.demo';

function daysAgo(n: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString();
}

interface DemoUserSeed {
  email: string;
  name: string;
  roleSlug: 'admin' | 'editor' | 'viewer';
  status: 'active' | 'pending' | 'suspended';
  createdDaysAgo: number;
}

const DEMO_USERS: readonly DemoUserSeed[] = [
  // SENTINEL must be first — the idempotency check looks it up by email.
  { email: SENTINEL_EMAIL, name: 'Alex Kim', roleSlug: 'editor', status: 'active', createdDaysAgo: 88 },
  { email: 'sam.patel@example.demo', name: 'Sam Patel', roleSlug: 'editor', status: 'active', createdDaysAgo: 82 },
  { email: 'jordan.lee@example.demo', name: 'Jordan Lee', roleSlug: 'viewer', status: 'active', createdDaysAgo: 76 },
  { email: 'taylor.morgan@example.demo', name: 'Taylor Morgan', roleSlug: 'admin', status: 'active', createdDaysAgo: 70 },
  { email: 'casey.nguyen@example.demo', name: 'Casey Nguyen', roleSlug: 'viewer', status: 'active', createdDaysAgo: 65 },
  { email: 'riley.chen@example.demo', name: 'Riley Chen', roleSlug: 'editor', status: 'active', createdDaysAgo: 60 },
  { email: 'morgan.silva@example.demo', name: 'Morgan Silva', roleSlug: 'viewer', status: 'pending', createdDaysAgo: 55 },
  { email: 'avery.singh@example.demo', name: 'Avery Singh', roleSlug: 'editor', status: 'active', createdDaysAgo: 50 },
  { email: 'quinn.foster@example.demo', name: 'Quinn Foster', roleSlug: 'viewer', status: 'active', createdDaysAgo: 45 },
  { email: 'reese.alvarez@example.demo', name: 'Reese Alvarez', roleSlug: 'editor', status: 'active', createdDaysAgo: 40 },
  { email: 'parker.davis@example.demo', name: 'Parker Davis', roleSlug: 'viewer', status: 'suspended', createdDaysAgo: 35 },
  { email: 'rowan.kim@example.demo', name: 'Rowan Kim', roleSlug: 'viewer', status: 'active', createdDaysAgo: 30 },
  { email: 'sage.williams@example.demo', name: 'Sage Williams', roleSlug: 'editor', status: 'active', createdDaysAgo: 25 },
  { email: 'finley.harris@example.demo', name: 'Finley Harris', roleSlug: 'viewer', status: 'pending', createdDaysAgo: 20 },
  { email: 'emerson.gonzales@example.demo', name: 'Emerson Gonzales', roleSlug: 'admin', status: 'active', createdDaysAgo: 15 },
  { email: 'blair.thompson@example.demo', name: 'Blair Thompson', roleSlug: 'viewer', status: 'active', createdDaysAgo: 10 },
  { email: 'drew.martinez@example.demo', name: 'Drew Martinez', roleSlug: 'editor', status: 'active', createdDaysAgo: 5 },
  { email: 'hayden.brooks@example.demo', name: 'Hayden Brooks', roleSlug: 'viewer', status: 'active', createdDaysAgo: 2 },
];

const DEMO_AUDIT_ACTIONS = [
  'user.login',
  'user.logout',
  'user.role_changed',
  'user.status_changed',
  'data.exported',
  'data.imported',
  'setting.updated',
  'user.invited',
  'user.password.reset',
  'user.session_revoked',
] as const;

const DEMO_NOTIFICATIONS: ReadonlyArray<{
  type: 'security' | 'system' | 'product' | 'operations';
  title: string;
  body: string;
  daysAgo: number;
  actionUrl: string | null;
}> = [
  { type: 'system', title: 'Welcome to the demo', body: 'You are signed in as the demo admin. Tour the dashboard, then run pnpm db:cleanup to reset.', daysAgo: 0, actionUrl: '/dashboard' },
  { type: 'security', title: 'New login detected', body: 'A new session was created from 198.51.100.7.', daysAgo: 1, actionUrl: '/security' },
  { type: 'system', title: '14 users imported', body: 'Bulk import completed successfully.', daysAgo: 2, actionUrl: '/audit-log' },
  { type: 'product', title: 'New role: Editor', body: 'The Editor role gained data:export this morning.', daysAgo: 4, actionUrl: '/roles' },
  { type: 'security', title: 'Failed login attempt', body: 'Three consecutive failures from one IP, investigated.', daysAgo: 5, actionUrl: '/audit-log' },
  { type: 'system', title: 'Settings updated', body: 'general.platform_name was changed.', daysAgo: 7, actionUrl: '/system' },
  { type: 'security', title: 'Force-logout executed', body: 'A suspended user was force-logged-out at 09:14.', daysAgo: 9, actionUrl: '/audit-log' },
  { type: 'product', title: 'New audit-log filters', body: 'You can now filter by action group and date range.', daysAgo: 12, actionUrl: '/audit-log' },
  { type: 'system', title: 'Storage threshold', body: 'You are using 42% of allotted storage.', daysAgo: 18, actionUrl: '/dashboard' },
  { type: 'operations', title: 'TP02 planning note', body: 'Multi-tenancy and audit-log diff replay land in TP02.', daysAgo: 25, actionUrl: null },
];

/**
 * Run the demo extension. Calls the canonical seed first (no-op if it has
 * already run), then inserts the demo dataset.
 */
export async function seedDemoDatabase(db: AppDatabase): Promise<void> {
  if (process.env.NODE_ENV === 'production' && process.env.DEMO_MODE !== 'true') {
    logger.warn(
      'Refusing to seed demo data in production. Set DEMO_MODE=true to override.',
    );
    return;
  }

  // Guarantees the base rows (admin/demo users, roles, permissions) exist.
  // seedDatabase() is itself idempotent.
  await seedDatabase(db);

  // ─── Idempotency guard ───────────────────────────────
  const [existing] = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, SENTINEL_EMAIL))
    .limit(1);
  if (existing) {
    logger.info(
      'Demo seed skipped: sentinel user already exists. Run pnpm db:cleanup to reset.',
    );
    return;
  }

  const [adminRow] = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, 'admin@example.com'))
    .limit(1);
  if (!adminRow) {
    logger.error('Demo seed aborted: canonical admin row missing after seedDatabase().');
    return;
  }
  const adminId = adminRow.id;

  // Resolve role ids by slug (canonical seed already inserted them).
  const allRoles = await db.select({ id: schema.roles.id, slug: schema.roles.slug }).from(schema.roles);
  const roleIdBySlug = new Map(allRoles.map((r) => [r.slug, r.id]));

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  const now = new Date().toISOString();
  const insertedUserIds: string[] = [];

  await db.transaction(async (tx) => {
    // ─── Demo users ─────────────────────────────────────
    for (const seed of DEMO_USERS) {
      const roleId = roleIdBySlug.get(seed.roleSlug);
      if (!roleId) continue;
      const id = uuidv4();
      const created = daysAgo(seed.createdDaysAgo);
      await tx.insert(schema.users).values({
        id,
        email: seed.email,
        emailVerified: seed.status !== 'pending',
        passwordHash: seed.status === 'pending' ? null : passwordHash,
        name: seed.name,
        // Legacy varchar role: 'admin' stays admin, everything else maps to 'user'.
        role: seed.roleSlug === 'admin' ? 'admin' : 'user',
        roleId,
        status: seed.status,
        createdAt: created,
        updatedAt: created,
      });
      insertedUserIds.push(id);
    }

    // ─── Audit log: 30 entries spread across last 30 days, mixed actions ──
    const auditUserIds = [adminId, ...insertedUserIds];
    for (let i = 0; i < 30; i++) {
      const action = DEMO_AUDIT_ACTIONS[i % DEMO_AUDIT_ACTIONS.length]!;
      const userId = auditUserIds[i % auditUserIds.length]!;
      await tx.insert(schema.auditLog).values({
        id: uuidv4(),
        userId,
        action,
        entityType: action.startsWith('user.') ? 'user' : action.startsWith('data.') ? 'data' : 'setting',
        entityId: userId,
        details: action === 'user.role_changed'
          ? JSON.stringify({ from: 'viewer', to: 'editor', actor: adminId })
          : action === 'setting.updated'
          ? JSON.stringify({ key: 'general.platform_name', from: 'Nexus Admin', to: 'Acme Admin Demo', actor: adminId })
          : null,
        ipAddress: '198.51.100.7',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14.0) Chrome/130.0',
        createdAt: daysAgo(i),
      });
    }

    // ─── Notifications for the demo admin ───────────────
    for (const n of DEMO_NOTIFICATIONS) {
      await tx.insert(schema.notifications).values({
        id: uuidv4(),
        userId: adminId,
        type: n.type,
        title: n.title,
        body: n.body,
        actionUrl: n.actionUrl,
        readAt: n.daysAgo > 5 ? daysAgo(n.daysAgo - 1) : null,
        createdAt: daysAgo(n.daysAgo),
      });
    }

    // ─── System-settings overrides showcasing the editor UI ──
    // The canonical seed inserted these rows already; we update a couple to
    // give the /system editor visible non-default state out of the box.
    await tx
      .update(schema.systemSettings)
      .set({
        value: 'Acme Admin Demo' as never,
        updatedAt: now,
        updatedBy: adminId,
      })
      .where(eq(schema.systemSettings.key, 'general.platform_name'));

    await tx
      .update(schema.systemSettings)
      .set({
        value: 45 as never,
        updatedAt: now,
        updatedBy: adminId,
      })
      .where(eq(schema.systemSettings.key, 'security.session_max_idle_minutes'));
  });

  logger.info(
    `Demo seed complete: ${insertedUserIds.length} demo users, 30 audit entries, ${DEMO_NOTIFICATIONS.length} notifications.`,
  );
  logger.info(
    'Sign in as admin@example.com / Password123!! (set SEED_PASSWORD to override).',
  );
}

// CLI entrypoint: pnpm db:seed:demo
const entrypoint = process.argv[1] ? basename(process.argv[1]).replace(/\.[cm]?[tj]sx?$/, '') : '';
const isMain = entrypoint === 'seed-demo';
if (isMain) {
  void import('./index')
    .then(async ({ db, closeDatabase }) => {
      try {
        await seedDemoDatabase(db);
      } finally {
        await closeDatabase();
      }
    })
    .catch((error: unknown) => {
      logger.error({ error }, 'Demo seed failed');
      process.exitCode = 1;
    });
}
