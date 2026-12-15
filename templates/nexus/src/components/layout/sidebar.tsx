/**
 * Admin sidebar: sticky and collapsible on desktop, slide-in on mobile.
 *
 * Behaviour:
 * - Sticky at desktop, slide-in overlay on mobile.
 * - Collapse-to-icon-rail toggle (button), persisted in localStorage under
 *   key `nexus-sidebar-collapsed`.
 * - Sectioned IA (Overview · Operations · Platform) — Security is
 *   top-level, never buried in settings.
 */
'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { SITE_CONFIG } from '@/lib/site-config';
import {
  LayoutDashboard,
  Users,
  Shield,
  Database,
  Lock,
  Settings,
  ScrollText,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const COLLAPSE_STORAGE_KEY = 'nexus-sidebar-collapsed';

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  adminOnly?: boolean;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

// Admin navigation.
const NAV_SECTIONS: NavSection[] = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Operations',
    items: [
      { label: 'Users', href: '/users', icon: Users },
      { label: 'Roles', href: '/roles', icon: Shield },
      { label: 'Data', href: '/data', icon: Database },
    ],
  },
  {
    label: 'Platform',
    items: [
      // Security is top-level — never buried in settings.
      { label: 'Security', href: '/security', icon: Lock },
      { label: 'System', href: '/system', icon: Settings },
      { label: 'Audit Log', href: '/audit-log', icon: ScrollText },
    ],
  },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
  userRole?: string;
}

function readStoredCollapsed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(COLLAPSE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeStoredCollapsed(value: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COLLAPSE_STORAGE_KEY, value ? '1' : '0');
  } catch {
    // localStorage unavailable (private mode, quota) — silently no-op; the
    // collapse state still works for the current session via React state.
  }
}

export function Sidebar({ mobileOpen = false, onMobileClose, userRole }: SidebarProps) {
  const pathname = usePathname();
  const onMobileCloseRef = useRef(onMobileClose);
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    onMobileCloseRef.current = onMobileClose;
  }, [onMobileClose]);

  // Read persisted collapse state on mount. SSR renders the expanded state to
  // avoid hydration mismatch; we sync the localStorage value once on the
  // client after mount. setState-in-effect is required here because
  // localStorage is unavailable during SSR.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- One-shot client-only sync of persisted ui preference; localStorage is unavailable during SSR.
    setCollapsed(readStoredCollapsed());
    setHydrated(true);
  }, []);

  // Close mobile sidebar on route change.
  useEffect(() => {
    onMobileCloseRef.current?.();
  }, [pathname]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      writeStoredCollapsed(next);
      return next;
    });
  };

  // Effective collapsed state — only collapse on desktop. Mobile overlay
  // always renders the full-width sidebar regardless of the stored flag.
  const isDesktopCollapsed = hydrated && collapsed;

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar — sticky + collapsible (Admin Dashboard admin override). */}
      <aside
        className={cn(
          'flex flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border',
          'transition-[width] duration-200 ease-out',
          // Desktop: always visible, width depends on collapse state.
          'hidden md:flex',
          isDesktopCollapsed ? 'md:w-16' : 'md:w-60',
          // Mobile overlay — full width, never collapsed.
          mobileOpen && 'fixed inset-y-0 left-0 z-50 flex w-60 shadow-xl md:relative md:shadow-none',
        )}
        aria-label="Primary navigation"
        data-collapsed={isDesktopCollapsed ? 'true' : 'false'}
      >
        {/* Logo / Brand */}
        <div className="flex items-center h-14 px-4 border-b border-sidebar-border">
          {!isDesktopCollapsed && (
            <span className="font-display text-sm tracking-tight text-sidebar-foreground">
              {SITE_CONFIG.brandName}
            </span>
          )}
          {/* Mobile close button */}
          <button
            onClick={onMobileClose}
            className="ml-auto p-1.5 rounded-md cursor-pointer hover:bg-sidebar-accent text-sidebar-foreground transition-colors md:hidden"
            aria-label="Close navigation"
            type="button"
          >
            &times;
          </button>
        </div>

        {/* Navigation — grouped sections. */}
        <nav className="flex-1 overflow-y-auto py-2 px-2">
          {NAV_SECTIONS.map((section) => {
            const visibleItems = section.items.filter((item) => {
              if (item.adminOnly && userRole !== 'admin') return false;
              return true;
            });
            if (visibleItems.length === 0) return null;

            return (
              <div key={section.label} className="mb-3 last:mb-0">
                {!isDesktopCollapsed && (
                  <p className="px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/70">
                    {section.label}
                  </p>
                )}
                <ul className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`));
                    const Icon = item.icon;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-label={item.label}
                          title={isDesktopCollapsed ? item.label : undefined}
                          className={cn(
                            'flex items-center gap-3 rounded-lg text-sm transition-colors relative',
                            isDesktopCollapsed ? 'justify-center px-2 py-2' : 'px-3 py-2',
                            isActive
                              ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                              : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground',
                          )}
                        >
                          {isActive && (
                            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-sidebar-primary rounded-r" />
                          )}
                          <Icon className="size-4 shrink-0" />
                          {!isDesktopCollapsed && <span>{item.label}</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* Collapse toggle — desktop only. */}
        <div className="border-t border-sidebar-border p-2 hidden md:block">
          <button
            onClick={toggleCollapsed}
            className={cn(
              'flex items-center gap-3 w-full rounded-lg text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-colors',
              isDesktopCollapsed ? 'justify-center px-2 py-2' : 'px-3 py-2',
            )}
            aria-label={isDesktopCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-pressed={isDesktopCollapsed}
            title={isDesktopCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            type="button"
          >
            {isDesktopCollapsed ? (
              <PanelLeftOpen className="size-4 shrink-0" />
            ) : (
              <PanelLeftClose className="size-4 shrink-0" />
            )}
            {!isDesktopCollapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
