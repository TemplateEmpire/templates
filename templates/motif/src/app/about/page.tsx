/* DEMO_CONTENT
 * Motif — About page.
 *
 * Fictional content in this file:
 *   - VALUES array (studio positioning)
 *   - AWARDS array (uses generic [Design award] placeholders)
 *   - Founders paragraph ("Lena Haupt and Marcus Webb")
 *   - TEAM + SITE.founded come from src/lib/site.ts
 *
 * BEFORE PUBLISHING: replace every entry above, and check that
 * DEMO_CONTENT.md's approved-placeholders table still matches the names
 * you end up using.
 */

import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { TEAM, SITE } from "@/lib/site";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "About",
  description: `Learn about ${SITE_CONFIG.name} Studio: who we are, what we value, and the team behind the work.`,
};

const VALUES = [
  {
    number: "01",
    title: "Craft over convenience",
    body: "Good enough isn't. We believe the details, the micro-interaction no one notices, the curve of a letter, the timing of a transition, add up to something people feel without knowing why.",
  },
  {
    number: "02",
    title: "Honest over agreeable",
    body: "Our job is to make things better, not to make clients feel good about things as they are. We ask hard questions early because it's cheaper for everyone.",
  },
  {
    number: "03",
    title: "Partnership over delivery",
    body: "We think in outcomes, not outputs. We're not a studio that disappears after handoff. We're invested in whether what we built actually worked.",
  },
  {
    number: "04",
    title: "Fewer things, done deeply",
    body: "We take on 6–8 projects per year because depth beats breadth. Every project gets our full attention, not a corner of it.",
  },
];

/* DEMO_CONTENT — All award records below are illustrative placeholders
 * using GENERIC award names. Do NOT replace these with the name of a
 * real award body (Awwwards, D&AD, FWA, CSS Design Awards, Webby, etc.)
 * unless you have actually won that award — several have trademark
 * enforcement. */
const AWARDS = [
  { year: "2025", award: "Sample design award: Site of the Month", project: "Vellichor" },
  { year: "2025", award: "Sample design award: Digital Design", project: "Aura" },
  { year: "2024", award: "Sample design award: Best Innovation", project: "Kinetic" },
  { year: "2024", award: "Sample design award: Site of the Day", project: "Vellichor" },
  { year: "2023", award: "Sample type award: Certificate of Excellence", project: "Sonder Studio" },
  { year: "2022", award: "Sample brand award: Digital Identity", project: "Helix Labs" },
];

export default function AboutPage() {
  return (
    <SiteShell>
      <div className="pt-32 pb-[var(--spacing-section)]">
        {/* Header */}
        <div className="mx-auto max-w-7xl px-5 md:px-8 mb-24">
          <div className="max-w-4xl text-center md:text-left mx-auto md:mx-0">
            <span
              className="text-[var(--accent-text)] text-[length:var(--fs-sm)] font-medium uppercase"
              style={{ letterSpacing: "var(--tracking-label)" }}
            >
              About
            </span>
            <h1
              className="mt-3 font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)]"
              style={{
                fontSize: "var(--fs-4xl)",
                lineHeight: 0.95,
                letterSpacing: "var(--tracking-display)",
              }}
            >
              A studio built on conviction.
            </h1>
            <p className="mt-7 text-[var(--text-secondary)] text-[length:var(--fs-lg)] leading-relaxed max-w-2xl mx-auto md:mx-0">
              {SITE_CONFIG.name} was founded in {SITE.founded} by Lena Haupt and Marcus Webb on a simple hypothesis: the best work happens when strategy, design, and engineering sit in the same studio.
            </p>
            <p className="mt-4 text-[var(--text-secondary)] text-[length:var(--fs-lg)] leading-relaxed max-w-2xl mx-auto md:mx-0">
              A small team in London, working with ambitious organisations across Europe and North America. We don&apos;t pitch, we don&apos;t roster. We take on a small number of projects each year and do them properly.
            </p>
          </div>
        </div>

        {/* Values */}
        <section className="bg-[var(--bg-deep)] py-20 mb-20" aria-labelledby="values-heading">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <h2
              id="values-heading"
              className="font-[family-name:var(--font-display)] font-bold text-[var(--text-primary)] text-[length:var(--fs-2xl)] mb-12"
              style={{ letterSpacing: "-0.03em" }}
            >
              What we believe
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden">
              {VALUES.map((v) => (
                <div
                  key={v.number}
                  className="bg-[var(--bg-deep)] p-8 hover:bg-[var(--bg-surface)] transition-colors"
                >
                  <p className="text-[var(--accent-text)] text-[length:var(--fs-sm)] font-semibold mb-3" aria-hidden="true">
                    {v.number}
                  </p>
                  <h3 className="font-[family-name:var(--font-display)] font-bold text-[var(--text-primary)] text-[length:var(--fs-lg)] mb-3">
                    {v.title}
                  </h3>
                  <p className="text-[var(--text-secondary)] text-[length:var(--fs-sm)] leading-relaxed">
                    {v.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="mx-auto max-w-7xl px-5 md:px-8 mb-24" aria-labelledby="team-heading">
          <h2
            id="team-heading"
            className="font-[family-name:var(--font-display)] font-bold text-[var(--text-primary)] text-[length:var(--fs-2xl)] mb-12"
            style={{ letterSpacing: "-0.03em" }}
          >
            The people
          </h2>
          <ul
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
            aria-label="Team members"
          >
            {TEAM.map((member) => (
              <li
                key={member.id}
                className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-6 hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <div
                  className="h-12 w-12 rounded-xl flex items-center justify-center font-bold text-[var(--accent-foreground)] mb-5 font-[family-name:var(--font-display)]"
                  style={{ backgroundColor: member.accentColor }}
                  aria-hidden="true"
                >
                  {member.initials}
                </div>
                <h3 className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] text-[length:var(--fs-base)] mb-1">
                  {member.name}
                </h3>
                <p className="text-[var(--accent-text)] text-[length:var(--fs-xs)] font-medium mb-3">
                  {member.role}
                </p>
                <p className="text-[var(--text-secondary)] text-[length:var(--fs-sm)] leading-relaxed">
                  {member.bio}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* Awards */}
        <section className="mx-auto max-w-7xl px-5 md:px-8" aria-labelledby="awards-heading">
          <h2
            id="awards-heading"
            className="font-[family-name:var(--font-display)] font-bold text-[var(--text-primary)] text-[length:var(--fs-2xl)] mb-10"
            style={{ letterSpacing: "-0.03em" }}
          >
            Recognition
          </h2>
          <ul className="flex flex-col" aria-label="Awards and recognition">
            {AWARDS.map((award, i) => (
              <li
                key={i}
                className="flex items-center gap-6 py-5 border-b border-[var(--border-subtle)] hover:border-[var(--accent-border)] group transition-colors"
              >
                <span className="text-[var(--text-tertiary)] text-[length:var(--fs-sm)] w-12 shrink-0">
                  {award.year}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[var(--text-primary)] text-[length:var(--fs-base)] font-medium group-hover:text-[var(--accent-text)] transition-colors">
                    {award.award}
                  </p>
                  <p className="text-[var(--text-secondary)] text-[length:var(--fs-sm)]">
                    {award.project}
                  </p>
                </div>
                <div
                  className="h-2 w-2 rounded-full shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ backgroundColor: "var(--accent)" }}
                  aria-hidden="true"
                />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </SiteShell>
  );
}
