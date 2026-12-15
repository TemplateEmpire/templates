"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";

/* Logo marquee — inline SVG wordmarks (no asset pipeline). The marquee scroll
 * is the CSS `animate-marquee` utility on a two-copy row. A small pause/play
 * control (WCAG 2.2.2 Pause, Stop, Hide) lets users stop the motion even when
 * they haven't set the OS reduced-motion flag; reduced-motion stops it anyway
 * (globals.css). Ported from Forge's integration-logos pattern.
 *
 * DEMO_CONTENT — fictional brands. The first three (Growspark, Prism Analytics,
 * Kestrel Analytics) are Ember's canonical demo companies (also used in
 * testimonials + case-studies); the rest are generic placeholders. Replace
 * with real customer / partner wordmarks (with permission) before publishing.
 */
const LOGOS = [
  {
    name: "Growspark",
    wordmark: (
      <>
        <path d="M9 24V8l13 16V8" fill="none" stroke="currentColor" opacity="0.4" />
        <text x="32" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="16" fontWeight="700" letterSpacing="0.2">
          Growspark
        </text>
      </>
    ),
  },
  {
    name: "Prism Analytics",
    wordmark: (
      <>
        <circle cx="15" cy="16" r="7" opacity="0.22" />
        <circle cx="15" cy="16" r="3" opacity="0.45" />
        <text x="29" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="16" fontWeight="650">
          Prism
        </text>
      </>
    ),
  },
  {
    name: "Kestrel Analytics",
    wordmark: (
      <>
        <path d="M8 23 26 8M10 8l16 15" fill="none" stroke="currentColor" opacity="0.32" />
        <text x="34" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="15" fontStyle="italic" fontWeight="650">
          Kestrel
        </text>
      </>
    ),
  },
  {
    name: "Brightline",
    wordmark: (
      <>
        <path d="M9 16h12l4-8 4 8h12" fill="none" stroke="currentColor" opacity="0.4" />
        <text x="44" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="16" fontWeight="700">
          Brightline
        </text>
      </>
    ),
  },
  {
    name: "Foundry & Sons",
    wordmark: (
      <>
        <path d="M8 9h22M13 9v14h12V9" fill="none" stroke="currentColor" opacity="0.28" />
        <text x="40" y="21" stroke="none" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="14" fontWeight="800">
          FOUNDRY
        </text>
      </>
    ),
  },
  {
    name: "Marigold Co.",
    wordmark: (
      <>
        <path d="M16 6 24 16l-8 10-8-10 8-10Z" opacity="0.24" />
        <text x="34" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="17" fontWeight="600">
          Marigold
        </text>
      </>
    ),
  },
  {
    name: "Cascade",
    wordmark: (
      <>
        <path d="M10 23V9M16 23V5M22 23V12" fill="none" stroke="currentColor" opacity="0.38" />
        <text x="35" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="16" fontWeight="760" letterSpacing="0.3">
          Cascade
        </text>
      </>
    ),
  },
  {
    name: "Halcyon",
    wordmark: (
      <>
        <circle cx="15" cy="16" r="8" fill="none" stroke="currentColor" opacity="0.3" />
        <text x="30" y="21" stroke="none" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="14" fontWeight="700" letterSpacing="1.2">
          HALCYON
        </text>
      </>
    ),
  },
  {
    name: "Driftwood",
    wordmark: (
      <>
        <path d="M8 18c6-6 10 6 16 0s10 6 14 0" fill="none" stroke="currentColor" opacity="0.34" />
        <text x="44" y="22" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="16" fontWeight="600">
          Driftwood
        </text>
      </>
    ),
  },
] as const;

function LogoItem({ logo }: { logo: (typeof LOGOS)[number] }) {
  return (
    <div className="group flex shrink-0 items-center opacity-50 transition-opacity duration-300 hover:opacity-90">
      <svg
        viewBox="0 0 150 32"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
        className="h-7 w-auto text-(--fg)"
        role="img"
        aria-label={logo.name}
      >
        <title>{logo.name}</title>
        {logo.wordmark}
      </svg>
    </div>
  );
}

export function IntegrationLogos() {
  const [paused, setPaused] = useState(false);
  return (
    <div className="animate-fade-in">
      <div className="relative">
        {/* Edge-faded marquee. data-paused freezes the CSS animation
            (animation-play-state) via the rule in globals.css. */}
        <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div className="flex w-max items-center animate-marquee" data-paused={paused}>
            {[0, 1].map((copy) => (
              <div
                key={copy}
                className="flex shrink-0 items-center gap-10 px-5 md:gap-14"
                aria-hidden={copy === 1 ? "true" : undefined}
              >
                {LOGOS.map((logo) => (
                  <LogoItem key={`${logo.name}-${copy}`} logo={logo} />
                ))}
              </div>
            ))}
          </div>
        </div>
        {/* Pause/play control — sibling of the masked row so the edge mask
            doesn't fade the button itself. */}
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? "Play the logo marquee" : "Pause the logo marquee"}
          className="absolute right-2 top-1/2 z-10 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-(--border) bg-(--card)/80 text-(--muted-fg) backdrop-blur-sm transition-colors hover:text-(--fg) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring)"
        >
          {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
