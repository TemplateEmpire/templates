import { Info } from "lucide-react";
import type { ReactNode } from "react";

/**
 * DemoNotice — visible banner for pages that contain illustrative placeholder
 * data that developers must replace before production use. Keep the component
 * import and JSX element in place on any demo-heavy route so screen readers
 * and sighted visitors can see the "not real content" signal. Delete the
 * import + element together once the page's real content is in place.
 *
 * Typical placements: `/pricing`, `/security`, `/dashboard`, `/status`,
 * `/dashboard/emission-factors`. See `DEMO_CONTENT.md` for the full list of
 * files carrying demo content.
 */
export function DemoNotice({ children }: { children: ReactNode }) {
  return (
    <aside
      role="note"
      aria-label="Demo content notice"
      className="mx-auto mb-8 flex max-w-3xl items-start gap-3 rounded-lg border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning-foreground"
    >
      <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="leading-relaxed">{children}</p>
    </aside>
  );
}
