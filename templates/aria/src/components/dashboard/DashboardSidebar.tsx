"use client";

import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { usePathname } from "next/navigation";
import {
  DashboardSidebarCollapseToggle,
  DashboardSidebarLogo,
  DashboardSidebarNav,
  DashboardSidebarUpgrade,
  DashboardSidebarUsage,
} from "@/components/dashboard/DashboardSidebarParts";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { useMotionPreference } from "@/hooks/use-motion-preference";

interface DashboardSidebarProps {
  sidebarOpen: boolean;
  collapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
  /**
   * Elements that must stay interactive while the mobile drawer is open and
   * the rest of the page is marked inert: the click-to-close backdrop and the
   * header "Open sidebar" trigger (both siblings of this drawer in the shell).
   */
  exemptRefs?: ReadonlyArray<RefObject<HTMLElement | null>>;
}

export function DashboardSidebar({ sidebarOpen, collapsed, onClose, onToggleCollapse, exemptRefs }: DashboardSidebarProps) {
  const pathname = usePathname();
  const panelRef = useRef<HTMLElement>(null);
  const isMobile = useIsMobile();
  const { motionEnabled } = useMotionPreference();
  const prefersReduced = !motionEnabled;

  const isDrawer = isMobile && sidebarOpen;
  const isClosedDrawer = isMobile && !sidebarOpen;
  const panelTransition = prefersReduced
    ? ""
    : "transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]";

  useFocusTrap(panelRef, isDrawer);
  // Mark every sibling at every level from the drawer up to <body> as inert +
  // aria-hidden while the mobile drawer is open (WCAG 2.2 SC 4.1.2), so a
  // screen-reader virtual cursor can't wander behind the open dialog. Exempt
  // the backdrop + header trigger so touch dismissal stays interactive.
  useInertBackground(panelRef, isDrawer, exemptRefs ?? []);

  useEffect(() => {
    if (!isDrawer) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isDrawer, onClose]);

  return (
    <aside
      ref={panelRef}
      {...(isDrawer ? { role: "dialog" as const, "aria-modal": true as const, tabIndex: -1 } : {})}
      {...(isClosedDrawer ? { inert: true, "aria-hidden": true } : {})}
      aria-label="Dashboard navigation"
      className={`fixed bottom-0 top-0 left-0 z-50 flex flex-col overflow-hidden border-r border-(--glass-5) bg-(--bg-surface) ${panelTransition} ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      } w-64 lg:translate-x-0 ${collapsed ? "lg:w-16" : "lg:w-64"}`}
    >
      <DashboardSidebarLogo collapsed={collapsed} prefersReduced={prefersReduced} />
      <DashboardSidebarNav collapsed={collapsed} pathname={pathname} onClose={onClose} prefersReduced={prefersReduced} />
      <DashboardSidebarUpgrade collapsed={collapsed} prefersReduced={prefersReduced} />
      <DashboardSidebarUsage collapsed={collapsed} prefersReduced={prefersReduced} />
      <DashboardSidebarCollapseToggle collapsed={collapsed} onToggleCollapse={onToggleCollapse} prefersReduced={prefersReduced} />
    </aside>
  );
}
