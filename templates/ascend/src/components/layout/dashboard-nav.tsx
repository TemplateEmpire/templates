"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  Grid3X3,
  Blocks,
  Award,
  BarChart3,
  Settings,
  GraduationCap,
  PanelLeftClose,
  PanelLeftOpen,
  Library,
  Users,
  ClipboardList,
  FileCheck,
  MessageSquare,
  PlayCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard/", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/catalog/", label: "Course Catalogue", icon: Library },
  { href: "/dashboard/skill-matrix/", label: "Skill Matrix", icon: Grid3X3 },
  { href: "/dashboard/course-builder/", label: "Course Builder", icon: Blocks },
  { href: "/dashboard/roster/", label: "Student Roster", icon: Users },
  { href: "/dashboard/gradebook/", label: "Gradebook", icon: ClipboardList },
  { href: "/dashboard/assessments/", label: "Assessments", icon: FileCheck },
  { href: "/dashboard/credentials/", label: "Credentials", icon: Award },
  { href: "/dashboard/forums/", label: "Forums", icon: MessageSquare },
  { href: "/dashboard/videos/", label: "Video Library", icon: PlayCircle },
  { href: "/dashboard/analytics/", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/settings/", label: "Settings", icon: Settings },
];

interface DashboardNavProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onClose?: () => void;
  onLinkClick?: (e: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
}

export function DashboardNav({
  collapsed = false,
  onToggleCollapse,
  onClose,
  onLinkClick,
}: DashboardNavProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "hidden lg:flex flex-col shrink-0 border-r border-(--border-default) bg-(--bg-surface) min-h-screen overflow-x-hidden transition-[width] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]",
        collapsed ? "w-16" : "w-60",
        /* mobile overlay mode — always visible */
        onClose && "!flex w-full",
      )}
    >
      {/* Brand */}
      <div className="flex items-center gap-2 px-5 py-4 border-b border-(--border-default)">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-(--brand-indigo) text-white shrink-0">
          <GraduationCap className="h-3.5 w-3.5" aria-hidden />
        </span>
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.span
              initial={false}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
              className="font-bold text-(--text-primary) whitespace-nowrap"
            >
              Ascend
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4" aria-label="Dashboard navigation">
        <ul className="space-y-0.5">
          {navItems.map(({ href, label, icon: Icon }) => {
            const norm = pathname.replace(/\/+$/, "");
            const normHref = href.replace(/\/+$/, "");
            const isActive = normHref === "/dashboard"
              ? norm === "/dashboard"
              : norm === normHref || norm.startsWith(normHref + "/");
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={(e) => {
                    if (onLinkClick) onLinkClick(e, href);
                    if (onClose) onClose();
                  }}
                  className={cn(
                    "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    collapsed && "justify-center px-0",
                    isActive
                      ? "text-(--brand-accent-text)"
                      : "text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated)",
                  )}
                  aria-current={isActive ? "page" : undefined}
                  title={collapsed ? label : undefined}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active"
                      className="absolute inset-0 rounded-xl bg-(--brand-indigo-muted)"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 35,
                      }}
                    />
                  )}
                  <Icon
                    className={cn(
                      "relative z-10 h-4 w-4 shrink-0",
                      isActive
                        ? "text-(--brand-accent-text)"
                        : "text-(--text-tertiary)",
                    )}
                    aria-hidden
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
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom hint */}
      <div className="p-4 border-t border-(--border-default)">
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.p
              initial={false}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
              className="text-xs text-(--text-tertiary) text-center"
            >
              UI template: demo data
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Collapse toggle — desktop only */}
      {onToggleCollapse && (
        <div className="px-3 pb-4">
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
              <PanelLeftOpen
                className="w-4 h-4 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <>
                <PanelLeftClose
                  className="w-4 h-4 shrink-0"
                  aria-hidden="true"
                />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>
      )}
    </aside>
  );
}
