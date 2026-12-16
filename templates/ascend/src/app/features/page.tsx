import type { Metadata } from "next";
import Link from "next/link";
import {
  Map,
  BookOpen,
  Award,
  BarChart3,
  Users,
  Zap,
  Video,
  Brain,
  ShieldCheck,
  Plug,
  ArrowRight,
} from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Explore Ascend's full feature set, from AI-powered skill gap mapping to verified credentials and L&D analytics.",
};

const pillars = [
  {
    title: "Course Builder",
    description:
      "Create internal training content with a drag-and-drop builder. Add video lessons, quizzes, exercises, reading materials, and capstone projects. No code required.",
    icon: BookOpen,
    items: ["Drag-and-drop curriculum editor", "Video upload with auto-transcription", "Quiz builder with instant feedback", "SCORM / xAPI package import"],
  },
  {
    title: "Assessment Engine",
    description:
      "Build quizzes, exams, peer reviews, and project-based assessments. Get instant analytics on pass rates, score distributions, and knowledge gaps.",
    icon: ShieldCheck,
    items: ["Multiple question types", "Timed exams with proctoring", "Peer review workflows", "Auto-grading with explanations"],
  },
  {
    title: "Verified Credentials",
    description:
      "Issue certificates with a public link that anyone can check. Learners can share on LinkedIn with one click.",
    icon: Award,
    items: ["Customisable certificate templates", "Public verification link", "LinkedIn one-click share", "Credential expiry management"],
  },
  {
    title: "Video Hosting",
    description:
      "Upload, transcode, and deliver video content with adaptive bitrate streaming. Built-in chapter markers, captions, and speed controls.",
    icon: Video,
    items: ["Adaptive bitrate streaming", "Auto-generated captions", "Chapter markers and bookmarks", "Offline download (mobile)"],
  },
  {
    title: "L&D Analytics",
    description:
      "Real-time dashboards for completion rates, skill progression, engagement funnels, and ROI on learning investment.",
    icon: BarChart3,
    items: ["Engagement funnel tracking", "Skill gap radar charts", "Department-level reporting", "CSV and API export"],
  },
  {
    title: "AI-Powered Recommendations",
    description:
      "Machine learning algorithms analyse each learner's skill profile, career goals, and activity patterns to recommend the next best course.",
    icon: Brain,
    items: ["Personalised learning paths", "Skill gap prioritisation", "Career goal alignment", "Adaptive difficulty curves"],
  },
  {
    title: "Skill Gap Mapping",
    description:
      "Automatically assess your team's competencies against role requirements and industry benchmarks. Visualise gaps with heatmaps and radar charts.",
    icon: Map,
    items: ["Role-based skill frameworks", "Team heatmap visualisation", "Benchmark against industry", "Gap-to-course auto-mapping"],
  },
  {
    title: "Team Management",
    description:
      "Manage departments, assign learning paths, track streaks, and surface at-risk learners before they disengage.",
    icon: Users,
    items: ["Department organisation", "Learning path assignment", "At-risk learner alerts", "XP and streak gamification"],
  },
  {
    title: "Integrations",
    description:
      "Connect Ascend to your existing HR stack. Native integrations with Slack, Workday, BambooHR, and your SSO provider.",
    icon: Plug,
    items: ["SAML / OIDC SSO", "Slack notifications", "HRIS sync (Workday, BambooHR)", "REST API with full OpenAPI docs"],
  },
];

export default function FeaturesPage() {
  return (
    <SiteShell>
      {/* Hero */}
      <section className="cv-auto bg-(--bg-base)" style={{ paddingTop: 'clamp(4rem, 8vh, 10rem)', paddingBottom: 'clamp(2rem, 4vh, 5rem)' }}>
        <div className="mx-auto max-w-3xl px-4 text-center">
          <Badge variant="emerald" className="mb-4">Platform</Badge>
          <h1 className="text-4xl font-bold text-(--text-primary) sm:text-5xl leading-tight">
            Every tool your L&D team needs, in one platform
          </h1>
          <p className="mt-5 text-lg text-(--text-secondary) leading-relaxed max-w-2xl mx-auto">
            From skill gap identification to credential issuance, Ascend covers
            the full learning lifecycle so you can stop piecing together tools.
          </p>
        </div>
      </section>

      {/* Feature pillars */}
      <section className="cv-auto bg-(--bg-base)" style={{ paddingTop: 'clamp(2rem, 4vh, 5rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="panel p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-(--brand-indigo-muted) mb-4">
                    <Icon className="h-5 w-5 text-(--brand-accent-text)" aria-hidden />
                  </div>
                  <h3 className="text-base font-semibold text-(--text-primary) mb-2">{pillar.title}</h3>
                  <p className="text-sm text-(--text-secondary) leading-relaxed mb-4">{pillar.description}</p>
                  <ul className="space-y-1.5">
                    {pillar.items.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-xs text-(--text-tertiary)">
                        <Zap className="h-3 w-3 text-(--brand-accent-text) shrink-0" aria-hidden />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cv-auto bg-(--bg-elevated)" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-2xl font-bold text-(--text-primary) sm:text-3xl mb-4">
            See it in action
          </h2>
          <p className="text-lg text-(--text-secondary) mb-8">
            Start your 14-day free trial and explore every feature. No credit card required.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button asChild size="lg">
              <Link href="/register/">
                Start free trial <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/dashboard/">Explore demo</Link>
            </Button>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
