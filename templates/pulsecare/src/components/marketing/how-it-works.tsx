/* Server Component — imports the client <RevealOnScroll> for entry
   animations. Desktop gets Motion `whileInView`, mobile keeps the CSS
   `animate-fade-up` utility path (see globals.css); per-card stagger is
   driven by the `delayMs` prop. */
import type { LucideIcon } from "lucide-react";
import { CheckCircle2, HeartPulse, Plug, UserPlus } from "lucide-react";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

interface StepDetail {
  label: string;
}

interface Step {
  number: number;
  icon: LucideIcon;
  title: string;
  description: string;
  badge: string;
  details: StepDetail[];
}

const STEPS: Step[] = [
  {
    number: 1,
    icon: Plug,
    title: "Connect your EHR",
    description:
      "Integrate with any HL7 FHIR-compatible EHR system in under 30 minutes using our certified connectors.",
    badge: "< 30 min setup",
    details: [
      { label: "HL7 FHIR R4 certified" },
      { label: "HL7 FHIR R4 compliant" },
      { label: "No IT department needed" },
      { label: "Zero-downtime migration" },
    ],
  },
  {
    number: 2,
    icon: UserPlus,
    title: "Invite your team",
    description:
      "Add providers, nurses, and admin staff with role-based access controls. Onboarding takes less than five minutes per person.",
    badge: "< 5 min per person",
    details: [
      { label: "Granular role permissions" },
      { label: "SSO & MFA included" },
      { label: "Bulk CSV import" },
      { label: "Audit trail from day one" },
    ],
  },
  {
    number: 3,
    icon: HeartPulse,
    title: "Start seeing patients",
    description:
      "Your portal is live. Patients can book, message, and share health data immediately. No app download required.",
    badge: "Live immediately",
    details: [
      { label: "Online booking & reminders" },
      { label: "Secure patient messaging" },
      { label: "Lab & Rx integrations" },
      { label: "Works on any device" },
    ],
  },
];

export function HowItWorks() {
  return (
    <section
      className="relative bg-background overflow-hidden section-offscreen"
      style={{ paddingTop: 'clamp(3rem, 8vh, 9rem)', paddingBottom: 'clamp(3rem, 8vh, 9rem)' }}
      aria-labelledby="how-it-works-heading"
    >
      {/* Radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 55% at 50% 50%, var(--glow-medium), transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <RevealOnScroll
          variant="fade-up"
          className="mx-auto max-w-2xl text-center"
          style={{ marginBottom: 'clamp(3rem, 8vh, 10rem)' }}
        >
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-primary">
            How it works
          </p>
          <h2
            id="how-it-works-heading"
            className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
            style={{ fontFamily: "var(--font-display, var(--font-sans))" }}
          >
            Up and running in minutes
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            No lengthy implementations. No IT department required. Just a clean,
            guided setup that respects your time.
          </p>
        </RevealOnScroll>

        {/* Steps */}
        <div className="flex flex-col gap-16 md:flex-row md:gap-8">
          {STEPS.map((step, index) => (
            <RevealOnScroll
              key={step.title}
              variant="fade-up"
              delayMs={index * 140}
              className="flex flex-1 flex-col items-center text-center"
            >
              {/* Circle + connector row */}
              <div className="relative flex w-full items-center justify-center" style={{ marginBottom: 'clamp(3rem, 8vh, 10rem)' }}>
                {index > 0 && (
                  <div className="hidden md:block flex-1 h-px bg-primary/30" aria-hidden="true" />
                )}

                <div className="relative z-10 shrink-0">
                  <div
                    className="absolute inset-0 rounded-full blur-xl"
                    style={{ backgroundColor: "var(--glow-pulse)", transform: "scale(1.6)" }}
                    aria-hidden="true"
                  />
                  <div
                    className="relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-primary bg-primary/10 text-2xl font-bold text-primary"
                    aria-label={`Step ${step.number}`}
                  >
                    {step.number}
                  </div>
                </div>

                {index < STEPS.length - 1 && (
                  <div className="hidden md:block flex-1 h-px bg-primary/30" aria-hidden="true" />
                )}
              </div>

              {/* Card */}
              <div className="glass-card w-full rounded-2xl p-6 flex flex-col items-center text-center">
                {/* Icon */}
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <step.icon className="h-7 w-7" aria-hidden="true" />
                </div>

                {/* Badge */}
                <span className="mb-4 inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  {step.badge}
                </span>

                {/* Title + description */}
                <h3 className="mb-3 text-xl font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>

                {/* Divider */}
                <div className="my-5 w-full border-t border-border" />

                {/* Detail checklist */}
                <ul className="flex flex-col gap-2.5 text-left w-fit mx-auto">
                  {step.details.map((d) => (
                    <li key={d.label} className="flex items-center gap-2.5">
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span className="text-sm text-muted-foreground">{d.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
