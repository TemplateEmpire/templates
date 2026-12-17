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
  const fadeOutTimer1 = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fadeOutTimer2 = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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
      if (navTimer.current) clearTimeout(navTimer.current);
      navTimer.current = setTimeout(() => {
        router.push(href);
      }, 350);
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
      window.scrollTo(0, 0);
      fadeOutTimer1.current = setTimeout(() => {
        setOpacity(0);
        fadeOutTimer2.current = setTimeout(() => setVisible(false), 400);
      }, 50);
    }

    return () => {
      if (fadeOutTimer1.current !== null) clearTimeout(fadeOutTimer1.current);
      if (fadeOutTimer2.current !== null) clearTimeout(fadeOutTimer2.current);
      if (navTimer.current !== null) clearTimeout(navTimer.current);
    };
  }, [pathname]);

  // Global click interceptor.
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
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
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
