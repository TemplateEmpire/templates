/* Server Component — was "use client" only to host motion-driven entry
   animations. All whileInView motion converted to CSS `animate-fade-up`
   utilities (see globals.css); per-card stagger driven by inline
   `animationDelay`. */
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Eye,
  GraduationCap,
  Heart,
  HeartPulse,
  MapPin,
  Palmtree,
  Rocket,
  Shield,
  Sparkles,
  Users,
} from "lucide-react";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";

/* ── Data ─────────────────────────────────────────────────────────── */

const OPEN_ROLES = [
  {
    title: "Senior Frontend Engineer",
    stack: "React / Next.js",
    location: "Remote, US",
    department: "Engineering",
  },
  {
    title: "Backend Engineer",
    stack: "Node.js / PostgreSQL",
    location: "Remote, US",
    department: "Engineering",
  },
  {
    title: "Product Designer",
    stack: "Design systems / prototyping",
    location: "Remote, US/EU",
    department: "Design",
  },
  {
    title: "Clinical Product Manager",
    stack: "Healthcare Domain",
    location: "San Francisco, CA",
    department: "Product",
  },
  {
    title: "DevOps / SRE Engineer",
    stack: "AWS / Kubernetes / Terraform",
    location: "Remote, US",
    department: "Engineering",
  },
  {
    title: "Customer Success Manager, Healthcare",
    stack: "Account Management",
    location: "Remote, US",
    department: "Customer Success",
  },
  {
    title: "Sales Engineer, Enterprise",
    stack: "Technical Sales",
    location: "New York, NY",
    department: "Sales",
  },
  {
    title: "QA Engineer, HIPAA Compliance",
    stack: "Security / Compliance Testing",
    location: "Remote, US",
    department: "Engineering",
  },
];

const VALUES = [
  {
    Icon: Heart,
    name: "Patient First",
    desc: "Every product decision starts with a single question: does this improve the patient experience?",
  },
  {
    Icon: Rocket,
    name: "Ship With Care",
    desc: "We move fast but never cut corners on security, compliance, or clinical accuracy. Speed without quality is reckless in healthcare.",
  },
  {
    Icon: Eye,
    name: "Radical Transparency",
    desc: "Open roadmap, honest post-mortems, and clear communication, with each other, with customers, and with patients.",
  },
  {
    Icon: Shield,
    name: "Own the Outcome",
    desc: "We don't hand off problems. Every team member has the autonomy and accountability to see their work through to measurable impact.",
  },
];

const BENEFITS = [
  { Icon: Sparkles, label: "Competitive salary + equity" },
  { Icon: MapPin, label: "Fully remote (US/EU)" },
  { Icon: HeartPulse, label: "Health, dental, and vision insurance" },
  { Icon: Palmtree, label: "Unlimited PTO" },
  { Icon: GraduationCap, label: "$2,000/yr learning budget" },
  { Icon: Users, label: "Quarterly team retreats" },
];

/* ── Page ─────────────────────────────────────────────────────────── */

export default function CareersPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* ── Hero ──────────────────────────────────────────────────── */}
        <section className="border-b border-border py-20 text-center sm:py-28">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="animate-fade-up">
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                {OPEN_ROLES.length} open positions
              </span>
              <h1 className="mb-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                Join the Team Reinventing
                <br />
                <span className="text-primary">Healthcare Software</span>
              </h1>
              <p className="mx-auto max-w-xl text-lg text-muted-foreground">
                We believe every patient deserves a modern, accessible healthcare
                experience, and every provider deserves tools that respect their time.
              </p>
            </div>
          </div>
        </section>

        {/* ── Values ────────────────────────────────────────────────── */}
        <section className="section-offscreen py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">Our values</h2>
              <p className="mx-auto max-w-lg text-muted-foreground">
                Four principles that guide how we build, ship, and support.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              {VALUES.map((v, i) => (
                <div
                  key={v.name}
                  className="animate-fade-up rounded-2xl border border-border bg-card p-8"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <v.Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  </div>
                  <h3 className="mb-2 text-lg font-bold text-foreground">{v.name}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{v.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Open Positions ────────────────────────────────────────── */}
        <section className="section-offscreen bg-muted/50 py-16 sm:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">Open positions</h2>
              <p className="mx-auto max-w-lg text-muted-foreground">
                We&rsquo;re hiring across engineering, design, product, and go-to-market.
                All roles include equity and full benefits.
              </p>
            </div>

            <div className="space-y-3">
              {OPEN_ROLES.map((role, i) => (
                <a
                  key={role.title}
                  href="/contact/"
                  className="animate-fade-up group flex items-center justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-foreground group-hover:text-primary">
                      {role.title}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Briefcase className="h-3 w-3" aria-hidden="true" />
                        {role.department}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        {role.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3 w-3" aria-hidden="true" />
                        {role.stack}
                      </span>
                    </div>
                  </div>
                  <span className="ml-4 text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                    Apply
                    <ArrowRight className="ml-1 inline h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ── Benefits ──────────────────────────────────────────────── */}
        <section className="section-offscreen py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up mb-12 text-center">
              <h2 className="mb-3 text-3xl font-bold text-foreground">Benefits &amp; perks</h2>
              <p className="mx-auto max-w-lg text-muted-foreground">
                We take care of our team so they can take care of the mission.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {BENEFITS.map((b, i) => (
                <div
                  key={b.label}
                  className="animate-fade-up flex items-center gap-4 rounded-xl border border-border bg-card p-5"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <b.Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                  </div>
                  <span className="text-sm font-medium text-foreground">{b.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ───────────────────────────────────────────────────── */}
        <section className="section-offscreen border-t border-border bg-muted/50 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
            <div className="animate-fade-up">
              <HeartPulse className="mx-auto mb-4 h-8 w-8 text-primary" aria-hidden="true" />
              <h2 className="mb-3 text-3xl font-bold text-foreground">
                Don&rsquo;t see your role?
              </h2>
              <p className="mx-auto mb-8 max-w-lg text-muted-foreground">
                We&rsquo;re always looking for talented people who are passionate about
                improving healthcare. Send us your resume and tell us how you&rsquo;d
                make an impact.
              </p>
              <a
                href="/contact/"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Get in Touch
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
