import type { Metadata } from "next";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SITE_CONFIG } from "@/config/site";
import { avatarGradient } from "@/lib/avatar-gradient-data";

export const metadata: Metadata = {
  title: "About",
  description: `Meet the team behind ${SITE_CONFIG.name}, building the next generation of B2B spend management.`,
};

/* DEMO_CONTENT: these people are invented. Replace them with your own team. */
const TEAM = [
  { name: "Maya Lindqvist", role: "CEO & Co-founder", initials: "ML", bio: "Started in finance operations and got tired of chasing receipts." },
  { name: "Tom Adeyemi", role: "CTO & Co-founder", initials: "TA", bio: "Builds payment systems and cares about clear audit trails." },
  { name: "Priya Raman", role: "Head of Finance", initials: "PR", bio: "Runs the month-end close that the product is designed around." },
  { name: "Jonas Weber", role: "Head of Security", initials: "JW", bio: "Looks after access, monitoring and incident response." },
  { name: "Elena Costa", role: "Legal & Compliance", initials: "EC", bio: "Keeps policies readable and up to date." },
  { name: "Sam Okafor", role: "Product Lead", initials: "SO", bio: "Turns feedback from finance teams into the roadmap." },
];

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="pt-16">
        {/* Hero */}
        <section className="py-[clamp(4rem,8vh,6rem)] text-center">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h1 className="font-sans text-4xl font-bold text-foreground sm:text-5xl">
              We believe finance teams deserve better tools
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              {SITE_CONFIG.name} was built by finance professionals and engineers who spent years frustrated
              by outdated expense management tools. We set out to build what we wished existed.
            </p>
          </div>
        </section>

        {/* Stats */}
        <section className="border-y border-border bg-card/50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
              {/* DEMO_CONTENT: replace each value with substantiable
                  numbers under FTC §5. Stats below are obvious-fake
                  placeholders so an unedited build is visibly demo-content
                  rather than plausibly-real. */}
              {[
                { value: "One", label: "Place for company spend" },
                { value: "Real time", label: "Transaction data" },
                { value: "Instant", label: "Virtual cards" },
                { value: "Two-way", label: "Accounting sync" },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="num text-3xl font-bold text-foreground sm:text-4xl">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Mission */}
        <section className="py-20">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-foreground">Our mission</h2>
            <p className="mt-4 text-muted-foreground">
              To give every finance team, from 5-person startups to global enterprises, the real-time visibility and control they need to make great financial decisions.
              No spreadsheets. No month-end surprises. Just clear, accurate data when you need it.
            </p>
          </div>
        </section>

        {/* Timeline */}
        <section className="border-t border-border py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-12 text-center text-2xl font-bold text-foreground">Our story</h2>
            <div className="relative border-l border-primary/30 pl-8 space-y-10">
              {[
                { year: "2022", title: "The idea", desc: "Two founders set out to make spend reports that nobody has to chase." },
                { year: "2023", title: "First version", desc: "Virtual cards and receipt matching launch to a small group of teams." },
                { year: "2024", title: "Accounting sync", desc: "Two-way sync with accounting software replaces manual exports." },
                { year: "2025", title: "Multi-currency", desc: "Ledgers, budgets and approvals work across currencies and entities." },
              ].map((item) => (
                <div key={item.year} className="relative">
                  <div className="absolute -left-[calc(2rem+5px)] h-2.5 w-2.5 rounded-full border-2 border-primary bg-background ring-4 ring-background" />
                  <div className="flex items-baseline gap-4">
                    <span className="shrink-0 text-xs font-bold uppercase tracking-widest text-primary">{item.year}</span>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="border-t border-border py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-12 text-center text-2xl font-bold text-foreground">Meet the team</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {TEAM.map((member) => (
                <div key={member.name} className="flex flex-col items-start gap-4 rounded-xl border border-border bg-card p-6">
                  <div
                    className="flex h-14 w-14 items-center justify-center rounded-xl text-lg font-bold text-white"
                    style={{
                      backgroundImage: avatarGradient(member.initials),
                    }}
                  >
                    {member.initials}
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">{member.name}</div>
                    <div className="text-sm font-medium text-primary">{member.role}</div>
                    <p className="mt-2 text-sm text-muted-foreground">{member.bio}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>
      <SiteFooter />
    </>
  );
}
