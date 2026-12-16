import { Info } from "lucide-react";
import type { ReactNode } from "react";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

/**
 * DemoNotice — visible banner for pages that contain illustrative placeholder
 * data on the live template-preview deployment. Returns null in production builds
 * (NEXT_PUBLIC_DEMO_MODE unset) so developers don't ship "not real content" notices
 * to their end users. Behaves like DemoBanner: visible on templateempire.io,
 * tree-shaken to nothing in production builds, no per-page edits required.
 *
 * See `DEMO_CONTENT.md` for the current list of pages using this component
 * and the full inventory of files carrying demo content.
 */
export function DemoNotice({ children }: { children: ReactNode }) {
  if (!IS_DEMO) return null;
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
