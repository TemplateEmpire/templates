/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */
import type { Metadata } from "next";
import { Shield, Lock, FileCheck, Award, Eye, Server, Scale, Globe } from "lucide-react";
import Link from "next/link";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Compliance",
  description: `Learn how ${SITE_CONFIG.name} is designed to support your security and compliance requirements.`,
};

const CONTROLS = [
  {
    icon: Award,
    title: "Access controls",
    body: "Role-based permissions, single sign-on and multi-factor authentication, with least privilege as the default.",
  },
  {
    icon: Shield,
    title: "Card data handling",
    body: "Card numbers are tokenised, so the application never stores or displays a full number.",
  },
  {
    icon: FileCheck,
    title: "Security management",
    body: "Documented policies, regular risk reviews and a named owner for every control.",
  },
  {
    icon: Server,
    title: "Availability",
    body: "Daily backups, tested restores and monitoring on every service.",
  },
];

const FRAMEWORKS = [
  {
    icon: Globe,
    title: "GDPR",
    body: "Includes patterns for data minimisation, purpose limitation, right to erasure, data portability, and DPA agreements. EU data can be kept in the EU.",
  },
  {
    icon: Scale,
    title: "CCPA / CPRA",
    body: "Requests to access, delete or correct personal information, and to opt out of its sale or sharing, are handled from one place.",
  },
  {
    icon: Lock,
    title: "Bank Secrecy Act / AML",
    body: "Business checks, transaction monitoring and sanctions screening are built into onboarding and payments.",
  },
  {
    icon: Eye,
    title: "State money transmitter",
    body: "Availability by state depends on the licences held by the card issuer and payment partners.",
  },
];

const DATA_CONTROLS = [
  { title: "Encryption at rest", desc: "AES-256 for all data. Cardholder data uses HSM-backed tokenisation." },
  { title: "Encryption in transit", desc: "TLS 1.3 for all connections. Certificate pinning on mobile apps." },
  { title: "Access control", desc: "Role-based access with least privilege. MFA required for all employees." },
  { title: "Audit logging", desc: "Immutable audit trail for all data access. 7-year retention." },
  { title: "Pen testing", desc: "Regular external penetration tests by independent researchers. Bug bounty programme." },
  { title: "Incident response", desc: "24/7 on-call. Every incident has an owner and a written review." },
  { title: "Data residency", desc: "Choose US or EU storage when you create a workspace." },
  { title: "Business continuity", desc: "Multi-region failover. Recovery is tested every year." },
];

export default function CompliancePage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen pt-16">
        {/* Hero */}
        <section className="border-b border-border py-[clamp(4rem,8vh,6rem)] text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <Scale className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-foreground sm:text-5xl">Compliance</h1>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            {SITE_CONFIG.name} gives your finance and security teams the controls, records and
            documents they need for a review.
          </p>
        </section>

        {/* Controls */}
        <section className="py-16">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="mb-10 text-center text-2xl font-bold text-foreground">Core controls</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {CONTROLS.map((c) => (
                <Card key={c.title}>
                  <CardHeader className="pb-2">
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <c.icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-base">{c.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{c.body}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Regulatory frameworks */}
        <section className="border-t border-border bg-secondary/30 py-16">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="mb-10 text-center text-2xl font-bold text-foreground">Regulatory frameworks</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {FRAMEWORKS.map((f) => (
                <div key={f.title} className="flex gap-4 rounded-xl border border-border bg-card p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <f.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{f.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{f.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Data & security controls */}
        <section className="py-16">
          <div className="mx-auto max-w-4xl px-4">
            <h2 className="mb-10 text-center text-2xl font-bold text-foreground">Data &amp; security controls</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {DATA_CONTROLS.map((ctrl) => (
                <div key={ctrl.title} className="rounded-lg border border-border bg-card px-5 py-4">
                  <h3 className="text-sm font-semibold text-foreground">{ctrl.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{ctrl.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border py-16 text-center">
          <div className="mx-auto max-w-2xl px-4">
            <h2 className="text-2xl font-bold text-foreground">Need our compliance documentation?</h2>
            <p className="mt-4 text-muted-foreground">
              Policies, test summaries and a completed security questionnaire are available under NDA.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/contact/"><Button size="lg">Request documents</Button></Link>
              <Link href="/security/"><Button variant="outline" size="lg">Security overview</Button></Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
