import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

interface Section {
  heading: string;
  body: React.ReactNode;
}

interface LegalPageProps {
  badge: string;
  title: string;
  lastUpdated: string;
  effective: string;
  intro: string;
  sections: Section[];
}

export function LegalPage({ badge, title, lastUpdated, effective, intro, sections }: LegalPageProps) {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen bg-background">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-10">
            <span className="inline-block bg-muted text-muted-foreground text-xs font-mono rounded-full px-3 py-1 mb-4">
              {badge}
            </span>
            <h1 className="text-3xl font-bold text-foreground mb-4">{title}</h1>
            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground font-mono">
              <span>Last updated: {lastUpdated}</span>
              <span>Effective: {effective}</span>
            </div>
            <div className="mt-6 h-px bg-gradient-to-r from-primary/40 via-border to-transparent" />
          </div>

          <p className="text-foreground leading-relaxed mb-10">{intro}</p>

          <div className="space-y-10">
            {sections.map((s, i) => (
              <section key={s.heading}>
                <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                  <span className="font-mono text-xs text-primary">{String(i + 1).padStart(2, "0")}</span>
                  {s.heading}
                </h2>
                <div className="text-foreground leading-relaxed space-y-3 text-sm">{s.body}</div>
              </section>
            ))}
          </div>

          <div className="mt-14 rounded-xl border border-border bg-card p-6">
            <div className="text-sm font-semibold text-foreground mb-1">Questions about this policy?</div>
            <p className="text-sm text-muted-foreground mb-3">
              Our legal and privacy team responds within 2 business days.
            </p>
            <Link href={`mailto:${SITE_CONFIG.email.legal}`}
              className="text-sm text-primary hover:text-primary/80 transition-colors font-medium"
            >
              {SITE_CONFIG.email.legal}
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
