"use client";

import { motion } from "motion/react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CheckCircle2, Clock } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

const SERVICES = [
  { name: "API Gateway", status: "operational" },
  { name: "Campaign Engine", status: "operational" },
  { name: "Email Delivery", status: "operational" },
  { name: "Analytics Pipeline", status: "operational" },
  { name: "Audience Segmentation", status: "operational" },
  { name: "Dashboard & UI", status: "operational" },
  { name: "Webhook Delivery", status: "operational" },
  { name: "Integration Hub", status: "operational" },
];

const INCIDENTS: { date: string; title: string; status: string; duration: string }[] = [
  { date: "Mar 28, 2026", title: "Elevated API latency", status: "Resolved", duration: "12 min" },
  { date: "Mar 14, 2026", title: "Email delivery delays", status: "Resolved", duration: "34 min" },
  { date: "Feb 22, 2026", title: "Scheduled maintenance", status: "Completed", duration: "45 min" },
];

export default function StatusPage() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <section style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(2rem, 4vh, 4rem)" }}>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-(--primary)/10 px-4 py-2 mb-5">
                <span className="w-2.5 h-2.5 rounded-full bg-(--primary) animate-pulse" />
                <span className="text-sm font-semibold text-(--primary) dark:text-(--primary)">All systems operational</span>
              </div>
              <h1 className="font-display font-extrabold text-4xl lg:text-5xl text-(--fg) tracking-tight mb-3">
                System Status
              </h1>
              <p className="text-(--muted-fg)">Current status and uptime for all {SITE_CONFIG.name} services.</p>
            </motion.div>

            <div className="space-y-3 mb-4">
              {SERVICES.map((svc, i) => (
                <motion.div
                  key={svc.name}
                  initial={false}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                  className="flex items-center justify-between p-4 rounded-xl bg-(--card) border border-(--border) card-shadow"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 size={18} className="text-(--primary)" />
                    <span className="text-sm font-medium text-(--fg)">{svc.name}</span>
                  </div>
                  <span className="text-xs font-semibold text-(--primary) bg-(--primary)/10 px-2 py-0.5 rounded-md capitalize">{svc.status}</span>
                </motion.div>
              ))}
            </div>
            <p className="text-center text-xs text-(--muted-fg) mb-10">Last 90 days: operational</p>

            <h2 className="font-display font-bold text-xl text-(--fg) mb-4">Recent incidents</h2>
            <div className="space-y-3">
              {INCIDENTS.map((inc) => (
                <div key={inc.date + inc.title} className="p-4 rounded-xl bg-(--card) border border-(--border) card-shadow">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-bold text-(--fg)">{inc.title}</h3>
                    <span className="text-xs text-(--muted-fg)">{inc.date}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-(--muted-fg)">
                    <span className="font-semibold text-(--primary)">{inc.status}</span>
                    <span className="flex items-center gap-1"><Clock size={12} /> {inc.duration}</span>
                  </div>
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
