"use client";

import { motion } from "motion/react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { MapPin, Clock, ArrowRight } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

const OPENINGS = [
  { title: "Senior Frontend Engineer", team: "Engineering", location: "Remote (US/EU)", type: "Full-time" },
  { title: "Marketing Automation Specialist", team: "Marketing", location: "San Francisco, CA", type: "Full-time" },
  { title: "Senior Backend Engineer", team: "Engineering", location: "Remote (US/EU)", type: "Full-time" },
  { title: "Product Designer", team: "Design", location: "New York, NY", type: "Full-time" },
  { title: "DevOps Engineer", team: "Infrastructure", location: "Remote (Global)", type: "Full-time" },
  { title: "Technical Writer", team: "Product", location: "Remote (US)", type: "Contract" },
];

const PERKS = [
  "Competitive salary + equity",
  "Unlimited PTO (we mean it)",
  "Remote-first culture",
  "Health, dental & vision (100% covered)",
  "$2,500 annual learning budget",
  "Latest MacBook Pro + peripherals",
  "Quarterly team offsites",
  "12 weeks paid parental leave",
];

export default function CareersPage() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <section style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(2rem, 4vh, 4rem)" }} className="text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <h1 className="font-display font-extrabold text-5xl lg:text-6xl text-(--fg) tracking-tight mb-5">
                Build the future of marketing
              </h1>
              <p className="text-xl text-(--muted-fg) max-w-2xl mx-auto">
                We are a team of 40 building the most powerful marketing automation platform for modern teams. Come join us.
              </p>
            </motion.div>
          </div>
        </section>

        <section style={{ paddingTop: "clamp(2rem, 4vh, 4rem)", paddingBottom: "clamp(2rem, 4vh, 4rem)" }} className="bg-(--muted) border-y border-(--border)">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display font-bold text-2xl text-(--fg) text-center mb-8">Why {SITE_CONFIG.name}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {PERKS.map((perk) => (
                <div key={perk} className="rounded-xl bg-(--card) border border-(--border) p-4 text-center">
                  <p className="text-sm font-medium text-(--fg)">{perk}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section style={{ paddingTop: "clamp(2rem, 4vh, 4rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display font-bold text-2xl text-(--fg) mb-6">Open positions</h2>
            <div className="space-y-4">
              {OPENINGS.map((job, i) => (
                <motion.div
                  key={job.title}
                  initial={false}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.06 }}
                >
                  <SpotlightCard className="bg-(--card) border border-(--border) rounded-xl p-5 card-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-display font-bold text-(--fg) mb-1">{job.title}</h3>
                      <div className="flex items-center gap-3 text-sm text-(--muted-fg)">
                        <span>{job.team}</span>
                        <span className="w-1 h-1 rounded-full bg-(--muted-fg)" />
                        <span className="flex items-center gap-1"><MapPin size={12} /> {job.location}</span>
                        <span className="w-1 h-1 rounded-full bg-(--muted-fg)" />
                        <span className="flex items-center gap-1"><Clock size={12} /> {job.type}</span>
                      </div>
                    </div>
                    <Button variant="secondary" className="shrink-0">
                      Apply <ArrowRight size={14} />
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
