import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Award, BarChart3, Plug, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  alternates: { canonical: "/solutions/universities/" },
  title: "University Solutions",
  description: "Ascend for higher education: micro-credentials, competency frameworks, and accreditation-ready reporting.",
};

const features = [
  { icon: Award, title: "Micro-Credentials", description: "Issue stackable micro-credentials that map to industry-recognised competency frameworks. Students build a skills portfolio alongside their degree." },
  { icon: BarChart3, title: "Accreditation Reporting", description: "Generate accreditation-ready reports on student learning outcomes, program effectiveness, and competency coverage." },
  { icon: Building2, title: "Multi-Department Support", description: "Faculties, departments, and research groups each get their own workspace with shared analytics rolling up to the provost." },
  { icon: Plug, title: "LMS Integration", description: "Native integration with Canvas, Blackboard, and Moodle via LTI 1.3. Import existing course structures in minutes." },
];

export default function UniversitiesPage() {
  return (
    <SiteShell>
      <section className="cv-auto bg-(--bg-base)" style={{ paddingTop: 'clamp(4rem, 8vh, 10rem)', paddingBottom: 'clamp(2rem, 4vh, 5rem)' }}>
        <div className="mx-auto max-w-3xl px-4 text-center">
          <Badge variant="blue" className="mb-4">
            <Building2 className="h-3 w-3 mr-1" aria-hidden />
            Higher Education
          </Badge>
          <h1 className="text-4xl font-bold text-(--text-primary) sm:text-5xl leading-tight">
            Skills-based credentials for the modern university
          </h1>
          <p className="mt-5 text-lg text-(--text-secondary) leading-relaxed">
            Complement traditional degrees with verified skill credentials that employers actually trust.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button asChild size="lg">
              <Link href="/register/">Request a demo <ArrowRight className="ml-2 h-4 w-4" aria-hidden /></Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="cv-auto bg-(--bg-base)" style={{ paddingTop: 'clamp(2rem, 4vh, 5rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 grid gap-6 sm:grid-cols-2">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="panel p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-(--brand-blue-muted) mb-4">
                  <Icon className="h-5 w-5 text-(--brand-blue)" aria-hidden />
                </div>
                <h3 className="text-base font-semibold text-(--text-primary) mb-2">{f.title}</h3>
                <p className="text-sm text-(--text-secondary) leading-relaxed">{f.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="cv-auto bg-(--bg-elevated)" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-2xl font-bold text-(--text-primary) mb-4">Built for every kind of campus</h2>
          <p className="text-lg text-(--text-secondary) mb-8">
            From community colleges to research universities, Ascend scales with your institution.
          </p>
          <Button asChild size="lg">
            <Link href="/register/">Get started <ArrowRight className="ml-2 h-4 w-4" aria-hidden /></Link>
          </Button>
        </div>
      </section>
    </SiteShell>
  );
}
