"use client";

/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */
import Link from "next/link";
import { motion } from "motion/react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Rocket, Building2, GraduationCap, ShoppingBag, Stethoscope, Briefcase, ArrowRight } from "lucide-react";

const SOLUTIONS = [
  {
    icon: Rocket,
    title: "For Startups",
    description: "Go from zero to revenue faster with built-in analytics, email campaigns, and growth workflows. No engineering overhead.",
    features: ["Onboarding email sequences", "Product-led growth funnels", "Usage-based billing integration"],
    color: "bg-(--primary)/10 text-(--primary)",
  },
  {
    icon: Building2,
    title: "For Agencies",
    description: "Manage multiple client accounts, white-label dashboards, and deliver campaign performance reports at scale.",
    features: ["Multi-tenant workspaces", "White-label reporting", "Client portal access"],
    color: "bg-(--severity-info)/10 text-(--severity-info)",
  },
  {
    icon: ShoppingBag,
    title: "For E-commerce",
    description: "Drive repeat purchases with lifecycle email flows, cart abandonment recovery, and revenue attribution dashboards.",
    features: ["Cart abandonment flows", "Revenue attribution", "Customer segmentation"],
    color: "bg-(--severity-error)/10 text-(--severity-error)",
  },
  {
    icon: GraduationCap,
    title: "For EdTech",
    description: "Engage learners with drip campaigns, progress-based automation, and enrollment funnel analytics.",
    features: ["Drip course campaigns", "Progress-based triggers", "Enrollment analytics"],
    color: "bg-severity-warning/10 text-severity-warning",
  },
  {
    icon: Stethoscope,
    title: "For Healthcare",
    description: "Marketing automation patterns for patient engagement, appointment reminders, and wellness campaigns, with the audit-ready reporting health systems need.",
    features: ["Audit-ready workflows", "Appointment reminders", "Patient engagement scoring"],
    color: "bg-severity-success/10 text-severity-success",
  },
  {
    icon: Briefcase,
    title: "For Enterprise",
    description: "Enterprise-grade SSO, role-based access, audit logs, and dedicated infrastructure for global teams.",
    features: ["SSO / SAML authentication", "Audit trail & compliance", "Dedicated infrastructure"],
    color: "bg-severity-info/10 text-severity-info",
  },
];

export default function SolutionsPage() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <section style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }} className="text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <h1 className="font-display font-extrabold text-5xl lg:text-6xl text-(--fg) tracking-tight mb-5">
                Solutions for every team
              </h1>
              <p className="text-xl text-(--muted-fg) max-w-2xl mx-auto mb-8">
                Purpose-built marketing automation and analytics for your industry. Same powerful platform, tailored to your workflow.
              </p>
            </motion.div>
          </div>
        </section>

        <section style={{ paddingTop: "clamp(1rem, 2vh, 3rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {SOLUTIONS.map((sol, i) => (
                <motion.div
                  key={sol.title}
                  initial={false}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                >
                  <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl p-6 card-shadow-premium h-full flex flex-col">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${sol.color}`}>
                      <sol.icon size={24} />
                    </div>
                    <h3 className="font-display font-bold text-xl text-(--fg) mb-2">{sol.title}</h3>
                    <p className="text-sm text-(--muted-fg) leading-relaxed mb-5 flex-1">{sol.description}</p>
                    <ul className="space-y-2 mb-6">
                      {sol.features.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-sm text-(--fg)">
                          <span className="w-1.5 h-1.5 rounded-full bg-(--primary) shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <Button variant="secondary" className="w-full" asChild>
                      <Link href="/contact/">
                        Learn more <ArrowRight size={16} />
                      </Link>
                    </Button>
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
