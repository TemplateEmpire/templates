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

  // Timer refs — cleared on cleanup to prevent post-unmount state updates
  const navigateTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Navigate with transition
  const navigate = useCallback(
    (href: string) => {
      if (prefersReduced || href === pathname) {
        router.push(href);
        return;
      }

      // Phase 1: fade content overlay IN
      setVisible(true);
      requestAnimationFrame(() => setOpacity(1));

      // Phase 2: navigate after overlay covers content
      if (navigateTimerRef.current !== null) window.clearTimeout(navigateTimerRef.current);
      navigateTimerRef.current = window.setTimeout(() => {
        router.push(href);
        navigateTimerRef.current = null;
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
      if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
      if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);

      // Short delay for new content to paint behind overlay
      fadeTimerRef.current = window.setTimeout(() => {
        setOpacity(0);
        fadeTimerRef.current = null;
        hideTimerRef.current = window.setTimeout(() => {
          setVisible(false);
          hideTimerRef.current = null;
        }, 250);
      }, 30);
    }
  }, [pathname]);

  // Cleanup all timers on unmount
  useEffect(() => {
    return () => {
      if (navigateTimerRef.current !== null) window.clearTimeout(navigateTimerRef.current);
      if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
      if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
    };
  }, []);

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
        if (main) main.scrollTo({ top: 0, behavior: "smooth" });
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
