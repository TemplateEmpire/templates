"use client";

import { useEffect, useState, useCallback, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Full-viewport mask transition for marketing pages — ported from Aria's
 * MarketingTransition (the proven pattern, 26+ rounds of review).
 *
 * Mechanics:
 *   1. Capture-phase click interceptor beats Next.js <Link>
 *   2. Mask fades IN over the current viewport
 *   3. router.push() runs underneath
 *   4. pathname change → mask fades OUT to reveal new page
 *
 * Differences from the previous gsap-toolkit version that we found in the
 * 2026-05-02 review:
 *   - Mobile (<768px) navigates natively — fade is jank on low-end mobile
 *     and Lighthouse penalises the extra paint
 *   - Same-page anchor click smooth-scrolls to top instead of fading
 *   - `--bg-deep` (stable across light/dark) replaces `--bg` (flickered
 *     mid-theme-flip)
 *   - Click handler registers once and is stable across re-renders
 */
interface PageTransitionProps {
  children: ReactNode;
  /** Kept for API compat — mask approach ignores variant */
  variant?: string;
  /** Duration in seconds (default: 0.35) */
  duration?: number;
}

export function PageTransition({
  children,
  duration = 0.35,
}: PageTransitionProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [opacity, setOpacity] = useState(0);
  const prevPathname = useRef(pathname);
  const isFirst = useRef(true);

  const durationMs = duration * 1000;

  const navigate = useCallback(
    (href: string) => {
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReduced || href === pathname) {
        router.push(href);
        return;
      }

      // Phase 1: fade overlay IN
      setVisible(true);
      requestAnimationFrame(() => setOpacity(1));

      // Phase 2: navigate after overlay fully covers
      setTimeout(() => {
        router.push(href);
      }, durationMs);
    },
    [router, pathname, durationMs],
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
      setTimeout(() => {
        setOpacity(0);
        setTimeout(() => setVisible(false), durationMs + 50);
      }, 50);
    }
  }, [pathname, durationMs]);

  // Global click interceptor — capture phase to beat Next.js <Link>.
  // Disabled on mobile: native navigation is faster and better for
  // Lighthouse, especially on low-end devices.
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (window.innerWidth < 768) return;

      const anchor = (e.target as HTMLElement).closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href) return;

      // Skip: dashboard-to-dashboard links (handled by DashboardShell mask).
      if (
        href.startsWith("/dashboard") &&
        prevPathname.current.startsWith("/dashboard")
      )
        return;
      // Skip: external, hash anchors, mailto, tel.
      if (
        href.startsWith("http") ||
        href.startsWith("#") ||
        href.includes("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:")
      )
        return;
      if (anchor.target === "_blank") return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (anchor.getAttribute("role") === "button") return;

      // Same page — smooth-scroll to top instead of transitioning.
      const normalised = href.replace(/\/+$/, "") || "/";
      const current = prevPathname.current.replace(/\/+$/, "") || "/";
      if (normalised === current) {
        e.preventDefault();
        e.stopPropagation();
        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        window.scrollTo({
          top: 0,
          behavior: reduceMotion ? "auto" : "smooth",
        });
        return;
      }

      // Different page — intercept and transition.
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
            /* Top inset matches the fixed navbar height (h-16 = 4rem) so
               the navbar stays visible across the route change — clicking
               a nav link slides the active pill underneath the mask
               while the new page paints behind it. */
            top: "4rem",
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 40,
            backgroundColor: "var(--bg-deep)",
            opacity,
            transition: `opacity ${duration}s ease-in-out`,
            pointerEvents: "none",
          }}
          aria-hidden="true"
        />
      )}
    </>
  );
}

/** @deprecated No longer used — kept for backwards compat */
export function FrozenRouter({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
