"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, PanelLeftClose, PanelLeftOpen, Plus } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { DASHBOARD_NAV_LINKS, SITE_CONFIG } from "@/lib/site";
import { cn } from "@/lib/utils";

interface DashboardNavProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function DashboardNav({ collapsed, onToggle }: DashboardNavProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "hidden lg:flex flex-col shrink-0 border-r h-screen sticky top-0 transition-[width] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]",
        collapsed ? "lg:w-16" : "lg:w-60",
      )}
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--scrim-white-08)",
      }}
    >
      {/* Logo */}
      <div
        className={cn(
          "flex items-center h-16 border-b",
          collapsed ? "justify-center px-0" : "gap-2.5 px-5",
        )}
        style={{ borderColor: "var(--scrim-white-08)" }}
      >
        <Link
          href="/"
          className="flex items-center gap-2.5"
          style={{ color: "var(--text-primary)" }}
        >
          <div
            className="flex h-7 w-7 items-center justify-center rounded-lg shrink-0"
            style={{ backgroundColor: "var(--brand-accent)", color: "var(--on-accent)" }}
          >
            <Building2 size={14} strokeWidth={2.5} />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                key="logo-label"
                initial={false}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="font-display font-semibold text-sm whitespace-nowrap overflow-hidden"
              >
                {SITE_CONFIG.name}
              </motion.span>
            )}
          </AnimatePresence>
        </Link>
      </div>

      {/* Nav links */}
      <nav aria-label="Dashboard navigation" className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1">
        {DASHBOARD_NAV_LINKS.map((link) => {
          const active =
            pathname === link.href ||
            (link.href !== "/dashboard/" && pathname.startsWith(link.href));
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              title={collapsed ? link.label : undefined}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex items-center gap-3 rounded-xl px-3 py-2.5 min-h-[44px] text-sm font-medium transition-colors duration-150",
                active
                  ? "text-[var(--brand-accent-text)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]",
                collapsed && "justify-center",
              )}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl"
                  style={{ backgroundColor: "var(--brand-accent-subtle)" }}
                  transition={{ type: "spring", stiffness: 400, damping: 35 }}
                />
              )}
              <Icon size={16} strokeWidth={active ? 2.5 : 2} className="relative z-[1] shrink-0" />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    key="nav-label"
                    initial={false}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.2 }}
                    className="relative z-[1] whitespace-nowrap overflow-hidden"
                  >
                    {link.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </nav>

      {/* New listing CTA */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            key="cta"
            initial={false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="px-3 pb-4 border-t pt-4"
            style={{ borderColor: "var(--scrim-white-08)" }}
          >
            <Link href="/dashboard/listings/">
              <Button className="w-full" size="sm">
                <Plus size={14} />
                New Listing
              </Button>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapse toggle */}
      <div className="p-2 border-t" style={{ borderColor: "var(--scrim-white-08)" }}>
        <button
          onClick={onToggle}
          className={cn(
            "flex items-center justify-center w-full rounded-lg py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors text-xs gap-2",
            collapsed ? "px-0" : "px-2.5",
          )}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen size={16} />
          ) : (
            <>
              <PanelLeftClose size={16} />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
