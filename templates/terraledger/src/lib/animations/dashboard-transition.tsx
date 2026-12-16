"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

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

  // Reactive reduced-motion — tracks OS toggle mid-session (mirrors lenis-provider pattern)
  const [prefersReduced, setPrefersReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const navigateTimerRef = useRef<number | null>(null);
  const pendingHrefRef = useRef<string | null>(null);
  const rAFRef = useRef<number | null>(null);

  // Cancel pending rAF on unmount
  useEffect(() => () => {
    if (rAFRef.current !== null) cancelAnimationFrame(rAFRef.current);
  }, []);

  // Flush in-progress overlay if reduced-motion is enabled mid-session.
  // Also fires any pending navigation immediately rather than after the
  // deferred timeout — keeps the user moving without the hidden overlay.
  useEffect(() => {
    if (!prefersReduced) return;
    if (rAFRef.current !== null) { cancelAnimationFrame(rAFRef.current); rAFRef.current = null; }
    if (navigateTimerRef.current !== null) {
      window.clearTimeout(navigateTimerRef.current);
      navigateTimerRef.current = null;
      const href = pendingHrefRef.current;
      pendingHrefRef.current = null;
      if (href) router.push(href);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Intentional: synchronise overlay state with OS reduced-motion toggle
    setOpacity(0);
    setVisible(false);
  }, [prefersReduced, router]);

  // Navigate with transition
  const navigate = useCallback(
    (href: string) => {
      if (prefersReduced || href === pathname) {
        router.push(href);
        return;
      }

      // Phase 1: fade content overlay IN
      setVisible(true);
      if (rAFRef.current !== null) cancelAnimationFrame(rAFRef.current);
      rAFRef.current = requestAnimationFrame(() => { rAFRef.current = null; setOpacity(1); });

      // Phase 2: navigate after overlay covers content — captured so rapid
      // re-navigations or unmount can clear the pending push.
      if (navigateTimerRef.current !== null) {
        window.clearTimeout(navigateTimerRef.current);
      }
      pendingHrefRef.current = href;
      navigateTimerRef.current = window.setTimeout(() => {
        navigateTimerRef.current = null;
        pendingHrefRef.current = null;
        router.push(href);
      }, 220);
    },
    [router, pathname, prefersReduced],
  );

  // Route changed — fade overlay OUT
  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }

    if (pathname !== prevPathname.current) {
      prevPathname.current = pathname;
      // Short delay for new content to paint behind overlay. Both timers are
      // tracked so rapid back-to-back navigations (or unmount) don't try to
      // setState on a dead component.
      const fadeId = window.setTimeout(() => {
        setOpacity(0);
      }, 30);
      const hideId = window.setTimeout(() => {
        setVisible(false);
      }, 30 + 250);
      return () => {
        window.clearTimeout(fadeId);
        window.clearTimeout(hideId);
      };
    }
  }, [pathname]);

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

      // Same page — scroll to top (compare against prevPathname ref to avoid stale closure).
      // The dashboard shell scrolls the window on some routes and the <main>
      // element on others (depending on the page's own overflow container), so
      // try both — whichever one is the actual scroll container will respond.
      const normalised = href.replace(/\/+$/, "");
      const current = prevPathname.current.replace(/\/+$/, "");
      if (normalised === current) {
        e.preventDefault();
        e.stopPropagation();
        const main = document.getElementById("main-content");
        main?.scrollTo({ top: 0, behavior: "smooth" });
        window.scrollTo({ top: 0, behavior: "smooth" });
        // Return focus to main so screen readers announce the "reset"
        main?.focus();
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
            backgroundColor: "var(--background)",
            opacity,
            // 0.2s = DURATION.fast — local overlay (not full-viewport) so the shorter
          // token is appropriate; user expects near-instant feedback on in-app clicks.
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
