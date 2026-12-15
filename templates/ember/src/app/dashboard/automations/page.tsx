"use client";

import { motion } from "motion/react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Zap, Play, Pause, Clock, Users, Mail, Filter, ArrowRight, Plus, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

const AUTOMATIONS = [
  {
    name: "Welcome Sequence",
    trigger: "User signs up",
    status: "active",
    enrolled: "4,281",
    completionRate: "72%",
    steps: [
      { type: "email", label: "Welcome email", delay: "Immediate" },
      { type: "wait", label: "Wait", delay: "24 hours" },
      { type: "condition", label: "Completed onboarding?", delay: "Check" },
      { type: "email", label: "Setup nudge", delay: "If no" },
      { type: "email", label: "Feature highlight", delay: "48 hours" },
    ],
  },
  {
    name: "Cart Abandonment Recovery",
    trigger: "Cart abandoned > 1hr",
    status: "active",
    enrolled: "1,892",
    completionRate: "34%",
    steps: [
      { type: "email", label: "Reminder email", delay: "1 hour" },
      { type: "wait", label: "Wait", delay: "24 hours" },
      { type: "email", label: "Discount offer (10%)", delay: "If not purchased" },
    ],
  },
  {
    name: "Win-Back Campaign",
    trigger: "Inactive 30+ days",
    status: "paused",
    enrolled: "892",
    completionRate: "18%",
    steps: [
      { type: "email", label: "We miss you", delay: "Immediate" },
      { type: "wait", label: "Wait", delay: "7 days" },
      { type: "email", label: "Special offer", delay: "If no engagement" },
    ],
  },
];

function StepIcon({ type }: { type: string }) {
  if (type === "email") return <Mail size={14} className="text-(--primary)" />;
  if (type === "wait") return <Clock size={14} className="text-(--muted-fg)" />;
  if (type === "condition") return <Filter size={14} className="text-(--accent-fg)" />;
  return <Zap size={14} className="text-(--primary)" />;
}

export default function AutomationsPage() {
  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-display font-bold text-(--fg) flex items-center gap-2">
            <Zap size={20} className="text-(--primary)" /> Automation Workflows
          </h2>
          <p className="text-sm text-(--muted-fg) mt-1">Build trigger-based email sequences and lifecycle flows</p>
        </div>
        <Button size="sm">
          <Plus size={14} /> New Automation
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Active Automations", value: "2", color: "text-(--primary)" },
          { label: "Total Enrolled", value: "7,065", color: "text-(--primary)" },
          { label: "Avg. Completion", value: "41%", color: "text-(--primary)" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl bg-(--card) border border-(--border) p-4 card-shadow">
            <p className="text-xs font-semibold text-(--muted-fg) mb-1">{stat.label}</p>
            <p className={`text-2xl font-display font-extrabold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Automation list */}
      <div className="space-y-6">
        {AUTOMATIONS.map((auto, i) => (
          <motion.div
            key={auto.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
          >
            <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium overflow-hidden">
              <div className="p-5 md:p-6 border-b border-(--border) flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${auto.status === "active" ? "bg-(--primary)/10 text-(--primary)" : "bg-(--muted) text-(--muted-fg)"}`}>
                    <Zap size={20} />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-(--fg) flex items-center gap-2">
                      {auto.name}
                      {auto.status === "active" && <span className="w-2 h-2 rounded-full bg-(--primary) animate-pulse" />}
                    </h3>
                    <p className="text-xs text-(--muted-fg)">Trigger: {auto.trigger}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xs text-(--muted-fg)"><Users size={12} className="inline mr-1" />{auto.enrolled} enrolled</p>
                    <p className="text-xs text-(--muted-fg)">{auto.completionRate} completion</p>
                  </div>
                  <button
                    type="button"
                    aria-label={auto.status === "active" ? `Pause ${auto.name}` : `Resume ${auto.name}`}
                    className="w-9 h-9 flex items-center justify-center rounded-lg border border-(--border) text-(--muted-fg) hover:text-(--fg) hover:bg-(--muted) transition-colors"
                  >
                    {auto.status === "active" ? <Pause size={16} /> : <Play size={16} />}
                  </button>
                  <button
                    type="button"
                    aria-label={`More options for ${auto.name}`}
                    className="text-(--muted-fg) hover:text-(--fg) p-1"
                  >
                    <MoreHorizontal size={18} />
                  </button>
                </div>
              </div>
              <div className="p-5 md:p-6">
                <div className="flex items-center gap-2 overflow-x-auto pb-2">
                  {auto.steps.map((step, si) => (
                    <div key={si} className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-(--muted)/50 border border-(--border)">
                        <StepIcon type={step.type} />
                        <span className="text-xs font-medium text-(--fg)">{step.label}</span>
                      </div>
                      {si < auto.steps.length - 1 && (
                        <ArrowRight size={14} className="text-(--muted-fg) shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
