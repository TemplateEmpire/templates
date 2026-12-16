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
  const fadeOutTimer1 = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fadeOutTimer2 = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Navigate with transition
  const navigate = useCallback(
    (href: string) => {
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReduced || href === pathname) {
        router.push(href);
        return;
      }

      // Phase 1: fade content overlay IN
      setVisible(true);
      requestAnimationFrame(() => setOpacity(1));

      // Phase 2: navigate after overlay covers content
      if (navTimer.current) clearTimeout(navTimer.current);
      navTimer.current = setTimeout(() => {
        router.push(href);
      }, 220);
    },
    [router, pathname],
  );

  // Route changed — fade overlay OUT
  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }

    if (pathname !== prevPathname.current) {
      prevPathname.current = pathname;
      fadeOutTimer1.current = setTimeout(() => {
        setOpacity(0);
        fadeOutTimer2.current = setTimeout(() => setVisible(false), 250);
      }, 30);
    }

    return () => {
      if (fadeOutTimer1.current !== null) clearTimeout(fadeOutTimer1.current);
      if (fadeOutTimer2.current !== null) clearTimeout(fadeOutTimer2.current);
      if (navTimer.current !== null) clearTimeout(navTimer.current);
    };
  }, [pathname]);

  // Global click interceptor for dashboard links.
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
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (main) main.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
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
