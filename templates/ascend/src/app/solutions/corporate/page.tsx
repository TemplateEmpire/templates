import type { Metadata } from "next";
import Link from "next/link";
import { Briefcase, Map, BarChart3, Shield, Plug, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  alternates: { canonical: "/solutions/corporate/" },
  title: "Corporate Training Solutions",
  description: "Ascend for enterprise L&D: skill gap analysis, compliance training, and measurable ROI.",
};

const features = [
  { icon: Map, title: "Skill Gap Analysis", description: "Map your workforce's competencies against role requirements. Prioritise training investment where it drives the most business impact." },
  { icon: BarChart3, title: "ROI Dashboards", description: "Connect learning outcomes to business metrics. Show your CFO exactly how training spend translates to productivity gains." },
  { icon: Shield, title: "Compliance Training", description: "Track mandatory training completion across regions. Automated reminders, audit trails, and compliance certificates." },
  { icon: Plug, title: "Enterprise Integrations", description: "SSO via SAML/OIDC, HRIS sync with Workday and BambooHR, Slack notifications, and a full REST API." },
];

const metrics = [
  { value: "1", label: "Matrix for every team" },
  { value: "4", label: "Skill levels per person" },
  { value: "14", label: "Day free trial" },
  { value: "24/7", label: "Self-paced access" },
];

export default function CorporatePage() {
  return (
    <SiteShell>
      <section className="cv-auto bg-(--bg-base)" style={{ paddingTop: 'clamp(4rem, 8vh, 10rem)', paddingBottom: 'clamp(2rem, 4vh, 5rem)' }}>
        <div className="mx-auto max-w-3xl px-4 text-center">
          <Badge variant="xp" className="mb-4">
            <Briefcase className="h-3 w-3 mr-1" aria-hidden />
            Corporate Training
          </Badge>
          <h1 className="text-4xl font-bold text-(--text-primary) sm:text-5xl leading-tight">
            Build the skills your business needs, fast
          </h1>
          <p className="mt-5 text-lg text-(--text-secondary) leading-relaxed">
            Close skill gaps before they become business risks. Ascend gives your L&D team the tools to deliver measurable outcomes.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button asChild size="lg">
              <Link href="/register/">Start free trial <ArrowRight className="ml-2 h-4 w-4" aria-hidden /></Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/pricing/">View pricing</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section className="cv-auto bg-(--bg-base)" style={{ paddingTop: 'clamp(1rem, 2vh, 3rem)', paddingBottom: 'clamp(2rem, 4vh, 5rem)' }}>
        <div className="mx-auto max-w-4xl px-4 sm:px-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {metrics.map((m) => (
            <div key={m.label} className="panel p-5 text-center">
              <p className="text-3xl font-extrabold text-(--brand-accent-text)">{m.value}</p>
              <p className="text-xs text-(--text-tertiary) mt-1">{m.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cv-auto bg-(--bg-elevated)" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 grid gap-6 sm:grid-cols-2">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="panel p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-(--brand-xp-muted) mb-4">
                  <Icon className="h-5 w-5 text-(--brand-xp)" aria-hidden />
                </div>
                <h3 className="text-base font-semibold text-(--text-primary) mb-2">{f.title}</h3>
                <p className="text-sm text-(--text-secondary) leading-relaxed">{f.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </SiteShell>
  );
}
