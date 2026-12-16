"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Kanban,
  GanttChartSquare,
  CircleDot,
  Users,
  Settings,
  Zap,
  PlusCircle,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  Inbox,
  BarChart2,
  FileText,
  Activity,
  Layers,
  RefreshCw,
  Bell,
  User,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { PROJECTS } from "@/lib/mock-data";

const APP_NAV = [
  { label: "Dashboard", href: "/app/", icon: LayoutDashboard },
  { label: "Inbox", href: "/app/inbox/", icon: Inbox },
  { label: "My Issues", href: "/app/my-issues/", icon: User },
  { label: "Kanban", href: "/app/kanban/", icon: Kanban },
  { label: "Backlog", href: "/app/backlog/", icon: Layers },
  { label: "Timeline", href: "/app/timeline/", icon: GanttChartSquare },
  { label: "Sprints", href: "/app/sprints/", icon: RefreshCw },
  { label: "Cycles", href: "/app/cycles/", icon: Activity },
  { label: "Reports", href: "/app/reports/", icon: BarChart2 },
  { label: "Documents", href: "/app/documents/", icon: FileText },
  { label: "Workload", href: "/app/workload/", icon: Users },
  { label: "Notifications", href: "/app/notifications/", icon: Bell },
  { label: "Activity", href: "/app/activity/", icon: CircleDot },
  { label: "Settings", href: "/app/settings/", icon: Settings },
] as const;

interface AppNavProps {
  collapsed: boolean;
  onToggle: () => void;
  onLinkClick?: (e: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
}

export function AppNav({ collapsed, onToggle, onLinkClick }: AppNavProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col shrink-0 h-[calc(100dvh-3.5rem)] sticky top-14 bg-[var(--bg-deep)] border-r border-[var(--border-subtle)] overflow-y-auto transition-[width] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]",
        collapsed ? "w-16" : "w-56",
      )}
    >
      <div className="flex flex-col flex-1 py-3 px-2 gap-1">
        {/* Workspace selector */}
        <AnimatePresence>
          {!collapsed ? (
            <motion.button
              key="workspace-full"
              initial={false}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              type="button"
              className="flex items-center justify-between w-full px-2 py-1.5 rounded-md hover:bg-[var(--bg-surface)] transition-colors mb-1 group"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded bg-[var(--brand-accent-solid)] shrink-0">
                  <Zap size={10} className="text-white" strokeWidth={3} />
                </span>
                <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  Orbit Team
                </span>
              </div>
              <ChevronDown size={12} className="text-[var(--text-tertiary)] shrink-0" />
            </motion.button>
          ) : (
            <motion.div
              key="workspace-icon"
              initial={false}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex justify-center mb-1 py-1.5"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded bg-[var(--brand-accent-solid)] shrink-0">
                <Zap size={10} className="text-white" strokeWidth={3} />
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Primary nav */}
        <nav aria-label="App navigation">
          {APP_NAV.map(({ label, href, icon: Icon }) => {
            const active = pathname === href || (href !== "/app/" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                title={collapsed ? label : undefined}
                onClick={(e) => onLinkClick?.(e, href)}
                className={cn(
                  "relative flex items-center gap-2.5 px-2 py-1.5 rounded-xl text-xs transition-colors",
                  active
                    ? "text-[var(--brand-accent-text)] font-medium"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]",
                  collapsed && "justify-center",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-xl bg-[var(--brand-accent-subtle)]"
                    transition={{ type: "spring", stiffness: 400, damping: 35 }}
                  />
                )}
                <Icon size={14} strokeWidth={active ? 2.5 : 2} className="relative z-[1] shrink-0" />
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
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            );
          })}
        </nav>

        {/* Divider */}
        <div className="my-2 border-t border-[var(--border-subtle)]" />

        {/* Projects */}
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              key="projects-section"
              initial={false}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center justify-between px-2 mb-1">
                <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
                  Projects
                </span>
                <button type="button" className="text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors" aria-label="New project">
                  <PlusCircle size={12} />
                </button>
              </div>
              {PROJECTS.map((p) => (
                <Link
                  key={p.id}
                  href="/app/"
                  onClick={(e) => onLinkClick?.(e, "/app/")}
                  className="flex items-center gap-2 px-2 py-1 rounded-md text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: p.color }}
                  />
                  <span className="truncate">{p.name}</span>
                  <span className="ml-auto text-[10px] text-[var(--text-tertiary)]">{p.openIssues}</span>
                </Link>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom user area */}
      <div className="border-t border-[var(--border-subtle)] p-3">
        <Link
          href="/app/settings/"
          title={collapsed ? "Wei Zhang" : undefined}
          onClick={(e) => onLinkClick?.(e, "/app/settings/")}
          className={cn(
            "flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-[var(--bg-surface)] transition-colors",
            collapsed && "justify-center px-0",
          )}
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand-accent-solid)] text-[10px] font-bold text-white shrink-0">
            WZ
          </span>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                key="user-info"
                initial={false}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col min-w-0 overflow-hidden"
              >
                <span className="text-xs font-medium text-[var(--text-primary)] truncate">Wei Zhang</span>
                <span className="text-[10px] text-[var(--text-tertiary)] truncate">wei@example.com</span>
              </motion.div>
            )}
          </AnimatePresence>
        </Link>
      </div>

      {/* Collapse toggle */}
      <div className="p-2 border-t border-[var(--border-subtle)]">
        <button
          onClick={onToggle}
          className={cn(
            "flex items-center justify-center w-full rounded-lg py-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors text-xs gap-2",
            collapsed ? "px-0" : "px-2.5",
          )}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen className="size-4" aria-hidden="true" />
          ) : (
            <>
              <PanelLeftClose className="size-4" aria-hidden="true" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
