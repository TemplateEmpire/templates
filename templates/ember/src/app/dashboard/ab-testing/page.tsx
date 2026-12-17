"use client";

import { motion } from "motion/react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Beaker, Trophy, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const TESTS = [
  {
    name: "Subject Line Test: Spring Launch",
    status: "completed",
    startDate: "Mar 25",
    endDate: "Apr 2",
    variants: [
      { label: "Variant A", subject: "Spring into savings: 30% off everything", openRate: 38.2, clickRate: 4.1, sends: 6420, winner: true },
      { label: "Variant B", subject: "Your exclusive spring offer is inside", openRate: 31.7, clickRate: 3.4, sends: 6418, winner: false },
    ],
    confidence: 97,
  },
  {
    name: "Send Time Test: Newsletter",
    status: "running",
    startDate: "Apr 5",
    endDate: "Apr 12",
    variants: [
      { label: "9:00 AM", subject: "Tuesday morning send", openRate: 42.1, clickRate: 5.2, sends: 3210, winner: false },
      { label: "2:00 PM", subject: "Tuesday afternoon send", openRate: 39.8, clickRate: 4.8, sends: 3208, winner: false },
    ],
    confidence: 68,
  },
  {
    name: "CTA Button Test: Onboarding",
    status: "draft",
    startDate: "-",
    endDate: "-",
    variants: [
      { label: "Variant A", subject: "\"Get Started Free\" button", openRate: 0, clickRate: 0, sends: 0, winner: false },
      { label: "Variant B", subject: "\"Try It Now\" button", openRate: 0, clickRate: 0, sends: 0, winner: false },
    ],
    confidence: 0,
  },
];

export default function AbTestingPage() {
  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-display font-bold text-(--fg) flex items-center gap-2">
            <Beaker size={20} className="text-(--primary)" /> A/B Testing
          </h2>
          <p className="text-sm text-(--muted-fg) mt-1">Test subject lines, send times, and content to optimize performance</p>
        </div>
        <Button size="sm"><Beaker size={14} /> New Test</Button>
      </div>

      <div className="space-y-6">
        {TESTS.map((test, i) => (
          <motion.div
            key={test.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
          >
            <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium overflow-hidden">
              <div className="p-5 md:p-6 border-b border-(--border)">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-(--fg) flex items-center gap-2">
                      {test.name}
                      <Badge variant={test.status === "completed" ? "success" : test.status === "running" ? "primary" : "secondary"}>
                        {test.status}
                      </Badge>
                    </h3>
                    <p className="text-xs text-(--muted-fg) mt-1 flex items-center gap-1">
                      <Clock size={12} /> {test.startDate} - {test.endDate}
                    </p>
                  </div>
                  {test.confidence > 0 && (
                    <div className="text-right">
                      <p className="text-xs text-(--muted-fg)">Confidence</p>
                      <p className={`text-lg font-display font-bold ${test.confidence >= 95 ? "text-(--primary)" : "text-(--accent-fg)"}`}>
                        {test.confidence}%
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-5 md:p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {test.variants.map((v) => (
                    <div
                      key={v.label}
                      className={`relative rounded-xl p-4 border ${v.winner ? "border-(--primary)/40 bg-(--primary)/5" : "border-(--border) bg-(--muted)/20"}`}
                    >
                      {v.winner && (
                        <div className="absolute -top-2.5 right-3">
                          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-(--primary) text-(--primary-fg) text-xs font-bold">
                            <Trophy size={10} /> Winner
                          </span>
                        </div>
                      )}
                      <h4 className="text-sm font-bold text-(--fg) mb-1">{v.label}</h4>
                      <p className="text-xs text-(--muted-fg) mb-3">{v.subject}</p>
                      {v.sends > 0 ? (
                        <div className="grid grid-cols-3 gap-3">
                          <div>
                            <p className="text-xs text-(--muted-fg)">Open Rate</p>
                            <p className="text-lg font-bold text-(--fg)">{v.openRate}%</p>
                          </div>
                          <div>
                            <p className="text-xs text-(--muted-fg)">Click Rate</p>
                            <p className="text-lg font-bold text-(--fg)">{v.clickRate}%</p>
                          </div>
                          <div>
                            <p className="text-xs text-(--muted-fg)">Sends</p>
                            <p className="text-lg font-bold text-(--fg)">{v.sends.toLocaleString("en-US")}</p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-(--muted-fg) italic">Not yet started</p>
                      )}
                    </div>
                  ))}
                </div>

                {test.status === "completed" && (
                  <div className="mt-4 pt-4 border-t border-(--border) flex items-center justify-between">
                    <p className="text-sm text-(--primary) font-semibold flex items-center gap-1">
                      <Trophy size={14} /> Variant A performed 20.5% better
                    </p>
                    <Button variant="secondary" size="sm">
                      Apply Winner <ArrowRight size={14} />
                    </Button>
                  </div>
                )}
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
