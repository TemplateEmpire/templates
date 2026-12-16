import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { WorkGrid } from "@/components/work/work-grid";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Case studies from our brand, product, and web projects, delivered for companies that want to lead, not follow.",
  alternates: { canonical: "/work/" },
};

export default function WorkPage() {
  return (
    <SiteShell>
      <div className="pt-32 pb-[var(--spacing-section)]">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          {/* Header */}
          <div className="mb-16 text-center md:text-left">
            <span
              className="text-[var(--accent-text)] text-[length:var(--fs-sm)] font-medium uppercase"
              style={{ letterSpacing: "var(--tracking-label)" }}
            >
              Selected Work
            </span>
            <h1
              className="mt-3 font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] max-w-2xl mx-auto md:mx-0"
              style={{
                fontSize: "var(--fs-4xl)",
                lineHeight: 0.95,
                letterSpacing: "var(--tracking-display)",
              }}
            >
              Projects that moved the needle.
            </h1>
            <p className="mt-5 text-[var(--text-secondary)] text-[length:var(--fs-lg)] max-w-xl mx-auto md:mx-0">
              Eight years of ambitious projects across brand, product, and motion.
            </p>
          </div>

          <WorkGrid />
        </div>
      </div>
    </SiteShell>
  );
}
