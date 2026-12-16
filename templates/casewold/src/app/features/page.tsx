/* DEMO_CONTENT
 * Features page — replace copy before publishing.
 */
import {
  Briefcase,
  Clock,
  FolderOpen,
  Users,
  CalendarDays,
  BarChart3,
  ShieldCheck,
  Bell,
  FileText,
  Lock,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Cta } from "@/components/sections/cta";
import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Features: Legal Practice Management",
  description:
    "Matter tracking, time billing, document vault, conflict checking, and more. Everything a modern law firm needs in one platform.",
};

const FEATURE_GROUPS = [
  {
    label: "Matter Management",
    icon: Briefcase,
    headline: "Every matter, on time",
    description:
      "Kanban pipeline with deadline countdown badges keeps your whole team aligned. Custom matter types for litigation, corporate, IP, family law, and more.",
    points: [
      "Conflict-of-interest check on intake",
      "Deadline countdown badges with advance alerts",
      "Custom fields per practice area",
      "Matter-linked documents, time, and contacts",
      "Status pipeline: Intake → Active → Review → Closed",
    ],
    reverse: false,
  },
  {
    label: "Time & Billing",
    icon: Clock,
    headline: "Capture every billable minute",
    description:
      "One-click running timer stays linked to the open matter. Generate LEDES or PDF invoices. Track outstanding amounts at a glance.",
    points: [
      "Running timer with UTBMS task codes",
      "Daily log and weekly hours summary",
      "LEDES 1998B / 2000 and PDF invoice export",
      "Invoice reminders and payment tracking",
      "Realisation rate and effective hourly rate",
    ],
    reverse: true,
  },
  {
    label: "Document Vault",
    icon: FolderOpen,
    headline: "Version-controlled document storage",
    description:
      "Upload files linked to matters. Version history so you always know what changed and when. Search files by name across your matter vault.",
    points: [
      "Upload files, any file type",
      "Version history",
      "Search files by name",
      "Matter-linked file organisation",
    ],
    reverse: false,
  },
  {
    label: "Client & Contacts",
    icon: Users,
    headline: "Know your clients, grow your firm",
    description:
      "Complete client directory with relationship notes, matter history, and conflict tracking. See every matter linked to a contact in one view.",
    points: [
      "Relationship notes and matter history",
      "Conflict history across all matters",
      "Matter count per client",
    ],
    reverse: true,
  },
  {
    label: "Calendar",
    icon: CalendarDays,
    headline: "Never miss a court date",
    description:
      "Deadlines, hearings, and court dates visible by matter type. Month, week, and day views with advance deadline reminders.",
    points: [
      "Court date and hearing tracking",
      "Statute of limitations alerts",
      "Matter-linked calendar events",
      "Month / week / day views",
    ],
    reverse: false,
  },
  {
    label: "Reports",
    icon: BarChart3,
    headline: "Understand where your firm stands",
    description:
      "Revenue by client and matter type, utilisation gauge, realisation rate, and matter P&L. Know which work is profitable before taking it on.",
    points: [
      "Revenue and billing trends",
      "Utilisation by timekeeper",
      "Matter profitability (P&L)",
    ],
    reverse: true,
  },
];

const EXTRAS = [
  { icon: ShieldCheck, title: "Conflict Checking", description: "Conflict-of-interest checks before every matter intake." },
  { icon: Bell, title: "Deadline Alerts", description: "Configurable advance notices for every important date." },
  { icon: FileText, title: "LEDES Export", description: "Industry-standard billing format accepted by major corporate clients." },
  { icon: Lock, title: "AES-256 Encryption", description: "All client data encrypted at rest and in transit." },
];

export default function FeaturesPage() {
  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">
      <Navbar />

      {/* Hero */}
      <section className="relative px-6 pt-32 pb-20">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="hidden dark:block h-full w-full">
            <AmbientGlow centre={[0.5, 0.3]} radius={[0.6, 0.4]} intensity={0.15} />
          </div>
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Features
          </p>
          <h1
            className="mb-6 font-display font-normal tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(2.2rem, 4vw + 1rem, 4rem)" }}
          >
            Built for how law firms{" "}
            <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
              actually work
            </span>
          </h1>
          <p className="text-(--text-secondary)" style={{ fontSize: "clamp(1rem, 1.5vw + 0.4rem, 1.2rem)" }}>
            Every feature in {SITE_CONFIG.name} is designed around the real workflows of practising
            lawyers, not the assumptions of software developers.
          </p>
        </div>
      </section>

      {/* Feature groups */}
      <div className="mx-auto max-w-6xl px-6" style={{ paddingBottom: "clamp(4rem, 8vh, 8rem)" }}>
        {FEATURE_GROUPS.map((group, i) => {
          const Icon = group.icon;
          return (
            <div
              key={group.label}
              className={`mb-24 grid gap-12 md:grid-cols-2 md:gap-20 items-center ${group.reverse ? "md:[direction:rtl]" : ""}`}
            >
              <div className={group.reverse ? "[direction:ltr]" : ""}>
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-(--brand-accent)/20 bg-(--brand-accent)/8 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-(--brand-accent-text)">
                  <Icon className="h-3 w-3" aria-hidden="true" />
                  {group.label}
                </div>
                <h2
                  className="mb-4 font-display font-normal tracking-tight text-(--text-primary)"
                  style={{ fontSize: "clamp(1.5rem, 2.5vw + 0.5rem, 2.25rem)" }}
                >
                  {group.headline}
                </h2>
                <p className="mb-6 text-(--text-secondary) leading-relaxed">{group.description}</p>
                <ul className="flex flex-col gap-3">
                  {group.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5 text-sm text-(--text-secondary)">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ background: "var(--brand-accent)" }}
                        aria-hidden="true"
                      />
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Visual mockup panel */}
              <div className={`rounded-2xl border border-tint/6 bg-(--bg-surface) p-6 ${group.reverse ? "[direction:ltr]" : ""}`}>
                <div className="flex items-center gap-2 mb-4">
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-lg"
                    style={{ background: "color-mix(in oklch, var(--brand-accent) 15%, transparent)", border: "1px solid var(--brand-accent)" }}
                  >
                    <Icon className="h-4 w-4" style={{ color: "var(--brand-accent-text)" }} aria-hidden="true" />
                  </div>
                  <span className="text-sm font-semibold text-(--text-primary)">{group.label}</span>
                </div>
                {/* Feature number indicator */}
                <div className="rounded-xl border border-tint/5 bg-(--bg-deep) p-4">
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    {[0, 1, 2].map((j) => (
                      <div
                        key={j}
                        className="rounded-lg border border-tint/5 p-3"
                        style={{ background: j === 0 ? "color-mix(in oklch, var(--brand-accent) 8%, transparent)" : "transparent" }}
                      >
                        <div
                          className="h-2 rounded-full mb-2 w-full"
                          style={{ background: j === 0 ? "color-mix(in oklch, var(--brand-accent) 40%, transparent)" : "color-mix(in oklch, var(--text-tertiary) 20%, transparent)" }}
                        />
                        <div
                          className="h-1.5 rounded-full w-2/3"
                          style={{ background: "color-mix(in oklch, var(--text-tertiary) 15%, transparent)" }}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2">
                    {group.points.slice(0, 3).map((pt, j) => (
                      <div key={j} className="flex items-center gap-2 text-xs text-(--text-secondary)">
                        <div
                          className="h-4 w-4 shrink-0 rounded-full flex items-center justify-center"
                          style={{ background: "color-mix(in oklch, var(--brand-accent) 15%, transparent)" }}
                          aria-hidden="true"
                        >
                          <div
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ background: "var(--brand-accent)" }}
                          />
                        </div>
                        <span className="truncate">{pt}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-3 text-right">
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-(--brand-accent-text)">
                    Feature {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Extras grid */}
      <section
        className="px-6"
        style={{ paddingBottom: "clamp(4rem, 8vh, 8rem)" }}
        aria-labelledby="extras-heading"
      >
        <div className="mx-auto max-w-6xl">
          <h2
            id="extras-heading"
            className="mb-10 text-center font-display font-normal tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(1.5rem, 2.5vw + 0.5rem, 2.25rem)" }}
          >
            And much more
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {EXTRAS.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-tint/6 bg-(--bg-surface) p-6"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-(--brand-accent)/10 border border-(--brand-accent)/15">
                  <Icon className="h-5 w-5" style={{ color: "var(--brand-accent-text)" }} aria-hidden="true" />
                </div>
                <h3 className="mb-1 text-sm font-semibold text-(--text-primary)">{title}</h3>
                <p className="text-xs text-(--text-secondary) leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Cta />
      <Footer />
    </main>
  );
}
