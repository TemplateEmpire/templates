"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronRight, ChefHat, PanelLeftClose, PanelLeftOpen,
  LayoutDashboard, CalendarDays, BookOpen, Package, Users,
  BarChart3, Star, Settings,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import { useFocusTrap } from "@/hooks/use-focus-trap";

interface DashboardSidebarProps {
  sidebarOpen: boolean;
  collapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
}

/* Mise dashboard nav. Mirror in src/app/dashboard/_config/nav.ts when
 * adding or removing a page so the sidebar and breadcrumb logic stay
 * in sync. */
const NAV_ITEMS = [
  { href: "/dashboard/",              label: "Overview",     icon: LayoutDashboard },
  { href: "/dashboard/reservations/", label: "Reservations", icon: CalendarDays },
  { href: "/dashboard/menu/",         label: "Menu",         icon: BookOpen },
  { href: "/dashboard/orders/",       label: "Orders",       icon: ChefHat },
  { href: "/dashboard/inventory/",    label: "Inventory",    icon: Package },
  { href: "/dashboard/staff/",        label: "Staff",        icon: Users },
  { href: "/dashboard/analytics/",    label: "Analytics",    icon: BarChart3 },
  { href: "/dashboard/reviews/",      label: "Reviews",      icon: Star },
  { href: "/dashboard/settings/",     label: "Settings",     icon: Settings },
];

const SIDEBAR_SPRING = { type: "spring" as const, stiffness: 400, damping: 35 };
const HOVER_SPRING = { type: "spring" as const, stiffness: 500, damping: 30 };
const LABEL_ANIM = { initial: { opacity: 0, x: -8 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -8 } };

function scrollLandingToTop() {
  const lenis = (window as unknown as { __lenis?: { scrollTo: (target: number) => void } }).__lenis;
  if (lenis) lenis.scrollTo(0);
  else window.scrollTo({ top: 0 });
}

export function DashboardSidebar({ sidebarOpen, collapsed, onClose, onToggleCollapse }: DashboardSidebarProps) {
  const pathname = usePathname();
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const panelRef = useRef<HTMLElement>(null);
  useFocusTrap(panelRef, sidebarOpen);
  // Note: modal-isolation `inert` is wired in `app/dashboard/layout.tsx`
  // (where the backdrop + sidebar are grouped under a single wrapper ref).
  // Setting inert here would also inert the click-to-close backdrop —
  // see the comment on `drawerGroupRef` in the layout for context.

  return (
    <aside
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Sidebar navigation"
      tabIndex={-1}
      className={`fixed bottom-0 top-0 left-0 z-50 flex flex-col border-r border-white/5 bg-(--bg-surface) transition-[width] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] overflow-hidden ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      } lg:translate-x-0 ${collapsed ? "lg:w-16" : "lg:w-64"} w-64`}
    >
      {/* Logo */}
      <div className="flex h-16 items-center border-b border-white/5 px-4">
        <AnimatePresence mode="wait">
          {collapsed ? (
            <motion.div
              key="icon"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.15 }}
              className="flex w-full items-center justify-center"
            >
              <Link
                href="/"
                onClick={scrollLandingToTop}
                aria-label={`${SITE_CONFIG.name} home`}
                className="flex h-11 w-11 items-center justify-center rounded-xl transition-colors hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
              >
                <div className="h-7 w-7 rounded-lg bg-(--brand-accent) flex items-center justify-center">
                  <ChefHat className="h-3.5 w-3.5 text-(--color-primary-foreground)" />
                </div>
              </Link>
            </motion.div>
          ) : (
            <motion.div
              key="full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex w-full items-center justify-between"
            >
              <Link href="/" onClick={scrollLandingToTop} className="font-display text-xl font-bold text-(--text-primary)">
                {SITE_CONFIG.name}<span className="text-(--brand-accent)">.</span>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 px-2 py-4">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              onMouseEnter={() => setHoveredHref(item.href)}
              onMouseLeave={() => setHoveredHref(null)}
              title={collapsed ? item.label : undefined}
              aria-label={collapsed ? item.label : undefined}
              aria-current={isActive ? "page" : undefined}
              className={`relative flex items-center rounded-xl py-2.5 text-sm font-medium transition-colors ${
                collapsed ? "justify-center px-2" : "gap-3 px-3"
              } ${
                isActive
                  ? "text-(--brand-accent)"
                  : "text-(--text-secondary) hover:text-(--text-primary)"
              }`}
            >
              {/* Hover highlight — dimmer, follows cursor between items */}
              {hoveredHref === item.href && !isActive && (
                <motion.span
                  layoutId="sidebar-hover"
                  className="absolute inset-0 rounded-xl bg-white/[0.04]"
                  transition={HOVER_SPRING}
                />
              )}
              {/* Active pill — slides between nav items on page change */}
              {isActive && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl bg-(--brand-accent)/10"
                  transition={SIDEBAR_SPRING}
                />
              )}
              <item.icon className="relative z-10 h-4 w-4 shrink-0" />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    key="label"
                    {...LABEL_ANIM}
                    transition={{ duration: 0.15, delay: 0.05 }}
                    className="relative z-10 whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              <AnimatePresence>
                {isActive && !collapsed && (
                  <motion.span
                    key="chevron"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.1 }}
                    className="relative z-10 ml-auto"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </nav>

      {/* Upgrade CTA — fade out when collapsed */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden px-3 pb-2"
          >
            <div className="rounded-xl border border-(--brand-accent)/20 bg-gradient-to-br from-(--brand-accent)/10 to-transparent p-3">
              <div className="mb-2 flex items-center gap-2">
                <ChefHat className="h-4 w-4 text-(--brand-accent)" />
                <span className="text-xs font-semibold text-(--brand-accent-text)">Upgrade to Multi-site</span>
              </div>
              <p className="mb-3 text-xs leading-relaxed text-(--text-tertiary)">
                Run every venue from one workspace. Central menu sync and group-level reporting.
              </p>
              <button
                type="button"
                className="w-full rounded-lg bg-(--brand-accent) py-1.5 text-xs font-medium text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover)"
              >
                Talk to sales
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <div className="border-t border-white/5 p-2">
        <div className={`rounded-xl bg-(--bg-elevated) p-2.5 ${collapsed ? "px-1.5" : "px-3"}`}>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="mb-1 flex items-center justify-between"
              >
                <p className="text-xs font-medium text-(--text-secondary)">Growth plan</p>
                <span className="text-xs font-medium text-(--brand-accent-text)">62%</span>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="mb-1 h-1.5 rounded-full bg-white/10">
            <div className="h-full w-3/5 rounded-full bg-(--brand-accent) transition-all" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="text-xs text-(--text-tertiary)"
              >
                620 / 1,000 covers this month
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Collapse toggle — pinned to bottom */}
      <div className="border-t border-white/5 p-2">
        <button
          type="button"
          onClick={onToggleCollapse}
          className={`hidden lg:flex w-full items-center gap-3 rounded-xl py-2.5 text-sm font-medium text-(--text-tertiary) transition-colors hover:bg-white/5 hover:text-(--text-primary) ${
            collapsed ? "justify-center px-2" : "px-3"
          }`}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                key="collapse-label"
                {...LABEL_ANIM}
                transition={{ duration: 0.15 }}
              >
                Collapse
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </aside>
  );
}