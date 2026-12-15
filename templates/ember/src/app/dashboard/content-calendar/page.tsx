"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Calendar, Plus, Mail, MessageSquare, FileText, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const CALENDAR_EVENTS: Record<number, { title: string; type: string; time: string }[]> = {
  1: [{ title: "Blog: Email Trends 2026", type: "blog", time: "10:00 AM" }],
  3: [{ title: "Newsletter #47", type: "email", time: "9:00 AM" }, { title: "LinkedIn Post", type: "social", time: "2:00 PM" }],
  5: [{ title: "Webinar Promo", type: "email", time: "11:00 AM" }],
  8: [{ title: "Case Study: Growspark", type: "blog", time: "10:00 AM" }],
  10: [{ title: "Product Update Email", type: "email", time: "9:00 AM" }],
  12: [{ title: "Twitter Thread", type: "social", time: "3:00 PM" }],
  14: [{ title: "SEO Blog Post", type: "blog", time: "10:00 AM" }],
  15: [{ title: "Newsletter #48", type: "email", time: "9:00 AM" }],
  17: [{ title: "Instagram Carousel", type: "social", time: "1:00 PM" }],
  19: [{ title: "Whitepaper Launch", type: "blog", time: "10:00 AM" }],
  21: [{ title: "A/B Test Results Email", type: "email", time: "11:00 AM" }],
  24: [{ title: "Monthly Recap Blog", type: "blog", time: "10:00 AM" }],
  26: [{ title: "Partner Spotlight", type: "social", time: "2:00 PM" }],
  28: [{ title: "Q2 Campaign Kickoff", type: "email", time: "9:00 AM" }],
};

function EventIcon({ type }: { type: string }) {
  if (type === "email") return <Mail size={10} className="text-(--primary)" />;
  if (type === "social") return <MessageSquare size={10} className="text-(--primary)" />;
  if (type === "blog") return <FileText size={10} className="text-(--primary)" />;
  return <Globe size={10} className="text-(--muted-fg)" />;
}

function eventColor(type: string) {
  if (type === "email") return "border-l-(--severity-info) bg-(--primary)/5";
  if (type === "social") return "border-l-(--primary) bg-(--primary)/5";
  if (type === "blog") return "border-l-(--severity-warning) bg-(--primary)/5";
  return "border-l-(--muted-fg) bg-(--muted-fg)/5";
}

export default function ContentCalendarPage() {
  const [month] = useState("April 2026");

  return (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-display font-bold text-(--fg) flex items-center gap-2">
            <Calendar size={20} className="text-(--primary)" /> Content Calendar
          </h2>
          <p className="text-sm text-(--muted-fg) mt-1">Plan and schedule content across all channels</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-(--fg)">{month}</span>
          <Button size="sm"><Plus size={14} /> New Content</Button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4">
        {[
          { type: "email", label: "Email", color: "bg-(--primary)" },
          { type: "blog", label: "Blog", color: "bg-(--primary)" },
          { type: "social", label: "Social", color: "bg-(--primary)" },
        ].map((item) => (
          <div key={item.type} className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
            <span className="text-xs font-medium text-(--muted-fg)">{item.label}</span>
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium overflow-hidden">
        <div className="grid grid-cols-7 border-b border-(--border)">
          {DAYS_OF_WEEK.map((day) => (
            <div key={day} className="p-3 text-center text-xs font-bold text-(--muted-fg) uppercase tracking-wider">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {/* Offset for April 2026 starting on Wednesday */}
          {[null, null].map((_, i) => (
            <div key={`empty-${i}`} className="min-h-[100px] p-2 border-b border-r border-(--border) bg-(--muted)/20" />
          ))}
          {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => {
            const events = CALENDAR_EVENTS[day] ?? [];
            return (
              <motion.div
                key={day}
                className="min-h-[100px] p-2 border-b border-r border-(--border) hover:bg-(--muted)/10 transition-colors cursor-pointer"
                whileHover={{ backgroundColor: "var(--muted)" }}
              >
                <span className={`text-xs font-semibold ${day === 10 ? "w-6 h-6 flex items-center justify-center rounded-full bg-(--primary) text-(--primary-fg)" : "text-(--fg)"}`}>
                  {day}
                </span>
                <div className="mt-1 space-y-1">
                  {events.map((ev, ei) => (
                    <div key={ei} className={`border-l-2 rounded-r-sm px-1.5 py-0.5 ${eventColor(ev.type)}`}>
                      <div className="flex items-center gap-1">
                        <EventIcon type={ev.type} />
                        <span className="text-[10px] font-medium text-(--fg) truncate">{ev.title}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </SpotlightCard>
    </div>
  );
}
