import { FeatureBento } from "./feature-bento";
import { HowItWorks } from "./how-it-works";
import { ScopeBreakdown } from "./scope-breakdown";
import { ComplianceBadges } from "./compliance-badges";
import { TestimonialsSection } from "./testimonials-section";
import { PricingSection } from "./pricing-section";
import { IntegrationLogos } from "./integration-logos";
import { CtaBanner } from "./cta-banner";

/**
 * Below-the-fold marketing sections.
 *
 * These render server-side so search-engine crawlers can index features /
 * pricing / testimonials in the initial HTML. Heavy interactive bits
 * (Three.js R3F globe, AmbientGlow WebGL, GSAP ScrollTriggers) are deferred
 * at the per-component level via internal `next/dynamic` `ssr: false` wraps
 * — those chunks still don't reach Lighthouse's no-scroll audit.
 *
 * Each section is wrapped in the `.section-offscreen` utility class (defined
 * in `globals.css`), which applies `content-visibility: auto` so the browser
 * skips paint / layout for off-screen sections until they scroll into view.
 * The shared utility keeps the `contain-intrinsic-size` tuning in one place.
 *
 * Prior versions of this file gated the entire subtree behind a scroll /
 * pointer trigger with `ssr: false`. That stripped marketing copy from the
 * exported HTML, weakening SEO for the homepage.
 */
export function BelowFoldSections() {
  return (
    <>
      <div className="section-offscreen"><IntegrationLogos /></div>
      <div className="section-offscreen"><ScopeBreakdown /></div>
      <div className="section-offscreen"><FeatureBento /></div>
      <div className="section-offscreen"><HowItWorks /></div>
      <div className="section-offscreen"><ComplianceBadges /></div>
      <div className="section-offscreen"><TestimonialsSection /></div>
      <div className="section-offscreen"><PricingSection /></div>
      <div className="section-offscreen"><CtaBanner /></div>
    </>
  );
}
