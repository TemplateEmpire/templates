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
  const navigateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const outerFadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const innerFadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
      navigateTimerRef.current = setTimeout(() => {
        router.push(href);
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
      outerFadeTimerRef.current = setTimeout(() => {
        setOpacity(0);
        innerFadeTimerRef.current = setTimeout(() => setVisible(false), 400);
      }, 50);
    }

    return () => {
      if (outerFadeTimerRef.current) clearTimeout(outerFadeTimerRef.current);
      if (innerFadeTimerRef.current) clearTimeout(innerFadeTimerRef.current);
    };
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
    return () => {
      document.removeEventListener("click", handleClick, true);
      if (navigateTimerRef.current) clearTimeout(navigateTimerRef.current);
    };
  }, [navigate]);

  return (
    <>
      {children}
      {visible && (
        <div
          style={{
            position: "fixed",
            /* Start below the sticky site header so it stays visible during
               the fade — only the page content is masked. Header is
               `h-16` (4rem) at `top-0 z-50`; our overlay sits under it. */
            top: "4rem",
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 40,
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
