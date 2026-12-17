/**
 * Contextual breadcrumb navigation — Phase 4 B8.
 *
 * Renders `Home > Section > Page` as a horizontal trail above page content.
 * The Home root is always the first crumb (linked to /dashboard); callers
 * supply only the trailing items. The last item is non-clickable regardless
 * of whether it has an href, since it's the page the user is currently on.
 *
 * Mobile collapse: when there are more than 3 trailing items the middle
 * portion collapses to an ellipsis (`Home > … > Current`). The full trail
 * remains in the DOM (visually hidden via `sm:` breakpoints) so screen
 * readers and copy-paste still get the complete hierarchy.
 *
 * Why hardcoded over auto-derive in pages? Each admin page already names
 * itself in <h1>; the breadcrumb is a small, deliberate label, not
 * Next.js's pathname segments verbatim. Developers wanting auto-derive can
 * swap to the helper exported from `@/lib/breadcrumbs/auto`.
 */
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  /** Visible label. Required. */
  label: string;
  /** Destination path. Omit on the last (current) item to render as text. */
  href?: string;
}

interface BreadcrumbsProps {
  items: ReadonlyArray<BreadcrumbItem>;
  /** Override the home root. Defaults to `/dashboard`. */
  homeHref?: string;
  /** Override the home label. Defaults to "Home" (with house icon). */
  homeLabel?: string;
}

const SEPARATOR_CLASS = 'mx-1.5 h-3 w-3 shrink-0 text-muted-foreground/50';

export function Breadcrumbs({
  items,
  homeHref = '/dashboard',
  homeLabel = 'Home',
}: BreadcrumbsProps): React.ReactElement | null {
  if (items.length === 0) return null;

  // The last item is current — never linked.
  const last = items[items.length - 1];
  const middle = items.slice(0, -1);

  return (
    <nav
      aria-label="Breadcrumb"
      className="text-xs text-muted-foreground"
    >
      {/* Desktop: full trail */}
      <ol className="hidden items-center sm:flex">
        <li className="flex items-center">
          <Link
            href={homeHref}
            className="flex items-center gap-1 transition-colors hover:text-foreground"
          >
            <Home className="h-3 w-3" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">{homeLabel}</span>
          </Link>
        </li>
        {middle.map((item, idx) => (
          <li key={`mid-${idx}-${item.label}`} className="flex items-center">
            <ChevronRight className={SEPARATOR_CLASS} aria-hidden="true" />
            {item.href ? (
              <Link
                href={item.href}
                className="transition-colors hover:text-foreground"
              >
                {item.label}
              </Link>
            ) : (
              <span>{item.label}</span>
            )}
          </li>
        ))}
        {last && (
          <li
            key="current"
            className="flex items-center"
            aria-current="page"
          >
            <ChevronRight className={SEPARATOR_CLASS} aria-hidden="true" />
            <span className="font-medium text-foreground">{last.label}</span>
          </li>
        )}
      </ol>

      {/* Mobile: collapsed trail. Renders Home > ... > Current when >2 items
          (i.e. anything beyond a single trailing crumb), else identical to
          desktop. */}
      <ol className="flex items-center sm:hidden">
        <li className="flex items-center">
          <Link
            href={homeHref}
            aria-label={homeLabel}
            className="flex items-center transition-colors hover:text-foreground"
          >
            <Home className="h-3 w-3" aria-hidden="true" />
          </Link>
        </li>
        {items.length > 2 ? (
          <>
            <li className="flex items-center">
              <ChevronRight className={SEPARATOR_CLASS} aria-hidden="true" />
              <span aria-hidden="true">…</span>
            </li>
            {last && (
              <li
                className="flex items-center"
                aria-current="page"
              >
                <ChevronRight className={SEPARATOR_CLASS} aria-hidden="true" />
                <span className="font-medium text-foreground">{last.label}</span>
              </li>
            )}
          </>
        ) : (
          <>
            {middle.map((item, idx) => (
              <li key={`m-mid-${idx}-${item.label}`} className="flex items-center">
                <ChevronRight className={SEPARATOR_CLASS} aria-hidden="true" />
                {item.href ? (
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span>{item.label}</span>
                )}
              </li>
            ))}
            {last && (
              <li
                key="m-current"
                className="flex items-center"
                aria-current="page"
              >
                <ChevronRight className={SEPARATOR_CLASS} aria-hidden="true" />
                <span className="font-medium text-foreground">{last.label}</span>
              </li>
            )}
          </>
        )}
      </ol>
    </nav>
  );
}
