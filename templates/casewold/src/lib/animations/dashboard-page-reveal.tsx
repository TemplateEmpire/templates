/* Dashboard initial-load reveal.
 * Gates the dashboard content area on `document.fonts.ready` so the
 * display font (DM Serif Display) lands BEFORE the first paint — kills
 * the FOUT swap. Adds a subtle fade + slide-up so the reveal feels
 * intentional rather than a sudden pop-in.
 *
 * Only fires on initial layout mount. Subsequent dashboard route changes
 * are handled by DashboardTransition's overlay (fonts are cached by then,
 * so no FOUT to mitigate).
 */
"use client";

import { useEffect, useState } from "react";

export function DashboardPageReveal({ children }: { children: React.ReactNode }) {
  /* Skip the wait if SSR or browser has no Font Loading API.
   * In modern browsers, document.fonts always exists → init returns false → wait. */
  const [ready, setReady] = useState(
    () => typeof document !== "undefined" && !("fonts" in document)
  );

  useEffect(() => {
    if (typeof document === "undefined" || !("fonts" in document)) return;
    /* 1s safety timeout in case fonts hang or download is unusually slow */
    const fallback = setTimeout(() => setReady(true), 1000);
    document.fonts.ready.then(() => {
      clearTimeout(fallback);
      setReady(true);
    }).catch(() => { /* fallback timeout handles font-load failures */ });
    return () => clearTimeout(fallback);
  }, []);

  return (
    <div
      style={{
        opacity: ready ? 1 : 0,
        transition: "opacity 500ms cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: ready ? "auto" : "opacity",
      }}
    >
      {children}
    </div>
  );
}
/* IMPORTANT: do not add `transform` here — even `translateY(0)` creates a
 * new containing block, so any `fixed`-positioned descendants (slide-in
 * panels) end up positioned relative to this wrapper instead of the
 * viewport. They scroll with the page, which is wrong. Stick to opacity. */
