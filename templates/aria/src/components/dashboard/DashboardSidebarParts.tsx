"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, type Transition } from "motion/react";
import { ChevronRight, PanelLeftClose, PanelLeftOpen, Sparkles } from "lucide-react";
import { NAV_ITEMS } from "@/app/dashboard/_config/nav";
import { SITE_CONFIG } from "@/lib/site-config";

const SIDEBAR_SPRING = { type: "spring" as const, stiffness: 400, damping: 35 };
const HOVER_SPRING = { type: "spring" as const, stiffness: 500, damping: 30 };
const LABEL_ANIM = { initial: { opacity: 0, x: -8 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -8 } };
const NO_MOTION_TRANSITION: Transition = { duration: 0 };

export function DashboardSidebarLogo({ collapsed, prefersReduced }: { collapsed: boolean; prefersReduced: boolean }) {
  const transition: Transition = prefersReduced ? NO_MOTION_TRANSITION : { duration: 0.15 };

  return (
    <div className="flex h-16 items-center border-b border-(--glass-5) px-4">
      <AnimatePresence mode="wait">
        {collapsed ? (
          <motion.div key="icon" initial={prefersReduced ? false : { opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={prefersReduced ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }} transition={transition} className="flex w-full items-center justify-center">
            <Link
              href="/"
              prefetch={false}
              aria-label={`${SITE_CONFIG.name} home`}
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-(--brand-accent) transition-opacity hover:opacity-90 focus-visible:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
            >
              <Sparkles className="h-3.5 w-3.5 text-brand-accent-foreground" aria-hidden="true" />
            </Link>
          </motion.div>
        ) : (
          <motion.div key="full" initial={prefersReduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={prefersReduced ? { opacity: 1 } : { opacity: 0 }} transition={transition} className="flex w-full items-center justify-between">
            <Link href="/" prefetch={false} className="font-display text-xl font-bold text-(--text-primary)">
              {SITE_CONFIG.name}<span className="text-(--brand-accent-text)">.</span>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function DashboardSidebarNav({ collapsed, pathname, onClose, prefersReduced }: { collapsed: boolean; pathname: string; onClose: () => void; prefersReduced: boolean }) {
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  return (
    <nav className="flex-1 space-y-1 px-2 py-4">
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.href || (item.href !== "/dashboard/" && pathname.startsWith(item.href));
        return (
          <Link
            key={item.href}
            href={item.href}
            prefetch={false}
            onClick={onClose}
            onMouseEnter={() => setHoveredHref(item.href)}
            onMouseLeave={() => setHoveredHref(null)}
            title={collapsed ? item.label : undefined}
            aria-label={item.label}
            aria-current={isActive ? "page" : undefined}
            className={`relative flex min-h-11 items-center rounded-xl py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent) ${
              collapsed ? "justify-center px-2" : "gap-3 px-3"
            } ${isActive ? "text-(--brand-accent-text)" : "text-(--text-secondary) hover:text-(--text-primary)"}`}
          >
            {hoveredHref === item.href && !isActive && (
              <motion.span layoutId={prefersReduced ? undefined : "sidebar-hover"} className="absolute inset-0 rounded-xl bg-(--glass-5)" transition={prefersReduced ? NO_MOTION_TRANSITION : HOVER_SPRING} />
            )}
            {isActive && (
              <motion.span layoutId={prefersReduced ? undefined : "sidebar-active"} className="absolute inset-0 rounded-xl bg-(--brand-accent)/10" transition={prefersReduced ? NO_MOTION_TRANSITION : SIDEBAR_SPRING} />
            )}
            <item.icon className="relative z-10 h-4 w-4 shrink-0" />
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  key="label"
                  initial={prefersReduced ? false : LABEL_ANIM.initial}
                  animate={LABEL_ANIM.animate}
                  exit={prefersReduced ? { opacity: 1, x: 0 } : LABEL_ANIM.exit}
                  transition={prefersReduced ? NO_MOTION_TRANSITION : { duration: 0.15, delay: 0.05 }}
                  className="relative z-10 whitespace-nowrap"
                >
                  {item.label}
                </motion.span>
              )}
            </AnimatePresence>
            <AnimatePresence>
              {isActive && !collapsed && (
                <motion.span key="chevron" initial={prefersReduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={prefersReduced ? { opacity: 1 } : { opacity: 0 }} transition={prefersReduced ? NO_MOTION_TRANSITION : { duration: 0.1 }} className="relative z-10 ml-auto">
                  <ChevronRight className="h-3.5 w-3.5" />
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
        );
      })}
    </nav>
  );
}

export function DashboardSidebarUpgrade({ collapsed, prefersReduced }: { collapsed: boolean; prefersReduced: boolean | null }) {
  const transition: Transition = { duration: prefersReduced ? 0 : 0.2 };

  return (
    <AnimatePresence>
      {!collapsed && (
        <motion.div
          initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={transition}
          className="px-3 pb-2"
        >
          <div className="rounded-xl border border-(--brand-accent)/20 bg-gradient-to-br from-(--brand-accent)/10 to-transparent p-3">
            <div className="mb-2 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-(--brand-accent-text)" />
              <span className="text-xs font-semibold text-(--brand-accent-text)">Upgrade to Enterprise</span>
            </div>
            <p className="mb-3 text-xs leading-relaxed text-(--text-tertiary)">
              Unlock unlimited tokens, custom models, and priority support.
            </p>
            <button type="button" className="min-h-11 w-full rounded-lg bg-(--brand-accent) py-1.5 text-xs font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover)">
              Upgrade Now
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function DashboardSidebarUsage({ collapsed, prefersReduced }: { collapsed: boolean; prefersReduced: boolean }) {
  const transition: Transition = prefersReduced ? NO_MOTION_TRANSITION : { duration: 0.15 };

  return (
    <div className="border-t border-(--glass-5) p-2">
      <div className={`rounded-xl bg-(--bg-elevated) p-2.5 ${collapsed ? "px-1.5" : "px-3"}`}>
        <AnimatePresence>
          {!collapsed && (
            <motion.div initial={prefersReduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={prefersReduced ? { opacity: 1 } : { opacity: 0 }} transition={transition} className="mb-1 flex items-center justify-between">
              <p className="text-xs font-medium text-(--text-secondary)">Pro Plan</p>
              <span className="text-xs font-medium text-(--brand-accent-text)">75%</span>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="mb-1 h-1.5 rounded-full bg-(--glass-10)">
          <div className="h-full w-3/4 rounded-full bg-(--brand-accent) transition-all" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.p initial={prefersReduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={prefersReduced ? { opacity: 1 } : { opacity: 0 }} transition={transition} className="text-xs text-(--text-tertiary)">
              75,000 / 100,000 tokens
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function DashboardSidebarCollapseToggle({ collapsed, onToggleCollapse, prefersReduced }: { collapsed: boolean; onToggleCollapse: () => void; prefersReduced: boolean }) {
  return (
    <div className="border-t border-(--glass-5) p-2">
      <button
        type="button"
        onClick={onToggleCollapse}
        className={`hidden min-h-11 w-full items-center gap-3 rounded-xl py-2.5 text-sm font-medium text-(--text-tertiary) transition-colors hover:bg-(--glass-5) hover:text-(--text-primary) lg:flex ${
          collapsed ? "justify-center px-2" : "px-3"
        }`}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              key="collapse-label"
              initial={prefersReduced ? false : LABEL_ANIM.initial}
              animate={LABEL_ANIM.animate}
              exit={prefersReduced ? { opacity: 1, x: 0 } : LABEL_ANIM.exit}
              transition={prefersReduced ? NO_MOTION_TRANSITION : { duration: 0.15 }}
            >
              Collapse
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </div>
  );
}
