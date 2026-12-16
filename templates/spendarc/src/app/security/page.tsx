/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */
import type { Metadata } from "next";
import { Shield, Lock, Eye, Server, FileCheck, Award } from "lucide-react";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Security",
  description: `Learn how ${SITE_CONFIG.name} is designed to protect your financial data.`,
};
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const CERTS = [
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

const TECHNICAL = [
  { icon: Lock, title: "Encryption", body: "AES-256 at rest. TLS 1.3 in transit. All cardholder data is tokenised using Vault-backed HSMs." },
  { icon: Eye, title: "Zero-trust network", body: "Every internal service call is mutually authenticated with mTLS. No service trusts another by default." },
  { icon: Server, title: "Infrastructure", body: "Runs in more than one region, with automatic failover and daily backups." },
  { icon: Shield, title: "Pen testing", body: "Regular penetration tests by independent third-party researchers. Reports available under NDA." },
];

export default function SecurityPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen pt-20">
        {/* Hero */}
        <section className="border-b border-border py-20 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-foreground">Security at {SITE_CONFIG.name}</h1>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            We treat your financial data as a top priority. Security is not a feature. It&apos;s our foundation.
          </p>
        </section>

        {/* Controls */}
        <section className="mx-auto max-w-5xl px-4 py-16">
          <h2 className="mb-10 text-center text-2xl font-bold text-foreground">How your data is protected</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CERTS.map((cert) => (
              <Card key={cert.title}>
                <CardHeader className="pb-2">
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <cert.icon className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-base">{cert.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{cert.body}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Technical controls */}
        <section className="border-t border-border bg-secondary/30 py-16">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="mb-10 text-center text-2xl font-bold text-foreground">Technical controls</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {TECHNICAL.map((item) => (
                <div key={item.title} className="flex gap-4 rounded-xl border border-border bg-card p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <item.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{item.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Responsible disclosure */}
        <section className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h2 className="text-2xl font-bold text-foreground">Responsible disclosure</h2>
          <p className="mt-4 text-muted-foreground">
            Found a vulnerability? We appreciate responsible disclosure and offer a bug bounty programme for verified findings. Please contact{" "}
            <a href={`mailto:${SITE_CONFIG.email.security}`} className="text-primary underline">
              {SITE_CONFIG.email.security}
            </a>
            {" "}with full details. We reply to every report.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
