"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity, BarChart2, Calendar, User, Shield, Settings, MessageSquare, DollarSign,
  PanelLeftClose, PanelLeftOpen, LayoutDashboard,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { cn } from "@/lib/utils";

const NAV_SECTIONS = [
  { label: "Overview", items: [{ label: "Overview", href: "/dashboard/", icon: LayoutDashboard }] },
  {
    label: "Patients",
    items: [
      { label: "Patient Timeline", href: "/dashboard/patient-timeline/", icon: Activity },
      { label: "Health Metrics", href: "/dashboard/health-metrics/", icon: BarChart2 },
    ],
  },
  { label: "Scheduling", items: [{ label: "Calendar", href: "/dashboard/scheduling/", icon: Calendar }] },
  { label: "Communication", items: [{ label: "Messaging", href: "/dashboard/messaging/", icon: MessageSquare }] },
  { label: "Finance", items: [{ label: "Billing", href: "/dashboard/billing/", icon: DollarSign }] },
  { label: "Providers", items: [{ label: "Provider Profile", href: "/dashboard/provider-profile/", icon: User }] },
] as const;

export const USER_MENU_ITEMS = [
  { label: "PHI Security", href: "/dashboard/phi-masking/", icon: Shield },
  { label: "Settings", href: "/dashboard/settings/", icon: Settings },
] as const;

interface SidebarNavProps {
  pathname: string;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onLinkClick?: (e: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
}

export function SidebarNav({ pathname, collapsed = false, onToggleCollapse, onLinkClick }: SidebarNavProps) {
  return (
    <nav className="flex h-full flex-col" aria-label="Dashboard navigation">
      <Link href="/" className="flex h-16 shrink-0 items-center gap-2.5 border-b border-border px-5">
        <Image src="/logo.png" alt={SITE_CONFIG.name} width={32} height={32} className="h-8 w-8 shrink-0 rounded-lg object-contain" />
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={false}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden whitespace-nowrap font-display font-semibold text-foreground"
            >
              {SITE_CONFIG.name}
            </motion.span>
          )}
        </AnimatePresence>
      </Link>

      <div className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <AnimatePresence>
              {!collapsed && (
                <motion.p
                  initial={false}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground"
                >
                  {section.label}
                </motion.p>
              )}
            </AnimatePresence>
            {section.items.map((item) => {
              const norm = pathname.replace(/\/+$/, "");
              const normHref = item.href.replace(/\/+$/, "");
              const isActive = normHref === "/dashboard"
                ? norm === "/dashboard"
                : norm === normHref || norm.startsWith(normHref + "/");
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={(e) => onLinkClick?.(e, item.href)}
                  className={cn(
                    "relative flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    collapsed && "justify-center px-0",
                    isActive ? "text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                  aria-current={isActive ? "page" : undefined}
                  title={collapsed ? item.label : undefined}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active"
                      className="absolute inset-0 rounded-xl bg-accent"
                      transition={{ type: "spring", stiffness: 400, damping: 35 }}
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={false}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.2 }}
                        className="relative z-10 overflow-hidden whitespace-nowrap"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      <div className="border-t border-border p-3">
        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="hidden min-h-[44px] w-full items-center justify-center rounded-lg py-2.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:flex"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        )}
      </div>
    </nav>
  );
}
