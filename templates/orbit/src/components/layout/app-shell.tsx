"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AppNav } from "./app-nav";
import { DashboardHeader } from "./dashboard-header";

const SIDEBAR_KEY = "orbit-sidebar-collapsed";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);

  // Read the saved state after hydration so the first render matches the server.
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCollapsed(localStorage.getItem(SIDEBAR_KEY) === "true");
    } catch {
      /* storage denied: keep the sidebar open */
    }
  }, []);

  const handleToggleCollapse = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try { localStorage.setItem(SIDEBAR_KEY, String(next)); } catch { /* noop */ }
      return next;
    });
  }, []);

  /* ─── Dashboard mask transition ────────────────────────────────────────── */
  const pathname = usePathname();
  const router = useRouter();
  const [maskVisible, setMaskVisible] = useState(false);
  const [maskOpacity, setMaskOpacity] = useState(0);
  const prevPathname = useRef(pathname);

  // Fade mask out after route updates
  useEffect(() => {
    if (pathname !== prevPathname.current) {
      prevPathname.current = pathname;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setMaskOpacity(0);
          setTimeout(() => setMaskVisible(false), 250);
        });
      });
    }
  }, [pathname]);

  const handleNavClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href === pathname) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    e.preventDefault();
    setMaskVisible(true);
    requestAnimationFrame(() => setMaskOpacity(1));
    setTimeout(() => {
      router.push(href);
    }, 250);
  }, [pathname, router]);

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--bg-base)]">
      <DashboardHeader />
      <div className="flex flex-1">
        <AppNav
          collapsed={collapsed}
          onToggle={handleToggleCollapse}
          onLinkClick={handleNavClick}
        />
        <main id="main-content" className="flex-1 min-w-0 overflow-hidden relative">
          {children}

          {/* Dashboard page transition mask — header/sidebar stay static */}
          {maskVisible && (
            <div
              className="absolute inset-0 z-[100] bg-[var(--bg-base)] pointer-events-none"
              style={{
                opacity: maskOpacity,
                transition: "opacity 250ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              aria-hidden="true"
            />
          )}
        </main>
      </div>
    </div>
  );
}
