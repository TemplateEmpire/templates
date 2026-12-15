"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isMotionEnabled } from "@/hooks/use-motion-preference";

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
  const rafRef = useRef<number | null>(null);
  const navigateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fadeStartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fadeEndTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTransitionTimers = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (navigateTimerRef.current) {
      clearTimeout(navigateTimerRef.current);
      navigateTimerRef.current = null;
    }
    if (fadeStartTimerRef.current) {
      clearTimeout(fadeStartTimerRef.current);
      fadeStartTimerRef.current = null;
    }
    if (fadeEndTimerRef.current) {
      clearTimeout(fadeEndTimerRef.current);
      fadeEndTimerRef.current = null;
    }
  }, []);

  const navigate = useCallback(
    (href: string) => {
      if (!isMotionEnabled() || href === pathname) {
        router.push(href);
        return;
      }

      clearTransitionTimers();
      // Phase 1: fade overlay IN
      setVisible(true);
      rafRef.current = requestAnimationFrame(() => {
        setOpacity(1);
        rafRef.current = null;
      });

      // Phase 2: navigate after overlay fully covers
      navigateTimerRef.current = setTimeout(() => {
        router.push(href);
        navigateTimerRef.current = null;
      }, 350);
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
      clearTransitionTimers();
      prevPathname.current = pathname;
      window.scrollTo(0, 0);
      fadeStartTimerRef.current = setTimeout(() => {
        setOpacity(0);
        fadeEndTimerRef.current = setTimeout(() => {
          setVisible(false);
          fadeEndTimerRef.current = null;
        }, 400);
        fadeStartTimerRef.current = null;
      }, 50);
    }
  }, [pathname, clearTransitionTimers]);

  useEffect(() => {
    return () => clearTransitionTimers();
  }, [clearTransitionTimers]);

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
      // Skip: external, anchors, mailto.
      // Includes any hash-bearing URL (e.g. `/#features`, `/about/#team`) so
      // native fragment-scroll behaviour is preserved — intercepting these
      // would call preventDefault() and the smooth-scroll-to-top below would
      // override the developer's intent to jump to a section anchor.
      if (href.startsWith("http") || href.startsWith("#") || href.includes("#") || href.startsWith("mailto:")) return;
      if (anchor.target === "_blank") return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (anchor.getAttribute("role") === "button") return;

      // Same page — scroll to top instead of transitioning (use ref to avoid stale closure).
      // Honour prefers-reduced-motion: smooth-scroll is animation, so disable it
      // when the user has requested reduced motion.
      const normalised = href.replace(/\/+$/, "") || "/";
      const current = prevPathname.current.replace(/\/+$/, "") || "/";
      if (normalised === current) {
        e.preventDefault();
        e.stopPropagation();
        window.scrollTo({ top: 0, behavior: isMotionEnabled() ? "smooth" : "auto" });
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
            zIndex: 40,
            backgroundColor: "var(--bg-deep)",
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
