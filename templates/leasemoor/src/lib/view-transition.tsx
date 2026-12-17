"use client";

import { type ReactNode, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Marketing page transition using the View Transitions API.
 * - Uses `startViewTransition` when available (Chrome 111+)
 * - Falls back to instant swap for unsupported browsers
 * - Skips transitions for /dashboard/ links (those use their own Motion transition)
 *
 * CSS keyframes (vt-clip-reveal, vt-blur-out, vt-blur-in) are in globals.css
 * and target ::view-transition-old(root) / ::view-transition-new(root).
 */
export function MarketingTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const prevPathRef = useRef(pathname);

  useEffect(() => {
    const prev = prevPathRef.current;
    if (prev === pathname) return;

    const isDashboard = (p: string) => p.startsWith("/dashboard");
    const wasMarketing = !isDashboard(prev);
    const isMarketing = !isDashboard(pathname);

    prevPathRef.current = pathname;

    if (
      wasMarketing &&
      isMarketing &&
      "startViewTransition" in document
    ) {
      document.startViewTransition(() => Promise.resolve());
    }
  }, [pathname]);

  return <div className="vt-marketing-content">{children}</div>;
}
