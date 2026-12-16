import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Get Started | Orbit",
};

const ONBOARDING_STEPS = [
  {
    step: "01",
    title: "Create your first project",
    description: "Projects group issues, sprints, and milestones. Start with your most active codebase.",
    cta: "New project",
    href: "/app/kanban/",
  },
  {
    step: "02",
    title: "Invite your team",
    description: "Collaborate in real time. Orbit works best when your whole team is in one place.",
    cta: "Invite members",
    href: "/app/settings/",
  },
  {
    step: "03",
    title: "Connect GitHub",
    description: "Link branches and PRs to issues. Zero context-switching, maximum visibility.",
    cta: "Set up integration",
    href: "/app/settings/",
  },
] as const;

export default function EmptyPage() {
  return (
    <AppShell>
      <div className="flex flex-col items-center justify-center text-center px-4 py-20 min-h-[70vh]">
        {/* Illustration */}
        <div className="mb-8 relative">
          <div className="absolute inset-0 rounded-full bg-[var(--brand-accent-glow)] blur-3xl opacity-20" />
          <svg
            width="80"
            height="80"
            viewBox="0 0 80 80"
            fill="none"
            className="relative"
            aria-hidden="true"
          >
            <circle cx="40" cy="40" r="36" stroke="var(--brand-accent-solid)" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.4" />
            <circle cx="40" cy="40" r="24" fill="var(--brand-accent-subtle)" />
            <path
              d="M28 40L36 48L52 34"
              stroke="var(--brand-accent-text)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-3">
          Welcome to Orbit
        </h1>
        <p className="text-sm text-[var(--text-secondary)] max-w-sm mb-8 leading-relaxed">
          Your workspace is ready. Create your first project and start shipping faster.
        </p>

        <div className="flex items-center gap-3 mb-14">
          <Button asChild>
            <Link href="/app/kanban/">Create project</Link>
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/app/">View demo workspace</Link>
          </Button>
        </div>

        {/* Onboarding steps */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl w-full text-left">
          {ONBOARDING_STEPS.map((step) => (
            <div
              key={step.step}
              className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5"
            >
              <span className="text-[10px] font-bold tracking-widest text-[var(--brand-accent-text)] mb-3 block">
                STEP {step.step}
              </span>
              <h2 className="text-xs font-semibold text-[var(--text-primary)] mb-2">{step.title}</h2>
              <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed mb-4">{step.description}</p>
              <Link
                href={step.href}
                className="text-[11px] text-[var(--brand-accent-text)] font-medium underline underline-offset-2"
              >
                {step.cta} →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
