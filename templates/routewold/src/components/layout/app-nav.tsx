"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bell,
  ChevronLeft,
  ChevronRight,
  Clipboard,
  Fuel,
  LayoutDashboard,
  Map,
  Navigation2,
  Package,
  PackageCheck,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  Warehouse,
  Wrench,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { SITE } from "@/lib/site";

/*
 * AppNav — dashboard sidebar. Full-height (h-dvh via parent), owns the
 * brand block at the top since the dashboard topbar is brand-less. Active
 * state uses a shared-layout pill so the accent travels smoothly between
 * routes. Reduced motion: the spring still feels subtle at rest; parent
 * gates heavier motion effects.
 */

interface NavItem {
  href: string;
  label: string;
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  group: "primary" | "ops" | "admin";
}

const NAV_ITEMS: readonly NavItem[] = [
  { href: "/app/", label: "Fleet Overview", Icon: LayoutDashboard, group: "primary" },
  { href: "/app/fleet-map/", label: "Fleet Map", Icon: Map, group: "primary" },
  { href: "/app/vehicles/", label: "Vehicles", Icon: Truck, group: "primary" },
  { href: "/app/drivers/", label: "Drivers", Icon: Users, group: "primary" },
  { href: "/app/routes/", label: "Route Planner", Icon: Navigation2, group: "ops" },
  { href: "/app/route-optimizer/", label: "Route Optimiser", Icon: Sparkles, group: "ops" },
  { href: "/app/dispatch/", label: "Dispatch Board", Icon: Clipboard, group: "ops" },
  { href: "/app/shipments/", label: "Shipments", Icon: Package, group: "ops" },
  { href: "/app/deliveries/", label: "Deliveries", Icon: PackageCheck, group: "ops" },
  { href: "/app/maintenance/", label: "Maintenance", Icon: Wrench, group: "ops" },
  { href: "/app/fuel/", label: "Fuel Tracking", Icon: Fuel, group: "ops" },
  { href: "/app/compliance/", label: "Compliance", Icon: ShieldCheck, group: "ops" },
  { href: "/app/geofences/", label: "Geofences", Icon: ShieldAlert, group: "ops" },
  { href: "/app/warehouse/", label: "Warehouse", Icon: Warehouse, group: "ops" },
  { href: "/app/reports/", label: "Reports", Icon: BarChart3, group: "admin" },
  { href: "/app/alerts/", label: "Alerts", Icon: Bell, group: "admin" },
  { href: "/app/settings/", label: "Settings", Icon: Settings, group: "admin" },
];

const GROUP_LABELS: Record<NavItem["group"], string> = {
  primary: "Overview",
  ops: "Operations",
  admin: "Account",
};

interface AppNavProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function AppNav({ collapsed, onToggleCollapse }: AppNavProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex h-dvh shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-base)] transition-[width] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]",
        collapsed ? "w-14" : "w-60",
      )}
      aria-label="App navigation"
    >
      {/* ── Brand ─────────────────────────────────────────────────── */}
      <Link
        href="/app/"
        className={cn(
          "flex h-14 shrink-0 items-center gap-2.5 border-b border-[var(--border-subtle)] px-3 transition-colors hover:bg-[var(--bg-surface)]",
          collapsed && "justify-center px-0",
        )}
        aria-label={`${SITE.name} home`}
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] shadow-[0_0_12px_var(--accent-glow)]">
          <Truck
            className="size-4 text-[var(--accent-foreground)]"
            aria-hidden="true"
          />
        </span>
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.span
              key="brand-label"
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              className="truncate whitespace-nowrap font-semibold text-[var(--text-primary)]"
            >
              {SITE.name}
            </motion.span>
          )}
        </AnimatePresence>
      </Link>

      {/* ── Nav groups ────────────────────────────────────────────── */}
      <nav
        className="flex-1 space-y-5 overflow-y-auto px-2 py-3"
        aria-label="App sections"
      >
        {(["primary", "ops", "admin"] as const).map((group) => {
          const items = NAV_ITEMS.filter((i) => i.group === group);
          return (
            <div key={group}>
              {!collapsed && (
                <p className="mb-1.5 px-2.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
                  {GROUP_LABELS[group]}
                </p>
              )}
              <ul className="space-y-0.5">
                {items.map(({ href, label, Icon }) => {
                  const isActive =
                    pathname === href ||
                    (href !== "/app/" && pathname.startsWith(href));
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        title={collapsed ? label : undefined}
                        className={cn(
                          "relative flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)]",
                          isActive
                            ? "text-[var(--accent-text)]"
                            : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]",
                          collapsed && "justify-center px-0",
                        )}
                        aria-current={isActive ? "page" : undefined}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="sidebar-active"
                            className="absolute inset-0 rounded-lg bg-[var(--accent-subtle)] ring-1 ring-[var(--accent)]/20"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 32,
                            }}
                            aria-hidden="true"
                          />
                        )}
                        <Icon
                          className={cn(
                            "relative z-[1] size-4 shrink-0",
                            isActive
                              ? "text-[var(--accent-text)]"
                              : "text-[var(--text-tertiary)]",
                          )}
                          aria-hidden={true}
                        />
                        <AnimatePresence initial={false}>
                          {!collapsed && (
                            <motion.span
                              key="nav-label"
                              initial={{ opacity: 0, width: 0 }}
                              animate={{ opacity: 1, width: "auto" }}
                              exit={{ opacity: 0, width: 0 }}
                              transition={{ duration: 0.2 }}
                              className="relative z-[1] truncate whitespace-nowrap"
                            >
                              {label}
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* ── Collapse toggle ───────────────────────────────────────── */}
      <div className="border-t border-[var(--border-subtle)] p-2">
        <button
          type="button"
          onClick={onToggleCollapse}
          className={cn(
            "flex w-full items-center justify-center gap-2 rounded-lg py-2 text-xs text-[var(--text-tertiary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)]",
            collapsed ? "px-0" : "px-2.5",
          )}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="size-4" aria-hidden="true" />
          ) : (
            <>
              <ChevronLeft className="size-4" aria-hidden="true" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}

