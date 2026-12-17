"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  Cpu,
  GitBranch,
  ShieldCheck,
  Share2,
  Layers,
  Settings,
  Zap,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  BarChart3,
  Database,
  Brain,
  Terminal,
  Key,
  Users,
  CreditCard,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/site";

interface NavItem {
  href: string;
  label: string;
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" }>;
  badge?: number;
}

const MONITOR_ITEMS: NavItem[] = [
  { href: "/dashboard/", label: "Agent Fleet", Icon: Cpu },
  { href: "/dashboard/trace/", label: "Trace Log", Icon: GitBranch },
  { href: "/dashboard/analytics/", label: "Analytics", Icon: BarChart3 },
  { href: "/dashboard/approvals/", label: "Approvals", Icon: ShieldCheck, badge: 3 },
  { href: "/dashboard/workflow/", label: "Workflow DAG", Icon: Share2 },
  { href: "/dashboard/logs/", label: "Run Logs", Icon: Terminal },
];

const RESOURCE_ITEMS: NavItem[] = [
  { href: "/dashboard/knowledge-base/", label: "Knowledge Base", Icon: Database },
  { href: "/dashboard/models/", label: "Models", Icon: Brain },
  { href: "/dashboard/context/", label: "Context Viewer", Icon: Layers },
];

const CONFIG_ITEMS: NavItem[] = [
  { href: "/dashboard/api-keys/", label: "API Keys", Icon: Key },
  { href: "/dashboard/team/", label: "Team", Icon: Users },
  { href: "/dashboard/billing/", label: "Billing", Icon: CreditCard },
  { href: "/dashboard/settings/", label: "Settings", Icon: Settings },
];

interface DashboardNavProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onLinkClick?: (e: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
  /** When rendered inside the mobile overlay, skip the aside wrapper */
  isMobile?: boolean;
}

export function DashboardNav({ collapsed, onToggleCollapse, onLinkClick, isMobile }: DashboardNavProps) {
  const pathname = usePathname();

  const content = (
    <>
      {/* Logo */}
      <div className="h-14 flex items-center px-4 border-b border-(--border-default)">
        <Link href="/" className="flex items-center gap-2 overflow-hidden">
          <span className="flex items-center justify-center w-6 h-6 rounded bg-(--brand-violet-muted) border border-(--border-accent) shrink-0">
            <Zap className="w-3 h-3 text-(--brand-violet)" aria-hidden="true" />
          </span>
          <AnimatePresence mode="wait">
            {!collapsed && (
              <motion.span
                initial={false}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.2 }}
                className="text-sm font-semibold text-(--text-primary) whitespace-nowrap"
              >
                {SITE_CONFIG.name}
              </motion.span>
            )}
          </AnimatePresence>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 overflow-y-auto" aria-label="Dashboard navigation">
        {([
          { label: "Monitor", items: MONITOR_ITEMS },
          { label: "Resources", items: RESOURCE_ITEMS },
          { label: "Configure", items: CONFIG_ITEMS },
        ] as const).map(({ label: groupLabel, items }, gi) => (
          <div key={groupLabel} className={gi > 0 ? "mt-4" : ""}>
            <AnimatePresence mode="wait">
              {!collapsed && (
                <motion.p
                  initial={false}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.2 }}
                  className="px-2 mb-2 text-[10px] font-semibold uppercase tracking-widest text-(--text-tertiary)"
                >
                  {groupLabel}
                </motion.p>
              )}
            </AnimatePresence>
            <ul className="flex flex-col gap-0.5">
              {items.map(({ href, label, Icon, badge }) => {
                const active = pathname === href;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={(e) => onLinkClick?.(e, href)}
                      className={cn(
                        "relative flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-colors group",
                        collapsed && "justify-center px-0",
                        active
                          ? "text-(--brand-violet)"
                          : "text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated)",
                      )}
                      aria-current={active ? "page" : undefined}
                      title={collapsed ? label : undefined}
                    >
                      {active && (
                        <motion.span
                          layoutId="sidebar-active"
                          className="absolute inset-0 rounded-xl bg-(--brand-violet-muted)"
                          transition={{ type: "spring", stiffness: 400, damping: 35 }}
                        />
                      )}
                      <Icon className="relative z-10 w-4 h-4 flex-shrink-0" aria-hidden="true" />
                      <AnimatePresence mode="wait">
                        {!collapsed && (
                          <motion.span
                            initial={false}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -8 }}
                            transition={{ duration: 0.2 }}
                            className="relative z-10 flex-1 whitespace-nowrap"
                          >
                            {label}
                          </motion.span>
                        )}
                      </AnimatePresence>
                      {badge != null && !collapsed && (
                        <span className="relative z-10 text-[10px] font-mono bg-(--brand-amber-muted) text-(--brand-amber) px-1.5 py-0.5 rounded">
                          {badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer action */}
      <div className="p-3 border-t border-(--border-default)">
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={false}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
            >
              <Link
                href="/dashboard/empty/"
                onClick={(e) => onLinkClick?.(e, "/dashboard/empty")}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-md text-xs text-(--text-tertiary) hover:text-(--brand-violet) hover:bg-(--brand-violet-muted) transition-colors"
              >
                <span>Deploy new agent</span>
                <ChevronRight className="w-3 h-3" aria-hidden="true" />
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Collapse toggle */}
      {!isMobile && (
        <div className="p-3 border-t border-(--border-default)">
          <button
            type="button"
            onClick={onToggleCollapse}
            className={cn(
              "flex items-center gap-2 w-full min-h-11 px-2.5 py-2 rounded-md text-xs text-(--text-tertiary) hover:text-(--text-primary) hover:bg-(--bg-elevated) transition-colors",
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
    </>
  );

  if (isMobile) {
    return <div className="flex flex-col h-full">{content}</div>;
  }

  return (
    <aside
      className={cn(
        "hidden lg:flex flex-shrink-0 border-r border-(--border-default) bg-(--bg-panel) flex-col transition-[width] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] overflow-hidden",
        collapsed ? "w-16" : "w-56",
      )}
    >
      {content}
    </aside>
  );
}
