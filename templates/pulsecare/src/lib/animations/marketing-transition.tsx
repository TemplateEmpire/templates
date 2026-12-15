"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Full-viewport mask transition for marketing pages.
 *
 * 1. Intercepts all internal <a> clicks (capture phase to beat Next.js <Link>)
 * 2. Fades overlay IN (covers full viewport)
 * 3. Router navigates underneath
 * 4. Pathname changes → overlay fades OUT (reveals new page)
 */
export function MarketingTransition({ children }: { children: React.ReactNode }) {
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

  const navigate = useCallback(
    (href: string) => {
      if (prefersReduced || href === pathname) {
        router.push(href);
        return;
      }

      // Phase 1: fade overlay IN
      setVisible(true);
      requestAnimationFrame(() => setOpacity(1));

      // Phase 2: navigate after overlay fully covers
      if (navigateTimerRef.current !== null) {
        window.clearTimeout(navigateTimerRef.current);
      }
      navigateTimerRef.current = window.setTimeout(() => {
        router.push(href);
        navigateTimerRef.current = null;
      }, 350);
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

      if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
      if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);

      fadeTimerRef.current = window.setTimeout(() => {
        setOpacity(0);
        fadeTimerRef.current = null;
        hideTimerRef.current = window.setTimeout(() => {
          setVisible(false);
          hideTimerRef.current = null;
        }, 400);
      }, 50);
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

  // Global click interceptor — capture phase
  // Disabled on mobile: native navigation is faster
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (window.innerWidth < 768) return;

      const anchor = (e.target as HTMLElement).closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href) return;

      // Skip: dashboard and portal internal nav (handled by their own shell transitions)
      if (href.startsWith("/dashboard") && prevPathname.current.startsWith("/dashboard")) return;
      if (href.startsWith("/portal") && prevPathname.current.startsWith("/portal")) return;
      // Skip: external, anchors, mailto
      if (href.startsWith("http") || href.startsWith("#") || href.startsWith("mailto:")) return;
      if (anchor.target === "_blank") return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (anchor.getAttribute("role") === "button") return;

      // Same page — scroll to top
      const normalised = href.replace(/\/+$/, "") || "/";
      const current = prevPathname.current.replace(/\/+$/, "") || "/";
      if (normalised === current) {
        e.preventDefault();
        e.stopPropagation();
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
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
            transition: "opacity 0.35s ease-in-out",
            pointerEvents: "none",
          }}
          aria-hidden="true"
        />
      )}
    </>
  );
}
