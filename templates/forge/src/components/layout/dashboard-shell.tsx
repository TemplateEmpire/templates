"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { DashboardHeader } from "./dashboard-header";
import { DashboardSidebar } from "./dashboard-sidebar";
import { EnvBanner } from "./env-banner";
import { CommandPalette } from "@/components/ui/command-palette";
import { DashboardTransition } from "@/lib/animations/dashboard-transition";
import { cn } from "@/lib/utils";

const SIDEBAR_KEY = "te-sidebar-collapsed";

/* External store — bridges localStorage into React in an SSR-safe way via
   useSyncExternalStore. Server render + first client paint both use the
   `getServerSnapshot` return value (false), so they match exactly. After
   hydration, React re-reads the real value and triggers an update if the
   persisted preference differs. */
function subscribe(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}
function getSnapshot(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === "true";
  } catch {
    return false;
  }
}
function getServerSnapshot(): boolean {
  return false;
}

export function DashboardShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const persistedCollapsed = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [localCollapsed, setLocalCollapsed] = useState<boolean | null>(null);
  const collapsed = localCollapsed ?? persistedCollapsed;
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  function toggleCollapsed() {
    const next = !collapsed;
    setLocalCollapsed(next);
    try {
      localStorage.setItem(SIDEBAR_KEY, String(next));
    } catch {
      /* storage blocked — preference doesn't persist, UI still works */
    }
  }

  /* Close mobile nav on Escape */
  useEffect(() => {
    if (!mobileNavOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileNavOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileNavOpen]);

  return (
    <>
      <CommandPalette />
      <DashboardHeader collapsed={collapsed} mobileNavOpen={mobileNavOpen} onMobileToggle={() => setMobileNavOpen((o) => !o)} />
      {/* Mobile backdrop + dialog semantics live entirely inside
          `DashboardSidebar`. Previously we stacked a second backdrop here
          — double-darkening the overlay AND announcing a second dialog to
          assistive tech. Removed. */}
      <div className="flex min-h-[100dvh] pt-[56px]">
        <DashboardSidebar
          collapsed={collapsed}
          onToggle={toggleCollapsed}
          mobileOpen={mobileNavOpen}
          onMobileClose={() => setMobileNavOpen(false)}
        />
        <main
          id="main-content"
          className={cn("relative min-w-0 flex-1 transition-[margin] duration-200", collapsed ? "lg:ml-16" : "lg:ml-60")}
        >
          <EnvBanner />
          <div className="px-4 py-6 sm:px-6 sm:py-8">
            <DashboardTransition>{children}</DashboardTransition>
          </div>
        </main>
      </div>
    </>
  );
}
