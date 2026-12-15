"use client";

import { useCallback } from "react";
import { useRouteTransition } from "./use-route-transition";

/**
 * Full-viewport mask transition for marketing pages.
 * Intercepts internal links, fades the page-content overlay in, navigates,
 * then fades it out after the next route paints.
 */
export function MarketingTransition({ children }: { children: React.ReactNode }) {
  const shouldHandleHref = useCallback((href: string, currentPathname: string) => {
    return !(href.startsWith("/dashboard") && currentPathname.startsWith("/dashboard"));
  }, []);

  const scrollSameRoute = useCallback((prefersReduced: boolean) => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
  }, []);

  const { visible, opacity } = useRouteTransition({
    coverDelayMs: 350,
    revealDelayMs: 50,
    hideDelayMs: 400,
    shouldHandleHref,
    scrollSameRoute,
    onRouteChange: () => window.scrollTo(0, 0),
  });

  return (
    <>
      {children}
      {visible && (
        <div
          style={{
            position: "fixed",
            top: "4rem",
            left: 0,
            right: 0,
            bottom: 0,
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
