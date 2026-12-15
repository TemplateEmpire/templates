"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isMotionEnabled } from "@/hooks/use-motion-preference";

/**
 * Dashboard content-area transition overlay.
 *
 * Same pattern as the web/store PageTransition but CLIPPED to the content area
 * (does not cover header or sidebar). Uses a global click interceptor on
 * dashboard-internal links.
 *
 * Sequence:
 * 1. Intercepts internal dashboard link clicks
 * 2. Fades content overlay IN (200ms)
 * 3. Router navigates underneath
 * 4. Pathname changes → overlay fades OUT (200ms)
 *
 * Header and sidebar remain completely static throughout.
 */
export function DashboardTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [opacity, setOpacity] = useState(0);
  const prevPathname = useRef(pathname);
  const isFirst = useRef(true);
  const navigateRafRef = useRef<number | null>(null);
  const navigateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fadeDelayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTransitionTimers = useCallback(() => {
    if (navigateRafRef.current !== null) cancelAnimationFrame(navigateRafRef.current);
    if (navigateTimerRef.current) clearTimeout(navigateTimerRef.current);
    if (fadeDelayTimerRef.current) clearTimeout(fadeDelayTimerRef.current);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    navigateRafRef.current = null;
    navigateTimerRef.current = null;
    fadeDelayTimerRef.current = null;
    hideTimerRef.current = null;
  }, []);

  // Navigate with transition
  const navigate = useCallback(
    (href: string) => {
      if (!isMotionEnabled() || href === pathname) {
        router.push(href);
        return;
      }

      // Phase 1: fade content overlay IN
      clearTransitionTimers();
      setVisible(true);
      navigateRafRef.current = requestAnimationFrame(() => {
        navigateRafRef.current = null;
        setOpacity(1);
      });

      // Phase 2: navigate after overlay covers content
      navigateTimerRef.current = setTimeout(() => {
        navigateTimerRef.current = null;
        router.push(href);
      }, 220);
    },
    [router, pathname, clearTransitionTimers],
  );

  // Route changed — fade overlay OUT
  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }

    if (pathname !== prevPathname.current) {
      prevPathname.current = pathname;
      // Short delay for new content to paint behind overlay
      fadeDelayTimerRef.current = setTimeout(() => {
        fadeDelayTimerRef.current = null;
        setOpacity(0);
        hideTimerRef.current = setTimeout(() => {
          hideTimerRef.current = null;
          setVisible(false);
        }, 250);
      }, 30);
    }
  }, [pathname]);

  useEffect(() => {
    return () => clearTransitionTimers();
  }, [clearTransitionTimers]);

  // Global click interceptor for dashboard links — capture phase to beat Next.js <Link>
  // Disabled on mobile: native navigation is faster and better for Lighthouse
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (window.innerWidth < 768) return;

      const anchor = (e.target as HTMLElement).closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href) return;

      // Only intercept dashboard-internal links
      if (!href.startsWith("/dashboard")) return;
      // Skip: external, anchors, mailto, new tabs, modified clicks
      if (href.startsWith("http") || href.startsWith("#") || href.startsWith("mailto:")) return;
      if (anchor.target === "_blank") return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (anchor.getAttribute("role") === "button") return;

      // Same page — scroll to top (compare against prevPathname ref to avoid stale closure)
      const normalised = href.replace(/\/+$/, "");
      const current = prevPathname.current.replace(/\/+$/, "");
      if (normalised === current) {
        e.preventDefault();
        e.stopPropagation();
        const main = document.getElementById("main-content");
        if (main) main.scrollTo({ top: 0, behavior: isMotionEnabled() ? "smooth" : "auto" });
        return;
      }

      e.preventDefault();
      e.stopPropagation();
      navigate(href);
    };

    // capture: true fires BEFORE React's onClick handlers and Next.js Link navigation
    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [navigate]);

  return (
    <>
      {children}
      {visible && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 50,
            backgroundColor: "var(--bg-deep)",
            opacity,
            transition: "opacity 0.2s ease-in-out",
            pointerEvents: "none",
            borderRadius: "inherit",
          }}
          aria-hidden="true"
        />
      )}
    </>
  );
}
