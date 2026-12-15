/* DEMO_CONTENT */
/*
 * Figures below are illustrative product targets, not audited results.
 * Replace with your own before publishing. See DEMO_CONTENT.md.
 */
import { ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import { SUPPORTED_LANGUAGES } from "@/lib/supported-languages";

const STATS = [
  { value: "99.9%", label: "uptime target" },
  { value: `${SITE_CONFIG.marketing.integrationsCount}+`, label: "integrations" },
  { value: String(SUPPORTED_LANGUAGES.length), label: "languages" },
] as const;

/**
 * Credibility furniture directly under the hero.
 *
 * The reference cohort all place proof here rather than making the visitor
 * scroll for it: a compact row of figures plus the security posture, before any
 * feature copy. This is the enterprise-appeal gap the design critique found, and
 * it is furniture rather than effect, so it does not reintroduce motion.
 *
 * On the claims themselves: the critique asked for SOC 2 Type II and ISO 27001
 * chips, and this deliberately does not ship them. `SITE_CONFIG.trustBadges`
 * records that its defaults are product-feature claims true of any HTTPS-hosted
 * app, and that real certification names go in "ONLY once you hold the
 * corresponding attestation". Putting SOC 2 in the default template would mean
 * every developer ships an unearned compliance claim, which is a legal problem for
 * them and not ours to create. The chips below are drawn from the sanctioned
 * list, and a developer who holds an attestation adds it in one place.
 */
export function TrustBand() {
  return (
    <section
      aria-label="Product assurances"
      className="border-y border-(--border-primary) px-6 py-8"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <dl className="grid grid-cols-3 gap-6 md:gap-10">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <dt className="sr-only">{stat.label}</dt>
              <dd>
                <span className="block font-display text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
                  {stat.value}
                </span>
                <span className="mt-1 block text-xs uppercase tracking-widest text-[var(--text-secondary)]">
                  {stat.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>

        <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {SITE_CONFIG.trustBadges.security.map((badge) => (
            <li
              key={badge}
              className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"
            >
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-[var(--text-secondary)]"
                aria-hidden="true"
              />
              {badge}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
