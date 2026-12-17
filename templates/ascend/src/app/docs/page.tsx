import type { Metadata } from "next";
import Link from "next/link";
import {
  Rocket,
  BookOpen,
  Video,
  Award,
  BarChart3,
  Plug,
  ArrowRight,
  FileText,
  Users,
  Shield,
} from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";

export const metadata: Metadata = {
  title: "Documentation",
  description:
    "Everything you need to get started with Ascend: guides, API reference, and integration docs.",
};

const DOC_SECTIONS = [
  {
    icon: Rocket,
    title: "Getting Started",
    description:
      "Create your organisation, invite your first team members, and launch your first learning path in under ten minutes.",
    topics: [
      "Quick-start guide",
      "Invite teammates",
      "Create a learning path",
    ],
  },
  {
    icon: BookOpen,
    title: "Course Builder",
    description:
      "Build courses with video, quizzes, exercises, and projects. Import SCORM/xAPI packages or create from scratch.",
    topics: [
      "Module types",
      "Quiz builder",
      "SCORM import",
    ],
  },
  {
    icon: Video,
    title: "Video Hosting",
    description:
      "Upload, transcode, and stream video content. Auto-generated captions, chapter markers, and adaptive bitrate.",
    topics: [
      "Upload & transcode",
      "Captions & chapters",
      "Player customisation",
    ],
  },
  {
    icon: Award,
    title: "Credentials",
    description:
      "Issue verified certificates, manage expiry, and let learners share achievements on LinkedIn with one click.",
    topics: [
      "Certificate templates",
      "Verification API",
      "LinkedIn sharing",
    ],
  },
  {
    icon: BarChart3,
    title: "Analytics & Reporting",
    description:
      "Engagement funnels, skill gap radar charts, department-level dashboards, and CSV/API export.",
    topics: [
      "Dashboard overview",
      "Custom reports",
      "Data export",
    ],
  },
  {
    icon: Plug,
    title: "API & Integrations",
    description:
      "RESTful API with full OpenAPI docs. Native sync with Slack, Workday, BambooHR, and SSO providers.",
    topics: [
      "REST API reference",
      "Webhooks",
      "SSO setup",
    ],
  },
  {
    icon: Users,
    title: "Team Management",
    description:
      "Organise departments, assign learning paths, track learner streaks, and manage at-risk alerts.",
    topics: [
      "Department setup",
      "Learning path assignment",
      "At-risk alerts",
    ],
  },
  {
    icon: Shield,
    title: "Security & Compliance",
    description:
      "Data protection tools for GDPR, COPPA, and FERPA. Data residency options, 2FA enforcement, and audit logs.",
    topics: [
      "Security overview",
      "Data residency",
      "Audit logs",
    ],
  },
];

const POPULAR_GUIDES = [
  {
    title: "Create your first learning path",
    description: "Go from zero to a structured skill development programme in under 15 minutes.",
    href: "/dashboard/course-builder/",
  },
  {
    title: "Set up skill gap assessments",
    description: "Map your team's competencies, identify gaps, and auto-assign courses to close them.",
    href: "/dashboard/skill-matrix/",
  },
  {
    title: "Connect your SSO provider",
    description: "Configure SAML or OIDC single sign-on so employees can log in with their work credentials.",
    href: "/dashboard/settings/",
  },
];

export default function DocsPage() {
  return (
    <SiteShell>
      {/* Hero */}
      <section className="cv-auto border-b border-(--border-default) bg-(--bg-base)" style={{ paddingTop: 'clamp(4rem, 8vh, 10rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-(--brand-indigo-muted)">
            <FileText className="h-8 w-8 text-(--brand-accent-text)" />
          </div>
          <h1 className="text-4xl font-bold text-(--text-primary) sm:text-5xl">Documentation</h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-(--text-secondary)">
            Everything you need to set up Ascend, build courses, and integrate with your existing tools.
          </p>
        </div>
      </section>

      {/* Documentation sections grid */}
      <section className="cv-auto bg-(--bg-base)" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {DOC_SECTIONS.map((section) => {
              const Icon = section.icon;
              return (
                <div
                  key={section.title}
                  className="group flex flex-col panel p-6 hover:shadow-md transition-shadow"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-(--brand-indigo-muted)">
                    <Icon className="h-5 w-5 text-(--brand-accent-text)" aria-hidden />
                  </div>
                  <h3 className="text-base font-semibold text-(--text-primary)">{section.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-(--text-secondary)">{section.description}</p>
                  <ul className="mt-4 space-y-2 border-t border-(--border-default) pt-4">
                    {section.topics.map((topic) => (
                      <li key={topic} className="flex items-center gap-2 text-sm text-(--text-secondary)">
                        <span className="h-1 w-1 shrink-0 rounded-full bg-(--brand-indigo)" aria-hidden />
                        {topic}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Popular guides */}
      <section className="cv-auto border-t border-(--border-default) bg-(--bg-elevated)" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-10 text-center text-2xl font-bold text-(--text-primary)">Popular guides</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {POPULAR_GUIDES.map((guide) => (
              <Link
                key={guide.title}
                href={guide.href}
                className="group flex h-full flex-col panel p-6 hover:shadow-md transition-shadow"
              >
                <h3 className="font-semibold text-(--text-primary) group-hover:text-(--brand-accent-text) transition-colors">
                  {guide.title}
                </h3>
                <p className="mt-2 flex-1 text-sm text-(--text-secondary)">{guide.description}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-(--brand-accent-text)">
                  Open the page
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
