'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { SITE_CONFIG } from '@/lib/site-config';
import {
  Home,
  Compass,
  User,
  Bell,
  Bookmark,
  ShieldAlert,
  BarChart3,
  Settings,
  ScrollText,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  adminOnly?: boolean;
  group?: 'community' | 'account';
}

// Community-first order per §14.7 Social. Home (feed) / Profile / Notifications
// lead — billing and settings are infrastructure and move below.
const SHELL_CONTEXT = {
  workspaceLabel: 'community',
  navLabel: 'Community',
};

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/dashboard', icon: Home, group: 'community' },
  { label: 'Explore', href: '/explore', icon: Compass, group: 'community' },
  { label: 'Bookmarks', href: '/bookmarks', icon: Bookmark, group: 'community' },
  { label: 'Profile', href: '/profile', icon: User, group: 'community' },
  { label: 'Notifications', href: '/notifications', icon: Bell, group: 'community' },
  { label: 'Moderation', href: '/admin/reports', icon: ShieldAlert, adminOnly: true, group: 'community' },
  { label: 'Analytics', href: '/analytics', icon: BarChart3, adminOnly: true, group: 'account' },
  { label: 'Settings', href: '/settings', icon: Settings, group: 'account' },
  { label: 'Audit Log', href: '/audit-log', icon: ScrollText, adminOnly: true, group: 'account' },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
  userRole?: string;
}

export function Sidebar({ mobileOpen = false, onMobileClose, userRole }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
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

      {/* Sidebar — always visible on md+, slide-in on mobile */}
      <aside
        className={cn(
          'flex flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border transition-all duration-200',
          // Desktop
          'hidden md:flex',
          collapsed ? 'md:w-16' : 'md:w-60',
          // Mobile overlay
          mobileOpen && 'fixed inset-y-0 left-0 z-50 flex w-60 shadow-xl md:relative md:shadow-none',
        )}
      >
        {/* Logo / Brand */}
        <div className="flex h-16 items-center px-4 border-b border-sidebar-border">
          {!collapsed && (
            <div className="min-w-0">
              <span className="block truncate font-display text-sm tracking-tight text-sidebar-foreground">
                {SITE_CONFIG.brandName}
              </span>
              <span className="mt-0.5 block truncate text-[10px] font-medium uppercase tracking-[0.18em] text-sidebar-foreground/50">
                {SITE_CONFIG.productName} / {SHELL_CONTEXT.workspaceLabel}
              </span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="ml-auto p-1.5 rounded-md cursor-pointer hover:bg-sidebar-accent text-sidebar-foreground transition-colors hidden md:block"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? '\u2192' : '\u2190'}
          </button>
          {/* Mobile close button */}
          <button
            onClick={onMobileClose}
            className="ml-auto p-1.5 rounded-md cursor-pointer hover:bg-sidebar-accent text-sidebar-foreground transition-colors md:hidden"
            aria-label="Close navigation"
          >
            &times;
          </button>
        </div>

        {/* Navigation — grouped by community / account */}
        <nav className="flex-1 py-2 px-2">
          {!collapsed && (
            <div className="px-3 pb-2 pt-3 text-[10px] font-medium uppercase tracking-[0.18em] text-sidebar-foreground/75">
              {SHELL_CONTEXT.navLabel}
            </div>
          )}
          {(['community', 'account'] as const).map((group, groupIdx) => {
            const items = NAV_ITEMS.filter(
              (item) =>
                item.group === group && (!item.adminOnly || userRole === 'admin'),
            );
            if (items.length === 0) return null;
            return (
              <div key={group}>
                {groupIdx > 0 && !collapsed && (
                  <div
                    className="my-2 border-t border-sidebar-border/50"
                    aria-hidden="true"
                  />
                )}
                {items.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    (item.href !== '/dashboard' &&
                      pathname.startsWith(`${item.href}/`));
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
                      {!collapsed && <span>{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
