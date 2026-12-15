"use client";

/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */
import { motion } from "motion/react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Shield, Lock, Eye, Server, FileText, Globe, Key, Database } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

const SECURITY_ITEMS = [
  { icon: Lock, title: "Encryption at Rest & in Transit", description: "All data is encrypted using AES-256 at rest and TLS 1.3 in transit. We never store unencrypted PII." },
  { icon: Shield, title: "Compliance-ready architecture", description: "Continuous monitoring and evidence collection built into the platform. Audit reports available under NDA for enterprise customers." },
  { icon: Key, title: "SSO & MFA", description: "SAML 2.0 SSO with major enterprise identity providers. FIDO2 hardware key and platform-passkey MFA support for all accounts." },
  { icon: Eye, title: "Penetration Testing", description: "Regular third-party penetration tests by independent accredited firms." },
  { icon: Database, title: "Data Residency", description: "Choose where your data lives, workspace-level region selection across our cloud hosting provider's North America, Europe, and Asia-Pacific regions." },
  { icon: FileText, title: "Audit Logs", description: "Immutable audit trail for every API call, login, and configuration change. Retained for 12 months." },
  { icon: Server, title: "Infrastructure Isolation", description: "Enterprise customers get dedicated infrastructure with no shared resources or noisy neighbors." },
  { icon: Globe, title: "GDPR & CCPA", description: "Designed to support GDPR, CCPA, and other data privacy regulations. DPA available on request." },
];

export default function SecurityPage() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <section style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(2rem, 4vh, 4rem)" }} className="text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div className="w-16 h-16 rounded-2xl bg-severity-success/10 flex items-center justify-center mx-auto mb-5">
                <Shield size={32} className="text-severity-success" />
              </div>
              <h1 className="font-display font-extrabold text-5xl lg:text-6xl text-(--fg) tracking-tight mb-5">
                Security first, always
              </h1>
              <p className="text-xl text-(--muted-fg) max-w-2xl mx-auto">
                Your data security is our top priority. {SITE_CONFIG.name} is built with enterprise-grade security at every layer.
              </p>
            </motion.div>
          </div>
        </section>

        <section style={{ paddingTop: "clamp(2rem, 4vh, 4rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {SECURITY_ITEMS.map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={false}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.06 }}
                >
                  <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl p-6 card-shadow-premium h-full flex gap-4">
                    <div className="w-10 h-10 rounded-xl bg-(--accent) flex items-center justify-center shrink-0">
                      <item.icon size={20} className="text-(--primary)" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-(--fg) mb-1">{item.title}</h3>
                      <p className="text-sm text-(--muted-fg) leading-relaxed">{item.description}</p>
                    </div>
                  </SpotlightCard>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
