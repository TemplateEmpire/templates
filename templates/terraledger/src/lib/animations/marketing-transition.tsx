"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Full-viewport mask transition for marketing pages.
 * Mirrors the web/store PageTransition pattern exactly:
 *
 * 1. Intercepts all internal <a> clicks (capture phase to beat Next.js <Link>)
 * 2. Fades overlay IN (covers full viewport)
 * 3. Router navigates underneath
 * 4. Pathname changes → overlay fades OUT (reveals new page)
 *
 * Wrap around marketing page content — typically in a shared layout or shell.
 */
export function MarketingTransition({ children }: { children: React.ReactNode }) {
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

  const navigate = useCallback(
    (href: string) => {
      if (prefersReduced || href === pathname) {
        router.push(href);
        return;
      }

      // Phase 1: fade overlay IN
      setVisible(true);
      if (rAFRef.current !== null) cancelAnimationFrame(rAFRef.current);
      rAFRef.current = requestAnimationFrame(() => { rAFRef.current = null; setOpacity(1); });

      // Phase 2: navigate after overlay fully covers — captured so rapid
      // re-navigations or unmount can clear the pending push.
      if (navigateTimerRef.current !== null) {
        window.clearTimeout(navigateTimerRef.current);
      }
      pendingHrefRef.current = href;
      navigateTimerRef.current = window.setTimeout(() => {
        navigateTimerRef.current = null;
        pendingHrefRef.current = null;
        router.push(href);
      }, 400);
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
      window.scrollTo(0, 0);
      // Tracked timers so rapid back-to-back navigations (or unmount) don't
      // call setState on a dead component.
      const fadeId = window.setTimeout(() => {
        setOpacity(0);
      }, 50);
      const hideId = window.setTimeout(() => {
        setVisible(false);
      }, 50 + 400);
      return () => {
        window.clearTimeout(fadeId);
        window.clearTimeout(hideId);
      };
    }
  }, [pathname]);

  // Global click interceptor — capture phase to beat Next.js <Link>
  // Disabled on mobile: native navigation is faster and better for Lighthouse
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (window.innerWidth < 768) return;

      const anchor = (e.target as HTMLElement).closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href) return;

      // Skip: dashboard-to-dashboard links (handled by DashboardTransition)
      if (href.startsWith("/dashboard") && prevPathname.current.startsWith("/dashboard")) return;
      // Skip: external, anchors, mailto
      if (href.startsWith("http") || href.startsWith("#") || href.startsWith("mailto:")) return;
      if (anchor.target === "_blank") return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (anchor.getAttribute("role") === "button") return;

      // Same page — scroll to top instead of transitioning (use ref to avoid stale closure)
      const normalised = href.replace(/\/+$/, "") || "/";
      const current = prevPathname.current.replace(/\/+$/, "") || "/";
      if (normalised === current) {
        e.preventDefault();
        e.stopPropagation();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      // Different page — intercept and transition
      e.preventDefault();
      e.stopPropagation();
      navigate(href);
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [navigate]);

  return (
    <>
      {children}
      {visible && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            backgroundColor: "var(--background)",
            opacity,
            // 0.4s = DURATION.base — full-viewport covers need the full base duration
          // to avoid the "blink" sensation from too-fast fade-in on slow-paint pages.
          transition: "opacity 0.4s ease-in-out",
            pointerEvents: "none",
          }}
          aria-hidden="true"
        />
      )}
    </>
  );
}
