/**
 * Client names in two rows that scroll in opposite directions.
 */

import { CLIENT_NAMES } from "@/lib/site";
import { NameRibbon } from "@/components/ui/name-ribbon";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

export function ClientLogos() {
  return (
    <section
      className="py-16 border-y border-[var(--border-subtle)] bg-[var(--bg-base)] overflow-hidden"
      aria-label="Clients"
    >
      <RevealOnScroll variant="fade-in">
        <p
          className="text-center text-[var(--text-tertiary)] text-[length:var(--fs-sm)] font-medium uppercase mb-10"
          style={{ letterSpacing: "var(--tracking-label)" }}
        >
          Selected clients
        </p>
      </RevealOnScroll>

      <div className="relative overflow-hidden" aria-hidden="true">
        {/* Fade edges */}
        <div
          className="pointer-events-none absolute left-0 top-0 bottom-0 w-24 z-10"
          style={{ background: "linear-gradient(to right, var(--bg-base), transparent)" }}
        />
        <div
          className="pointer-events-none absolute right-0 top-0 bottom-0 w-24 z-10"
          style={{ background: "linear-gradient(to left, var(--bg-base), transparent)" }}
        />
        <div className="space-y-4">
          <NameRibbon names={CLIENT_NAMES} className="text-[var(--text-tertiary)] font-[family-name:var(--font-display)] font-semibold text-[length:var(--fs-md)]" />
          <NameRibbon names={[...CLIENT_NAMES].reverse()} reverse duration={60} className="text-[var(--text-tertiary)] font-[family-name:var(--font-display)] font-semibold text-[length:var(--fs-md)]" />
        </div>
      </div>
    </section>
  );
}
