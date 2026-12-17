"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  Users,
  UsersRound,
  GitBranch,
  CalendarDays,
  BarChart3,
  Briefcase,
  Settings,
  Activity,
  ChevronLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Wallet,
  Heart,
  Rocket,
  PieChart,
  CheckCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { DASHBOARD_NAV_LINKS } from "@/lib/site";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" }>> = {
  "/dashboard/": LayoutDashboard,
  "/dashboard/directory/": Users,
  "/dashboard/org-chart/": GitBranch,
  "/dashboard/leave/": CalendarDays,
  "/dashboard/performance/": BarChart3,
  "/dashboard/recruitment/": Briefcase,
  "/dashboard/payroll/": Wallet,
  "/dashboard/benefits/": Heart,
  "/dashboard/onboarding/": Rocket,
  "/dashboard/reports/": PieChart,
  "/dashboard/team/": UsersRound,
  "/dashboard/approvals/": CheckCircle,
  "/dashboard/settings/": Settings,
};

interface DashboardNavProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onLinkClick?: (e: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
  /**
   * When true the wrapper drops the `hidden lg:flex` visibility classes and
   * the sticky-screen sizing, so the component renders inside a parent
   * (typically the mobile drawer in `dashboard-shell.tsx`) that owns its
   * own visibility + sizing.
   */
  mobile?: boolean;
}

export function DashboardNav({ collapsed = false, onToggleCollapse, onLinkClick, mobile = false }: DashboardNavProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex flex-col bg-(--bg-sidebar) overflow-y-auto overflow-x-hidden",
        mobile
          ? "h-full w-full"
          : "hidden lg:flex shrink-0 h-screen sticky top-0 border-r border-(--border-default) transition-[width] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]",
        !mobile && (collapsed ? "w-16" : "w-56"),
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 h-16 border-b border-(--border-default) shrink-0">
        <span
          className="flex h-7 w-7 items-center justify-center rounded-lg bg-(--brand-rose) shrink-0"
          aria-hidden="true"
        >
          <Activity className="h-3.5 w-3.5 text-(--bg-deep)" strokeWidth={2.5} />
        </span>
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.span
              initial={false}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
              className="font-bold text-sm text-(--text-primary) whitespace-nowrap"
            >
              Crewholt
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav aria-label="Dashboard navigation" className="flex-1 px-2 py-4">
        <ul className="space-y-0.5">
          {DASHBOARD_NAV_LINKS.map((item) => {
            const Icon = ICON_MAP[item.href] ?? LayoutDashboard;
            const active =
              item.href === "/dashboard/"
                ? pathname === "/dashboard" || pathname === "/dashboard/"
                : pathname.startsWith(item.href) ||
                  pathname === item.href.replace(/\/$/, "");

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={(e) => onLinkClick?.(e, item.href)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    collapsed && "justify-center px-0",
                    active
                      ? "text-(--brand-rose)"
                      : "text-(--text-secondary) hover:bg-(--bg-elevated) hover:text-(--text-primary)",
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebar-active"
                      className="absolute inset-0 rounded-xl bg-(--brand-rose-muted)"
                      transition={{ type: "spring", stiffness: 400, damping: 35 }}
                    />
                  )}
                  <Icon
                    className={cn(
                      "relative z-10 h-4 w-4 shrink-0",
                      active ? "text-(--brand-rose)" : "text-(--text-tertiary)",
                    )}
                    aria-hidden="true"
                  />
                  <AnimatePresence mode="wait">
                    {!collapsed && (
                      <motion.span
                        initial={false}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -8 }}
                        transition={{ duration: 0.2 }}
                        className="relative z-10 whitespace-nowrap"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Back to marketing */}
      <div className="px-2 pb-2 border-t border-(--border-default) pt-3">
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={false}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
            >
              <Link
                href="/"
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-(--text-tertiary) hover:text-(--text-secondary) transition-colors"
              >
                <ChevronLeft className="h-3 w-3" aria-hidden="true" />
                Back to site
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Collapse toggle */}
      {onToggleCollapse && (
        <div className="px-2 pb-4">
          <button
            type="button"
            onClick={onToggleCollapse}
            className={cn(
              "flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs text-(--text-tertiary) hover:text-(--text-primary) hover:bg-(--bg-elevated) transition-colors",
              collapsed && "justify-center px-0",
            )}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>
      )}
    </aside>
  );
}
