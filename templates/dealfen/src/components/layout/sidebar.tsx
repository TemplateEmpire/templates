'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { SITE_CONFIG } from '@/lib/site-config';
import {
  BarChart3,
  Building2,
  CalendarClock,
  CreditCard,
  KanbanSquare,
  ScrollText,
  Settings,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  adminOnly?: boolean;
  /** Hide the item entirely when this surface flag is `false`. */
  requiresCommerce?: boolean;
  requiresSubscriptionCommerce?: boolean;
}

const SHELL_CONTEXT = {
  workspaceLabel: 'revenue ops',
  navLabel: 'Revenue workspace',
};

const NAV_ITEMS: NavItem[] = [
  { label: 'Pipeline', href: '/dashboard', icon: KanbanSquare },
  { label: 'Contacts', href: '/contacts', icon: Users },
  { label: 'Companies', href: '/companies', icon: Building2 },
  { label: 'Activity', href: '/activity', icon: CalendarClock },
  { label: 'Reports', href: '/reports', icon: BarChart3 },
  { label: 'Billing', href: '/billing', icon: CreditCard, requiresSubscriptionCommerce: true },
  { label: 'Audit Log', href: '/audit-log', icon: ScrollText },
  { label: 'Settings', href: '/settings', icon: Settings },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
  userRole?: string;
}

export function Sidebar({ mobileOpen = false, onMobileClose, userRole }: SidebarProps) {
  const pathname = usePathname();
  const onMobileCloseRef = useRef(onMobileClose);
  useEffect(() => {
    onMobileCloseRef.current = onMobileClose;
  }, [onMobileClose]);

  // Close mobile sidebar on route change
  useEffect(() => {
    onMobileCloseRef.current?.();
  }, [pathname]);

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

      {/* Sidebar: fixed on desktop, slide-in overlay on mobile */}
      <aside
        className={cn(
          'flex flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border',
          // Desktop: always visible at fixed width
          'hidden md:flex md:w-60',
          // Mobile overlay
          mobileOpen && 'fixed inset-y-0 left-0 z-50 flex w-60 shadow-xl md:relative md:shadow-none',
        )}
      >
        {/* Logo / Brand */}
        <div className="flex h-16 items-center px-4 border-b border-sidebar-border">
          <div className="min-w-0">
            <span className="block truncate font-display text-sm tracking-tight text-sidebar-foreground">
              {SITE_CONFIG.brandName}
            </span>
            <span className="mt-0.5 block truncate text-[10px] font-medium uppercase tracking-[0.18em] text-sidebar-foreground/50">
              {SITE_CONFIG.productName} / {SHELL_CONTEXT.workspaceLabel}
            </span>
          </div>
          {/* Mobile close button */}
          <button
            onClick={onMobileClose}
            className="ml-auto p-1.5 rounded-md cursor-pointer hover:bg-sidebar-accent text-sidebar-foreground transition-colors md:hidden"
            aria-label="Close navigation"
          >
            &times;
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-2 px-2">
          <div className="px-3 pb-2 pt-3 text-[10px] font-medium uppercase tracking-[0.18em] text-sidebar-foreground/70">
            {SHELL_CONTEXT.navLabel}
          </div>
          {NAV_ITEMS.filter((item) => {
            if (item.adminOnly && userRole !== 'admin') return false;
            if (item.requiresCommerce && !SITE_CONFIG.commerce.enabled) return false;
            if (
              item.requiresSubscriptionCommerce &&
              (!SITE_CONFIG.commerce.enabled ||
                (SITE_CONFIG.commerce.mode !== 'subscription' && SITE_CONFIG.commerce.mode !== 'both'))
            ) {
              return false;
            }
            return true;
          }).map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors relative',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground',
                )}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-sidebar-primary rounded-r" />
                )}
                <Icon className="size-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
