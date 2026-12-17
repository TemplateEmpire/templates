import type { Metadata } from "next";
import Link from "next/link";
import { GraduationCap, BookOpen, BarChart3, Users, Shield, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  alternates: { canonical: "/solutions/k-12/" },
  title: "K-12 Solutions",
  description: "Ascend for K-12 schools: curriculum mapping, student progress, and standards-aligned assessments.",
};

const features = [
  { icon: BookOpen, title: "Curriculum Mapping", description: "Align courses to state and national standards. Track coverage across grade levels and subjects." },
  { icon: BarChart3, title: "Student Progress Dashboards", description: "Real-time visibility into individual and class-wide progress. Early warning system for struggling students." },
  { icon: Users, title: "Parent Portal", description: "Share student progress with parents through a branded portal. Automated progress reports every term." },
  { icon: Shield, title: "Student Data Privacy", description: "Built with COPPA and FERPA in mind. No ads, no tracking, no data sharing with third parties." },
];

const testimonial = {
  quote: "Ascend replaced three different tools for us. Teachers spend less time on admin and more time teaching.",
  name: "Dr. Maria Santos",
  role: "Superintendent, Westfield School District",
};

export default function K12Page() {
  return (
    <SiteShell>
      <section className="cv-auto bg-(--bg-base)" style={{ paddingTop: 'clamp(4rem, 8vh, 10rem)', paddingBottom: 'clamp(2rem, 4vh, 5rem)' }}>
        <div className="mx-auto max-w-3xl px-4 text-center">
          <Badge variant="emerald" className="mb-4">
            <GraduationCap className="h-3 w-3 mr-1" aria-hidden />
            K-12 Education
          </Badge>
          <h1 className="text-4xl font-bold text-(--text-primary) sm:text-5xl leading-tight">
            Skill-based learning for every student
          </h1>
          <p className="mt-5 text-lg text-(--text-secondary) leading-relaxed">
            Give teachers the tools to track, personalise, and report on student mastery, aligned to the standards that matter.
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

      <section className="cv-auto bg-(--bg-base)" style={{ paddingTop: 'clamp(2rem, 4vh, 5rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 grid gap-6 sm:grid-cols-2">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="panel p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-(--brand-indigo-muted) mb-4">
                  <Icon className="h-5 w-5 text-(--brand-accent-text)" aria-hidden />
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
          <blockquote className="text-lg text-(--text-secondary) italic leading-relaxed mb-5">
            &ldquo;{testimonial.quote}&rdquo;
          </blockquote>
          <p className="text-sm font-semibold text-(--text-primary)">{testimonial.name}</p>
          <p className="text-xs text-(--text-tertiary)">{testimonial.role}</p>
        </div>
      </section>
    </SiteShell>
  );
}
