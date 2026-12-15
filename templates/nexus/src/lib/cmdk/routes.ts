/**
 * Static route registry for the Cmd+K palette — Phase 4 B7.
 *
 * Listed routes are admin destinations the palette can jump to. Each entry
 * carries free-text `keywords` so an admin who types "permissions" still
 * lands on /roles. Order is the rendering order when the user types nothing.
 */
export interface AdminRoute {
  label: string;
  href: string;
  description?: string;
  keywords?: string[];
}

export const ADMIN_ROUTES: AdminRoute[] = [
  { label: 'Dashboard', href: '/dashboard', keywords: ['home', 'metrics'] },
  { label: 'Users', href: '/users', keywords: ['user', 'people', 'team'] },
  { label: 'Roles', href: '/roles', keywords: ['rbac', 'permissions'] },
  { label: 'Audit Log', href: '/audit-log', keywords: ['activity', 'history', 'compliance'] },
  { label: 'System Settings', href: '/system', keywords: ['settings', 'config', 'configuration'] },
  { label: 'Security', href: '/security', keywords: ['sessions', 'lockout', 'password'] },
  { label: 'Import users', href: '/users/import', keywords: ['csv', 'import'] },
  { label: 'Notifications', href: '/notifications', keywords: ['inbox', 'alerts'] },
  { label: 'Analytics', href: '/analytics', keywords: ['traffic', 'funnel'] },
];

/**
 * Cheap substring match — case-insensitive, matches against label, href,
 * and any keyword. Returns the matching subset; caller is responsible for
 * the per-group cap. Stable (preserves source order) which gives the user
 * a predictable list when they type nothing.
 */
export function matchAdminRoutes(query: string, limit = 5): AdminRoute[] {
  const q = query.trim().toLowerCase();
  if (!q) return ADMIN_ROUTES.slice(0, limit);
  const matches = ADMIN_ROUTES.filter((r) => {
    if (r.label.toLowerCase().includes(q)) return true;
    if (r.href.toLowerCase().includes(q)) return true;
    if (r.keywords?.some((kw) => kw.toLowerCase().includes(q))) return true;
    return false;
  });
  return matches.slice(0, limit);
}
