"use client";

import { useCallback } from "react";
import { useRouteTransition } from "./use-route-transition";

/**
 * Dashboard content-area transition overlay.
 * Header and sidebar remain static while dashboard-internal links fade the
 * content pane during navigation.
 */
export function DashboardTransition({ children }: { children: React.ReactNode }) {
  const shouldHandleHref = useCallback((href: string) => href.startsWith("/dashboard"), []);

  const scrollSameRoute = useCallback((prefersReduced: boolean) => {
    const main = document.getElementById("main-content");
    if (main) main.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
  }, []);

  const { visible, opacity } = useRouteTransition({
    coverDelayMs: 220,
    revealDelayMs: 30,
    hideDelayMs: 250,
    shouldHandleHref,
    scrollSameRoute,
  });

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
