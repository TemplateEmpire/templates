/**
 * Cross-entity admin search — Phase 4 B7.
 *
 * Powers the Cmd+K command palette. Runs four searches in parallel:
 * users, audit events, settings, static admin routes. Each group is
 * capped at 5 results; total response is at most ~25 items.
 *
 * Permission filtering is per-group: a user without `audit:read` simply
 * gets no audit results back; users without `settings:read` get no
 * settings results. The route handler still requires a session — anyone
 * authenticated may call it; what they see depends on their role.
 *
 * NOT a full-text search engine — uses ILIKE on small TL-grade volumes.
 * If a developer needs scale, swap this for Postgres tsvector or a SaaS index.
 */
import { ilike, or, desc, eq, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { users, auditLog, systemSettings } from '@/lib/db/schema';
import { userHasPermission } from '@/services/rbac.service';
import { matchAdminRoutes } from '@/lib/cmdk/routes';

export type SearchItemType = 'user' | 'audit' | 'setting' | 'route';

export interface SearchItem {
  id: string;
  type: SearchItemType;
  title: string;
  subtitle?: string;
  href: string;
}

export interface SearchGroup {
  name: string;
  items: SearchItem[];
}

export interface SearchResult {
  groups: SearchGroup[];
}

const PER_GROUP_LIMIT = 5;

function escapeLike(input: string): string {
  // Postgres ILIKE meta-characters: % and _. Backslash escapes by default
  // since we use the standard pattern (no ESCAPE clause). If a user types
  // a literal % or _, treat it as text.
  return input.replace(/\\/g, '\\\\').replace(/[%_]/g, (c) => `\\${c}`);
}

async function searchUsers(query: string): Promise<SearchItem[]> {
  const q = `%${escapeLike(query)}%`;
  const rows = await db
    .select({ id: users.id, name: users.name, email: users.email })
    .from(users)
    .where(or(ilike(users.name, q), ilike(users.email, q)))
    .limit(PER_GROUP_LIMIT);
  return rows.map((r) => ({
    id: r.id,
    type: 'user' as const,
    title: r.name,
    subtitle: r.email,
    href: `/users?search=${encodeURIComponent(r.email)}`,
  }));
}

async function searchAudit(query: string): Promise<SearchItem[]> {
  const q = `%${escapeLike(query)}%`;
  const rows = await db
    .select({
      id: auditLog.id,
      action: auditLog.action,
      createdAt: auditLog.createdAt,
      actorName: users.name,
      actorEmail: users.email,
    })
    .from(auditLog)
    .leftJoin(users, eq(users.id, auditLog.userId))
    .where(or(ilike(auditLog.action, q), ilike(users.name, q)))
    .orderBy(desc(auditLog.createdAt))
    .limit(PER_GROUP_LIMIT);
  return rows.map((r) => ({
    id: r.id,
    type: 'audit' as const,
    title: r.action,
    subtitle: r.actorName ?? r.actorEmail ?? 'system',
    href: `/audit-log?actions=${encodeURIComponent(r.action)}`,
  }));
}

async function searchSettings(query: string): Promise<SearchItem[]> {
  const q = `%${escapeLike(query)}%`;
  const rows = await db
    .select({
      key: systemSettings.key,
      label: systemSettings.label,
      category: systemSettings.category,
    })
    .from(systemSettings)
    .where(or(ilike(systemSettings.key, q), ilike(systemSettings.label, q)))
    .orderBy(sql`${systemSettings.category}, ${systemSettings.key}`)
    .limit(PER_GROUP_LIMIT);
  return rows.map((r) => ({
    id: r.key,
    type: 'setting' as const,
    title: r.label,
    subtitle: `${r.category} · ${r.key}`,
    href: `/system?focus=${encodeURIComponent(r.key)}`,
  }));
}

function searchRoutes(query: string): SearchItem[] {
  return matchAdminRoutes(query, PER_GROUP_LIMIT).map((r) => ({
    id: r.href,
    type: 'route' as const,
    title: r.label,
    subtitle: r.description ?? r.href,
    href: r.href,
  }));
}

export interface SearchEverythingOptions {
  query: string;
  actorUserId: string;
}

export async function searchEverything(
  opts: SearchEverythingOptions,
): Promise<SearchResult> {
  const { query, actorUserId } = opts;
  const trimmed = query.trim();

  // Permission gates per group. Routes group is always shown (it's only
  // labels/hrefs the user already navigates by hand).
  const [canReadUsers, canReadAudit, canReadSettings] = await Promise.all([
    userHasPermission(actorUserId, 'users:read'),
    userHasPermission(actorUserId, 'audit:read'),
    userHasPermission(actorUserId, 'settings:read'),
  ]);

  const tasks: Array<Promise<SearchGroup | null>> = [
    canReadUsers && trimmed.length > 0
      ? searchUsers(trimmed).then((items) => ({ name: 'Users', items }))
      : Promise.resolve(null),
    canReadAudit && trimmed.length > 0
      ? searchAudit(trimmed).then((items) => ({ name: 'Audit events', items }))
      : Promise.resolve(null),
    canReadSettings && trimmed.length > 0
      ? searchSettings(trimmed).then((items) => ({ name: 'Settings', items }))
      : Promise.resolve(null),
    Promise.resolve({ name: 'Routes', items: searchRoutes(trimmed) }),
  ];

  const settled = await Promise.all(tasks);
  const groups = settled.filter(
    (g): g is SearchGroup => g !== null && g.items.length > 0,
  );
  return { groups };
}
