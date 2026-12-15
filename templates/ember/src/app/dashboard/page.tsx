"use client";

import { motion } from "motion/react";
import { TrendingUp, TrendingDown, Users, DollarSign, BarChart2, Activity, Zap, CreditCard, Shield, ArrowUpRight, Send } from "lucide-react";
import { AiInsightBanner } from "@/components/ui/ai-insight-banner";
import { DynamicChart } from "@/components/ui/dynamic-chart";
import { LiveActivityRail } from "@/components/ui/live-activity-rail";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { LIVE_ACTIVITY_EVENTS } from "@/lib/live-activity-data";

const KPI_CARDS = [
  {
    label: "Contacts",
    value: "12,847",
    change: "+12%",
    trend: "up",
    icon: Users,
    color: "bg-(--primary)/10 text-(--primary) dark:bg-(--primary)/20 dark:text-(--primary)",
  },
  {
    label: "Campaigns Sent",
    value: "47",
    change: "+5",
    trend: "up",
    icon: Send,
    color: "bg-(--primary)/10 text-(--primary) dark:bg-(--primary)/20 dark:text-(--primary)",
  },
  {
    label: "Avg. Open Rate",
    value: "38.4%",
    change: "+2.1%",
    trend: "up",
    icon: BarChart2,
    color: "bg-(--primary)/10 text-(--primary) dark:bg-(--primary)/20 dark:text-(--primary)",
  },
  {
    label: "Revenue Attributed",
    value: "$127k",
    change: "+14%",
    trend: "up",
    icon: DollarSign,
    color: "bg-(--primary)/10 text-(--primary) dark:bg-(--primary)/20 dark:text-(--primary)",
  },
] as const;

const EVENT_STREAM = [
  {
    id: 1,
    title: "Unusual Conversion Spike",
    desc: "Checkout flow conversion increased by 14% since latest deployment.",
    time: "2m ago",
    icon: TrendingUp,
    type: "positive"
  },
  {
    id: 2,
    title: "Billing Webhook Failed",
    desc: "Billing endpoint timed out. Retrying in background.",
    time: "14m ago",
    icon: Zap,
    type: "warning"
  },
  {
    id: 3,
    title: "New Enterprise Plan",
    desc: "Acme Corp upgraded to Enterprise. Annual limit increased.",
    time: "1h ago",
    icon: CreditCard,
    type: "neutral"
  },
  {
    id: 4,
    title: "Security Scrape Attempt",
    desc: "Rate limited IP 192.168.1.4 for 24 hours.",
    time: "3h ago",
    icon: Shield,
    type: "neutral"
  }
];

export default function DashboardPage() {
  return (
      <div className="space-y-6 md:space-y-8 animate-in fade-in zoom-in-95 duration-500">
        
        {/* Full Width AI Insight Banner */}
        <AiInsightBanner />

        {/* Asymmetrical Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Main Stage: Dynamic Growth Visualizer (2/3 width) */}
          <SpotlightCard className="col-span-1 md:col-span-8 rounded-2xl bg-(--card) border border-(--border) card-shadow-premium overflow-hidden group">
            <div className="p-6 md:p-8 h-full flex flex-col">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-(--fg) flex items-center gap-2">
                    <Activity size={20} className="text-(--primary)" />
                    System Velocity
                  </h2>
                  <p className="text-sm text-(--muted-fg) mt-1">Real-time user engagement indexing</p>
                </div>
                <div className="flex gap-2 bg-(--muted)/50 p-1 rounded-lg self-start">
                  {["1D", "7D", "30D", "YTD"].map((t, i) => (
                    <button key={t} className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${i === 1 ? 'bg-(--card) text-(--fg) shadow-xs ring-1 ring-(--border)' : 'text-(--muted-fg) hover:text-(--fg)'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex-1 min-h-[260px] relative">
                {/* SVG Graph component injecting premium motion */}
                <DynamicChart />
              </div>
            </div>
          </SpotlightCard>

          {/* Sub Grid: KPI Matrix (1/3 width) */}
          <div className="col-span-1 md:col-span-4 grid grid-cols-2 gap-4 h-full">
            {KPI_CARDS.map((card, i) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="rounded-2xl bg-(--card) border border-(--border) p-5 card-shadow-premium flex flex-col justify-between hover:-translate-y-1 transition-all duration-300 group cursor-pointer"
              >
                <div className="flex items-start justify-between mb-6">
                  <div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <card.icon size={20} />
                  </div>
                  <span className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-md bg-opacity-10 backdrop-blur-md ${card.trend === "up" ? "text-(--primary) bg-(--primary)/10" : "text-(--destructive) bg-(--destructive)/10"}`}>
                    {card.trend === "up" ? <TrendingUp size={12} strokeWidth={3} /> : <TrendingDown size={12} strokeWidth={3} />}
                    {card.change}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-(--muted-fg) mb-1">{card.label}</p>
                  <p className="text-3xl font-extrabold font-display text-(--fg) tracking-tight">{card.value}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Bottom Stage: Intelligent Stream (2/3 width) */}
          <SpotlightCard className="col-span-1 md:col-span-8 rounded-2xl bg-(--card) border border-(--border) card-shadow-premium">
            <div className="p-6 md:p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-bold text-(--fg)">Predictive Event Stream</h2>
                <button className="text-sm font-medium text-(--primary) hover:text-(--fg) transition-colors flex items-center gap-1">
                  View full logs <ArrowUpRight size={14} />
                </button>
              </div>
              <div className="space-y-4">
                {EVENT_STREAM.map((event) => (
                  <div key={event.id} className="group flex items-start gap-4 p-4 rounded-xl hover:bg-(--muted)/50 transition-colors cursor-default border border-transparent hover:border-(--border)">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${event.type === 'positive' ? 'bg-(--primary)/10 text-(--primary)' : event.type === 'warning' ? 'bg-(--accent)/10 text-(--accent-fg)' : 'bg-(--muted) text-(--muted-fg)'}`}>
                      <event.icon size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1">
                        <h3 className="text-sm font-bold text-(--fg)">{event.title}</h3>
                        <span className="text-xs font-semibold text-(--muted-fg) group-hover:text-(--fg) transition-colors">{event.time}</span>
                      </div>
                      <p className="text-sm text-(--muted-fg) leading-relaxed">{event.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </SpotlightCard>

          {/* Quick Actions & Workspace health (1/3 width) */}
          <SpotlightCard className="col-span-1 md:col-span-4 rounded-2xl bg-(--card) border border-(--border) card-shadow-premium flex flex-col relative overflow-hidden">
             {/* Decorative Background Mesh */}
             <div className="absolute top-0 right-0 w-48 h-48 bg-(--primary) rounded-full blur-[80px] opacity-10 pointer-events-none translate-x-1/2 -translate-y-1/2" />
             
             <div className="p-6 md:p-8 relative z-10 flex-1 flex flex-col">
              <h2 className="font-display text-xl font-bold text-(--fg) mb-2">Command Center</h2>
              <p className="text-sm text-(--muted-fg) mb-8">Execute core actions quickly.</p>
              
              <div className="space-y-3 flex-1">
                {[
                  { label: "Configure API Webhooks", active: true },
                  { label: "Invite Team Members", active: false },
                  { label: "Generate Q1 Report", active: false },
                ].map((action) => (
                  <button
                    key={action.label}
                    className={`w-full flex items-center justify-between rounded-xl px-4 py-4 text-sm font-semibold transition-all ${
                      action.active 
                      ? 'bg-(--primary) text-(--primary-fg) shadow-[0_0_20px_var(--glow-halo-soft)] hover:scale-[1.02]'
                      : 'bg-(--muted)/50 text-(--fg) hover:bg-(--muted) border border-transparent hover:border-(--border)'
                    }`}
                  >
                    {action.label}
                    <ArrowUpRight size={16} className={action.active ? 'text-(--primary-fg)' : 'text-(--muted-fg)'} />
                  </button>
                ))}
              </div>
              
              <div className="mt-8 pt-6 border-t border-(--border)">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold text-(--muted-fg)">Workspace Health</span>
                  <span className="text-sm font-bold text-(--primary)">99.9%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-(--muted) overflow-hidden">
                  <div className="h-full bg-(--primary) w-[99.9%] rounded-full shadow-[0_0_10px_var(--glow-success)]" />
                </div>
              </div>
            </div>
          </SpotlightCard>

        </div>

        <LiveActivityRail events={LIVE_ACTIVITY_EVENTS} />
      </div>
  );
}
