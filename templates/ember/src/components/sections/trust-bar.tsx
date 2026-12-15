import { IntegrationLogos } from "@/components/sections/integration-logos";
import { SITE_CONFIG } from "@/config/site";

/* Trust bar — heading + a marquee of SVG wordmarks (IntegrationLogos).
 * Replaced the prior orphan-label METRICS row + GSAP ScrollVelocity text
 * marquee (2026-05-29): the wordmark row reads as real social proof and
 * the section is a static Server Component.
 *
 * One flat colour (--bg), no internal coral overlay and no bottom border —
 * the hero's coral atmosphere dissolves into this same --bg via the hero's
 * landing fade, so the two meet seamlessly with no cut-off horizontal lines. */
export function TrustBar() {
  return (
    <section
      className="relative cv-auto pt-10 pb-14 bg-(--bg)"
      aria-label="Trusted by companies"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <p className="text-center text-sm font-medium text-(--muted-fg)">
          Trusted by teams shipping with {SITE_CONFIG.name}
        </p>
      </div>
      <IntegrationLogos />
    </section>
  );
}
