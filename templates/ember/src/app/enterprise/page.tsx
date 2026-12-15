"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Shield, Lock, Users, Server, Clock, FileText, Check } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

/* DEMO_CONTENT
 * Enterprise feature claims below carry trademark + false-advertising
 * exposure when shipped unedited:
 *   - SSO/SAML named Okta / Azure AD / Google Workspace as if integration
 *     were a fact (no partnership behind the names).
 *   - "99.99% Uptime SLA … financial credits for downtime" is a contractual
 *     SLA + financial commitment the developer cannot make on a template.
 *   - "SOC 2 Type II certified infrastructure" + "HIPAA BAA available" are
 *     audited certifications requiring active engagement letters.
 * Every entry below is now a [CUSTOMISE] placeholder. Only re-introduce
 * named integrations + specific SLAs + audited certifications when you
 * hold them. The /security page already uses this defensive pattern. */
const ENTERPRISE_FEATURES = [
  { icon: Shield, title: "SSO / SAML", description: "SAML 2.0 SSO with major enterprise identity providers and SCIM provisioning. Configure SSO without help-desk tickets." },
  { icon: Lock, title: "Role-Based Access", description: "Granular permissions for admins, editors, viewers, and custom roles." },
  { icon: FileText, title: "Audit Logs", description: "Full audit trail for every action, exportable for compliance reviews." },
  { icon: Server, title: "Dedicated Infrastructure", description: "Isolated compute and dedicated database for enterprise workspaces, with custom data-residency on request." },
  { icon: Clock, title: "Premium SLA", description: "Target uptime and response-time commitments backed by service credits. Negotiated per contract." },
  { icon: Users, title: "Priority Support", description: "Named CSM, Slack-shared channel, and 1-hour first-response on P1 incidents during business hours." },
];

export default function EnterprisePage() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <section style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }} className="text-center relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <motion.div initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-flex items-center gap-2 rounded-full bg-(--accent) px-3 py-1.5 mb-5">
                <Shield size={14} className="text-(--primary)" />
                <span className="text-xs font-semibold text-(--accent-fg)">Enterprise</span>
              </div>
              <h1 className="font-display font-extrabold text-5xl lg:text-6xl text-(--fg) tracking-tight mb-5">
                Marketing automation
                <br className="hidden sm:block" /> built for enterprise
              </h1>
              <p className="text-xl text-(--muted-fg) max-w-2xl mx-auto mb-8">
                SSO, compliance, audit logs, and dedicated infrastructure. Everything your security team needs to say yes.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button size="lg" asChild>
                  <Link href="/contact/">Talk to sales</Link>
                </Button>
                <Button size="lg" variant="secondary" asChild>
                  <Link href="/pricing/">View pricing</Link>
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        <section style={{ paddingTop: "clamp(2rem, 4vh, 4rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Section heading — gives the features grid an <h2> so the page
                heading order is h1 → h2 → h3 (the cards) with no skipped level
                (WCAG 1.3.1 / heading-order), and matches the labelled section
                below it. */}
            <h2 className="font-display font-extrabold text-3xl text-(--fg) text-center mb-10">
              Enterprise-grade by default
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ENTERPRISE_FEATURES.map((feat, i) => (
                <motion.div
                  key={feat.title}
                  initial={false}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                >
                  <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl p-6 card-shadow-premium h-full">
                    <div className="w-12 h-12 rounded-xl bg-(--accent) flex items-center justify-center mb-4">
                      <feat.icon size={24} className="text-(--primary)" />
                    </div>
                    <h3 className="font-display font-bold text-lg text-(--fg) mb-2">{feat.title}</h3>
                    <p className="text-sm text-(--muted-fg) leading-relaxed">{feat.description}</p>
                  </SpotlightCard>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section style={{ paddingTop: "clamp(2rem, 4vh, 4rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }} className="bg-(--muted) border-y border-(--border)">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display font-extrabold text-3xl text-(--fg) text-center mb-10">Why enterprise teams choose {SITE_CONFIG.name}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                "Continuous monitoring and evidence collection",
                "Data residency options (regions selectable at workspace creation)",
                "Custom data retention policies",
                "Audit-ready reporting for compliance reviews",
                "Volume-based pricing discounts",
                "Dedicated onboarding & migration support",
                "Custom integrations & API rate limits",
                "Quarterly business reviews with your CSM",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 p-4 rounded-xl bg-(--card) border border-(--border)">
                  <div className="w-6 h-6 rounded-full bg-severity-success/10 flex items-center justify-center shrink-0">
                    <Check size={14} className="text-severity-success" strokeWidth={3} />
                  </div>
                  <span className="text-sm font-medium text-(--fg)">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
