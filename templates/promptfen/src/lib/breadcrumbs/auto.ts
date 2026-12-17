/**
 * Auto-derive breadcrumb items from a Next.js pathname — Phase 4 B8.
 *
 * Developers building deeper routes (e.g. `/users/cohort/abc/imports`) can drop
 * `<Breadcrumbs items={deriveBreadcrumbs(pathname)} />` into a layout or
 * server component instead of curating the trail by hand.
 *
 * Rules:
 *  - Splits the pathname on `/`, drops empties.
 *  - Skips Next.js route-group segments wrapped in parens, e.g. `(dashboard)`,
 *    since these are organisational artefacts the user shouldn't see in a
 *    breadcrumb.
 *  - Each segment is title-cased and dash-replaced for display
 *    (`audit-log` → `Audit log`).
 *  - Each item except the LAST gets an `href` set to the cumulative path so
 *    far. The last item's `href` is omitted, marking it as the current page.
 *
 * Edge cases:
 *  - Empty / root path returns an empty array — `<Breadcrumbs>` renders
 *    nothing, which is what the dashboard root wants anyway.
 *  - Numeric or UUID-like segments are passed through as-is (escaping is
 *    the caller's job at render time). Developers who want "User: Alex" instead
 *    of the raw id should curate by hand or write their own derive helper.
 */

const NEXT_ROUTE_GROUP_RE = /^\(.+\)$/;

export interface AutoBreadcrumbItem {
  label: string;
  href?: string;
}

function titleCase(seg: string): string {
  // "audit-log" → "Audit log". First letter uppercased; remaining hyphens
  // become spaces. We deliberately do NOT title-case every word because the
  // result reads more naturally in sentence-case in modern UIs.
  if (seg.length === 0) return seg;
  const cleaned = seg.replace(/-/g, ' ');
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function deriveBreadcrumbs(pathname: string): AutoBreadcrumbItem[] {
  if (!pathname || pathname === '/') return [];

  const segments = pathname
    .split('/')
    .filter((s): s is string => s.length > 0)
    .filter((s) => !NEXT_ROUTE_GROUP_RE.test(s));

  if (segments.length === 0) return [];

  const items: AutoBreadcrumbItem[] = [];
  let cumulative = '';
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i]!;
    cumulative += `/${seg}`;
    const isLast = i === segments.length - 1;
    items.push({
      label: titleCase(seg),
      ...(isLast ? {} : { href: cumulative }),
    });
  }
  return items;
}
