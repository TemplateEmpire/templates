"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useReducedMotion } from "@/lib/use-reduced-motion";

interface PageTransitionProps {
  children: ReactNode;
  /** Kept for API compat -- mask approach ignores variant */
  variant?: string;
  /** Duration in seconds (default: 0.3) */
  duration?: number;
}

/**
 * Full-page mask transition for marketing pages.
 *
 * Intercepts internal <a> clicks, fades an opaque mask in over the current page,
 * pushes the new route behind the mask, then fades the mask out to reveal the
 * new content. Dashboard and driver-portal navigations are excluded (handled by
 * their own content-area masks).
 */
export function PageTransition({
  children,
  duration = 0.3,
}: PageTransitionProps) {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReduced = useReducedMotion();

  const durationMs = duration * 1000;

  const [maskVisible, setMaskVisible] = useState(false);
  const [maskOpacity, setMaskOpacity] = useState(0);
  const prevPathname = useRef(pathname);
  const transitioning = useRef(false);
  const safetyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  /* Fade mask out once the route has changed */
  useEffect(() => {
    if (pathname !== prevPathname.current) {
      prevPathname.current = pathname;

      if (transitioning.current) {
        clearTimeout(safetyTimer.current);

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setMaskOpacity(0);
            setTimeout(() => {
              setMaskVisible(false);
              transitioning.current = false;
            }, durationMs);
          });
        });
      }
    }
  }, [pathname, durationMs]);

  /* Global click interceptor */
  useEffect(() => {
    if (prefersReduced) return;

    function handleClick(e: MouseEvent) {
      if (e.defaultPrevented) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (transitioning.current) return;

      const anchor = (e.target as HTMLElement).closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href) return;

      /* Skip external, hash, mailto, tel, javascript links */
      if (/^(https?:|mailto:|tel:|#|javascript:)/i.test(href)) return;

      /* Skip blank-target links — browser handles those natively */
      if (anchor.target === "_blank") return;

      /* Skip dashboard-to-dashboard — keep the shell static while the
       * right-hand content area swaps. Full-page GSAP fades feel heavy
       * when navigating within an ops tool. */
      if (pathname?.startsWith("/app") && href.startsWith("/app")) return;

      /* Skip driver-portal internal navigation */
      if (
        pathname?.startsWith("/driver-portal") &&
        href.startsWith("/driver-portal")
      ) return;

      /* Skip same page */
      if (href === pathname) return;

      e.preventDefault();
      transitioning.current = true;

      setMaskVisible(true);
      requestAnimationFrame(() => {
        setMaskOpacity(1);
      });

      setTimeout(() => {
        router.push(href);
      }, durationMs);

      /* Safety: if route never changes, hide mask after 4s */
      safetyTimer.current = setTimeout(() => {
        setMaskOpacity(0);
        setTimeout(() => {
          setMaskVisible(false);
          transitioning.current = false;
        }, durationMs);
      }, 4000);
    }

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [pathname, router, prefersReduced, durationMs]);

  return (
    <>
      {children}

      {/* Full-page transition mask */}
      {maskVisible && (
        <div
          className="fixed inset-0 z-[9999] bg-[var(--bg-deep)] pointer-events-none"
          style={{
            opacity: maskOpacity,
            transition: `opacity ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`,
          }}
          aria-hidden="true"
        />
      )}
    </>
  );
}

/** @deprecated No longer used -- kept for backwards compat */
export function FrozenRouter({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
