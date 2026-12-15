"use client";

import { SpotlightCard } from "@/components/ui/spotlight-card";
import { HeatmapChart } from "@/components/ui/heatmap-chart";
import { BarChart3, TrendingUp, Filter, Download, MousePointerClick, Eye, Users, Search } from "lucide-react";

export default function AnalyticsPage() {
  return (
      <div className="space-y-6 md:space-y-8 animate-in fade-in zoom-in-95 duration-500">
        
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-(--muted-fg) text-sm font-medium">Conversion pipelines & telemetry</p>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2 border border-(--border) text-(--fg) text-sm font-semibold rounded-lg hover:bg-(--muted) transition-colors bg-(--card)">
              <Filter size={16} /> Filter
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-(--primary) text-(--primary-fg) text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity shadow-[0_0_15px_var(--glow-halo-soft)]">
              <Download size={16} /> Export
            </button>
          </div>
        </div>

        {/* Funnel Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Traffic", val: "148.2k", rate: "100%", icon: Eye, color: "text-(--primary)" },
            { label: "Active Sessions", val: "42.1k", rate: "28.4%", icon: Users, color: "text-(--primary)" },
            { label: "Engaged Events", val: "18.5k", rate: "12.4%", icon: MousePointerClick, color: "text-(--primary)" },
            { label: "Conversions", val: "4.8k", rate: "3.2%", icon: TrendingUp, color: "text-(--primary)" },
          ].map((metric, i) => (
            <SpotlightCard key={i} className="bg-(--card) border border-(--border) rounded-2xl p-5 card-shadow-premium relative overflow-hidden group">
              <div className="flex justify-between items-start mb-4 relative z-10">
                <div className={`w-8 h-8 rounded-lg bg-opacity-10 flex items-center justify-center ${metric.color} bg-current`}>
                  <metric.icon size={16} className="text-current" />
                </div>
                <span className="text-xs font-bold text-(--muted-fg) px-2 py-1 bg-(--muted) rounded-md">{metric.rate}</span>
              </div>
              <div className="relative z-10">
                <p className="text-3xl font-display font-extrabold text-(--fg) tracking-tight mb-1">{metric.val}</p>
                <p className="text-sm font-medium text-(--muted-fg)">{metric.label}</p>
              </div>
            </SpotlightCard>
          ))}
        </div>

        {/* Main Chart Section */}
        <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium overflow-hidden">
          <div className="p-6 md:p-8 border-b border-(--border) flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold font-display text-(--fg) flex items-center gap-2">
                <BarChart3 size={20} className="text-(--primary)" /> Cohort Retention
              </h2>
              <p className="text-sm text-(--muted-fg) mt-1">Daily active returning telemetry</p>
            </div>
            <div className="flex bg-(--muted)/50 p-1 rounded-lg">
              {["Daily", "Weekly", "Monthly"].map((t, i) => (
                <button key={t} className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-all ${i === 1 ? 'bg-(--card) text-(--fg) shadow-xs ring-1 ring-(--border)' : 'text-(--muted-fg) hover:text-(--fg)'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="p-6 md:p-8 overflow-x-auto min-h-[350px]">
            <HeatmapChart />
          </div>
        </SpotlightCard>

        {/* Top Channels Table */}
        <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium overflow-hidden">
          <div className="p-6 border-b border-(--border) flex justify-between items-center bg-(--muted)/20">
            <h3 className="font-display font-bold text-(--fg)">Top Acquisition Channels</h3>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-(--muted-fg)" />
              <input type="text" aria-label="Search channels" placeholder="Search channels..." className="pl-9 pr-4 py-2 bg-(--card) border border-(--border) rounded-lg text-sm text-(--fg) focus:outline-none focus:ring-1 focus:ring-(--primary) w-full sm:w-64" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-(--muted-fg) bg-(--muted)/30">
                <tr>
                  <th className="px-6 py-4 font-semibold whitespace-nowrap">Channel</th>
                  <th className="px-6 py-4 font-semibold whitespace-nowrap">Visitors</th>
                  <th className="px-6 py-4 font-semibold whitespace-nowrap">Conversion</th>
                  <th className="px-6 py-4 font-semibold whitespace-nowrap">CPA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--border)">
                {[
                  { name: "Organic Search (Google)", v: "42,091", c: "4.8%", cpa: "$0.00" },
                  { name: "Paid Social (Meta Ads)", v: "38,112", c: "2.1%", cpa: "$14.50" },
                  { name: "Direct", v: "15,883", c: "6.5%", cpa: "$0.00" },
                  { name: "Referral (Twitter/X)", v: "11,204", c: "1.8%", cpa: "$0.00" },
                  { name: "Paid Search (Google Ads)", v: "9,002", c: "3.4%", cpa: "$22.10" },
                ].map((row, i) => (
                  <tr key={i} className="hover:bg-(--muted)/20 transition-colors">
                    <td className="px-6 py-4 font-medium text-(--fg)">{row.name}</td>
                    <td className="px-6 py-4 text-(--muted-fg)">{row.v}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-(--fg)">
                        {row.c}
                        <div className="w-16 h-1.5 bg-(--muted) rounded-full overflow-hidden">
                          <div className="h-full bg-(--primary) rounded-full" style={{ width: `${parseFloat(row.c)*10}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-(--fg)">{row.cpa}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SpotlightCard>

      </div>
  );
}
