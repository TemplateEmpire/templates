/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */
import type { Metadata } from "next";
import { Building2, KeyRound, Shield, Globe, FileCheck, Headphones } from "lucide-react";
import Link from "next/link";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/solutions/enterprise/" },
  title: "For Enterprise",
  description: "Multi-entity management, SAML SSO, advanced compliance, and dedicated support for enterprises with complex financial operations.",
};

const FEATURES = [
  { icon: Building2, title: "Multi-entity management", body: "Manage subsidiaries, divisions, and international entities from one platform. Consolidated and entity-level reporting with inter-company eliminations." },
  { icon: KeyRound, title: "SAML SSO & SCIM", body: "Works with any SAML 2.0 identity provider. Auto-provision and de-provision users via SCIM." },
  { icon: Shield, title: "Advanced compliance", body: "Custom audit logs, data residency options and detailed access reviews." },
  { icon: Globe, title: "Global operations", body: "50+ currencies, multi-language support, and regional payment rails. Employees spend locally; treasury operates globally." },
  { icon: FileCheck, title: "Custom policies & controls", body: `Configurable spend policies, approval matrices, and segregation of duties. Map your existing finance controls into ${SITE_CONFIG.name}.` },
  { icon: Headphones, title: "Dedicated support", body: "Named account manager, priority engineering queue, and quarterly business reviews." },
];

export default function EnterprisePage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen pt-16">
        {/* Hero */}
        <section className="py-[clamp(4rem,8vh,6rem)] text-center">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <span className="mb-4 inline-block rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
              For Enterprise
            </span>
            <h1 className="font-sans text-4xl font-bold text-foreground sm:text-5xl">
              Enterprise-grade spend management
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Multi-entity, SSO, advanced compliance, and dedicated support, {SITE_CONFIG.name} meets the
              security, scale, and governance requirements of the world&apos;s largest organisations.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/contact/"><Button size="lg">Contact sales</Button></Link>
              <Link href="/security/"><Button variant="outline" size="lg">Security overview</Button></Link>
            </div>
          </div>
        </section>

        {/* Trust bar */}
        <section className="border-y border-border bg-card/50 py-10">
          <div className="mx-auto max-w-5xl px-4">
            <div className="flex flex-wrap items-center justify-center gap-4">
              {["SAML SSO", "SCIM", "Audit log", "Data residency", "Multi-entity"].map((c) => (
                <span key={c} className="rounded-full border border-border bg-background px-4 py-2 text-sm text-foreground">
                  {c}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-12 text-center text-2xl font-bold text-foreground">Enterprise capabilities</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <div key={f.title} className="rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <f.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">{f.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border bg-secondary/30 py-16 text-center">
          <div className="mx-auto max-w-2xl px-4">
            <h2 className="text-2xl font-bold text-foreground">Let&apos;s build your business case</h2>
            <p className="mt-4 text-muted-foreground">
              Our enterprise team will walk you through a custom demo, security review, and ROI analysis.
            </p>
            <div className="mt-6">
              <Link href="/contact/"><Button size="lg">Contact sales</Button></Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
