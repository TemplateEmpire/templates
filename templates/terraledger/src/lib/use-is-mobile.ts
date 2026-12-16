"use client";

import { useSyncExternalStore } from "react";

/**
 * SSR-safe viewport check. Returns `true` on viewports ≤ 639px (below Tailwind `sm`).
 *
 * SSR/hydration default: `getServerSnapshot` returns `true` so the server always
 * renders the mobile (motion-free) tree. On desktop the hook re-renders after
 * hydration to swap in the desktop variant; the small re-render cost is acceptable
 * because desktop CPUs handle it without visible jank.
 *
 * If you need a `false` SSR default (server renders desktop tree), pass a custom
 * `serverSnapshot` argument or copy this hook and flip the constant.
 */
export function useIsMobile(): boolean {
  return useSyncExternalStore(
    (cb) => {
      if (typeof window === "undefined") return () => {};
      const mq = window.matchMedia("(max-width: 639px)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => (typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches),
    () => true,
  );
}
