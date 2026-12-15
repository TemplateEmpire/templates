"use client";

import Link from "next/link";
import { Users, Zap, Globe, Shield } from "lucide-react";
import { MotionDiv, MotionSection } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

/* DEMO_CONTENT - fictional team and values. Replace with your real
 * leadership team and approved values copy before publishing. */
const TEAM = [
  {
    name: "Sarah Whitmore",
    role: "CEO & Co-founder",
    bio: "Previously led platform engineering at a startup. Built four developer tools before realising the same problems kept recurring.",
  },
  {
    name: "Daniel Park",
    role: "CTO & Co-founder",
    bio: "Distributed systems specialist. Spent six years on payments infrastructure before switching to APIs that do not lose money when they break.",
  },
  {
    name: "Priya Nair",
    role: "Head of Developer Relations",
    bio: "Maintainer of two popular open-source SDKs. Spends most days debugging in public so other developers do not have to.",
  },
  {
    name: "Marcus Reid",
    role: "Head of Design",
    bio: "Designed for three developer-tool companies before joining. Believes great DX starts with the empty state, not the happy path.",
  },
];

const VALUES = [
  {
    icon: Zap,
    title: "Developer-first",
    desc: "Every decision starts with: does this make the developer's life better?",
  },
  {
    icon: Shield,
    title: "Reliability is non-negotiable",
    desc: "99.95% uptime measured over the last 90 days, with a public status page and post-incident reviews on every Sev-1.", // DEMO_CONTENT: Replace with actual uptime metric
  },
  {
    icon: Globe,
    title: "Open by default",
    desc: "Open standards, open protocols, open source where we can.",
  },
  {
    icon: Users,
    title: "Small teams, big leverage",
    desc: "We stay lean. The best tools are built by teams who use them.",
  },
];

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <MotionSection
          variants={smoothStagger}
          initial="hidden"
          animate="visible"
          className="border-b border-[var(--border-primary)] bg-[var(--bg-base)] px-4 py-24 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-3xl">
            <MotionDiv variants={smoothFadeUp}>
              <p className="font-mono text-xs text-[var(--brand-accent)]">{"// about us"}</p>
              <h1 className="mt-3 text-4xl font-bold tracking-tight text-[var(--text-primary)]">
                Building the infrastructure layer for modern APIs
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-[var(--text-secondary)]">
                {/* DEMO_CONTENT */}
                Founded in 2022 by engineers tired of rebuilding the same API tooling at every company. We made it a product.
              </p>
            </MotionDiv>
          </div>
        </MotionSection>

        <section className="border-b border-[var(--border-primary)] bg-[var(--bg-surface)] px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <h2 className="mb-10 text-2xl font-semibold text-[var(--text-primary)]">What we believe</h2>
            <MotionDiv
              variants={smoothStagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid gap-6 sm:grid-cols-2"
            >
              {VALUES.map(({ icon: Icon, title, desc }) => (
                <MotionDiv
                  key={title}
                  variants={smoothFadeUp}
                  className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-base)] p-6"
                >
                  <Icon className="mb-3 h-5 w-5 text-[var(--brand-accent)]" />
                  <h3 className="font-semibold text-[var(--text-primary)]">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{desc}</p>
                </MotionDiv>
              ))}
            </MotionDiv>
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <h2 className="mb-10 text-2xl font-semibold text-[var(--text-primary)]">The team</h2>
            <MotionDiv
              variants={smoothStagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid gap-6 sm:grid-cols-2"
            >
              {TEAM.map((member) => (
                <MotionDiv
                  key={member.name}
                  variants={smoothFadeUp}
                  className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-6"
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--brand-accent)]/10 font-mono text-sm font-bold text-[var(--brand-accent)]">
                    {member.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <p className="font-semibold text-[var(--text-primary)]">{member.name}</p>
                  <p className="text-xs text-[var(--brand-accent)]">{member.role}</p>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{member.bio}</p>
                </MotionDiv>
              ))}
            </MotionDiv>
          </div>
        </section>

        <section className="border-t border-[var(--border-primary)] bg-[var(--bg-surface)] px-4 py-16 text-center sm:px-6 lg:px-8">
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">Want to build with us?</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            We&apos;re always looking for people who care deeply about developer tools.
          </p>
          <Link
            href="/careers/"
            className="mt-6 inline-flex items-center rounded-md bg-[var(--brand-accent)] px-5 py-2.5 text-sm font-medium text-[var(--bg-deep)] transition-opacity hover:opacity-90"
          >
            View open roles
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
