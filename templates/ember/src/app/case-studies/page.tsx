"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { BorderGlow } from "@/components/ui/border-glow";
import { ArrowRight, TrendingUp } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

/* DEMO_CONTENT
 * Case-study entries below are demo fixtures using the canonical
 * persona/company pool. They are NOT real customers — replace each entry
 * (or remove the page) before publishing. Publishing invented testimonials
 * or metrics attributed to named companies is deceptive-advertising risk
 * (FTC §5 / 16 CFR §255). */
const CASE_STUDIES = [
  {
    company: "Growspark",
    industry: "DTC commerce",
    logo: "GS",
    logoColor: "bg-(--primary)",
    headline: "Doubled re-engagement revenue in one quarter.",
    description: `${SITE_CONFIG.name} consolidated email, automation, and revenue attribution into one workspace, letting a four-person growth team retire three legacy tools.`,
    metrics: [
      { label: "Re-engagement revenue", before: "$18k/mo", after: "$51k/mo" },
      { label: "Time to launch a campaign", before: "3 days", after: "20 min" },
      { label: "Tools retired", before: "5", after: "1" },
    ],
    quote: `${SITE_CONFIG.name} is the first tool our marketing lead set up on day one and still uses every day. The attribution alone paid for the year.`,
    quotePerson: "Sarah Whitmore, VP Growth",
  },
  {
    company: "Prism Analytics",
    industry: "B2B SaaS",
    logo: "PA",
    logoColor: "bg-(--primary)",
    headline: "Cut campaign turnaround from a week to a morning.",
    description: `Engineering wanted out of the email-sending business. ${SITE_CONFIG.name}'s automations + segment builder gave marketing self-serve power without breaking deliverability.`,
    metrics: [
      { label: "Campaign turnaround", before: "5 days", after: "4 hours" },
      { label: "Engineer hours/month", before: "32 h", after: "2 h" },
      { label: "Email-program NPS", before: "+12", after: "+44" },
    ],
    quote: `We used to file Jira tickets to ship an email. Now our PMM ships three a week and the engineers don't even know.`,
    quotePerson: "Daniel Park, Head of Engineering",
  },
  {
    company: "Kestrel Analytics",
    industry: "Fintech",
    logo: "KA",
    logoColor: "bg-(--primary)",
    headline: "Lifted trial-to-paid by 38% with lifecycle automation.",
    description: `A six-step welcome sequence built in ${SITE_CONFIG.name} replaced an unmaintained custom job runner. Conversion lift compounded across three quarters.`,
    metrics: [
      { label: "Trial → paid conversion", before: "11.4%", after: "15.8%" },
      { label: "Activation rate (D7)", before: "32%", after: "61%" },
      { label: "Time to first value", before: "4.2 days", after: "0.8 days" },
    ],
    quote: `The lifecycle builder is the difference between a marketing tool and a growth engine. We finally have leverage on the funnel below sign-up.`,
    quotePerson: "Priya Nair, Director of Lifecycle",
  },
];

export default function CaseStudiesPage() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <section style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(2rem, 4vh, 4rem)" }} className="text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <h1 className="font-display font-extrabold text-5xl lg:text-6xl text-(--fg) tracking-tight mb-5">
                Stories from teams shipping with {SITE_CONFIG.name}.
              </h1>
              <p className="text-xl text-(--muted-fg) max-w-2xl mx-auto">
                Sample case studies. These companies, people and numbers are invented.
              </p>
            </motion.div>
          </div>
        </section>

        <section style={{ paddingTop: "clamp(2rem, 4vh, 4rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}>
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {CASE_STUDIES.map((cs, i) => (
              <motion.div
                key={i}
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
              >
                <BorderGlow borderRadius="1rem">
                  <div className="rounded-2xl bg-(--card) border border-(--border) card-shadow-premium overflow-hidden">
                    <div className="p-6 md:p-8 lg:p-10">
                      <div className="flex items-center gap-4 mb-6">
                        <div className={`w-12 h-12 rounded-xl ${cs.logoColor} flex items-center justify-center text-(--primary-fg) font-bold text-sm`}>
                          {cs.logo}
                        </div>
                        <div>
                          <h2 className="font-display font-bold text-lg text-(--fg)">{cs.company}</h2>
                          <p className="text-xs text-(--muted-fg)">{cs.industry}</p>
                        </div>
                      </div>

                      <h2 className="font-display font-extrabold text-2xl md:text-3xl text-(--fg) mb-4 flex items-center gap-3">
                        <TrendingUp size={24} className="text-severity-success shrink-0" />
                        {cs.headline}
                      </h2>
                      <p className="text-(--muted-fg) leading-relaxed mb-6">{cs.description}</p>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                        {cs.metrics.map((m, mi) => (
                          <div key={mi} className="rounded-xl bg-(--muted) p-4">
                            <p className="text-xs font-semibold text-(--muted-fg) mb-2">{m.label}</p>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-(--muted-fg) line-through">{m.before}</span>
                              <ArrowRight size={14} className="text-(--primary)" />
                              <span className="text-lg font-bold text-(--fg)">{m.after}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <blockquote className="border-l-2 border-(--primary) pl-4 py-2">
                        <p className="text-sm text-(--fg) italic leading-relaxed mb-2">&ldquo;{cs.quote}&rdquo;</p>
                        <p className="text-xs font-semibold text-(--muted-fg)">{cs.quotePerson}</p>
                      </blockquote>
                    </div>
                  </div>
                </BorderGlow>
              </motion.div>
            ))}
          </div>
        </section>

        <section style={{ paddingTop: "clamp(2rem, 4vh, 4rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }} className="text-center">
          <div className="max-w-xl mx-auto px-4">
            <h2 className="font-display font-bold text-2xl text-(--fg) mb-4">Ready to write your success story?</h2>
            <p className="text-(--muted-fg) mb-6">Join the teams already growing with {SITE_CONFIG.name}.</p>
            <Button size="lg" asChild>
              <Link href="/register/">Get started free</Link>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
