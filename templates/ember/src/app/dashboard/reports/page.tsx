"use client";

import { motion } from "motion/react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { FileText, Download, Calendar, TrendingUp, Mail, Users, DollarSign, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const REPORT_SUMMARY = [
  { label: "Campaigns Sent", value: "47", icon: Mail, color: "text-severity-info" },
  { label: "Total Reach", value: "284k", icon: Users, color: "text-(--primary)" },
  { label: "Revenue Attributed", value: "$127k", icon: DollarSign, color: "text-severity-success" },
  { label: "Avg. Delivery Time", value: "1.2s", icon: Clock, color: "text-severity-warning" },
];

const REPORTS = [
  { name: "Q1 2026 Campaign Performance", type: "Quarterly", generated: "Apr 1, 2026", pages: 24, status: "ready" },
  { name: "March Email Digest", type: "Monthly", generated: "Apr 1, 2026", pages: 12, status: "ready" },
  { name: "Audience Growth Report", type: "Monthly", generated: "Apr 1, 2026", pages: 8, status: "ready" },
  { name: "Revenue Attribution Q1", type: "Quarterly", generated: "Apr 2, 2026", pages: 18, status: "ready" },
  { name: "A/B Test Results Summary", type: "Weekly", generated: "Apr 7, 2026", pages: 6, status: "generating" },
];

const ATTRIBUTION_DATA = [
  { month: "Jan", Email: 24400, Social: 7100, "Paid Ads": 3800 },
  { month: "Feb", Email: 31000, Social: 8200, "Paid Ads": 4600 },
  { month: "Mar", Email: 34000, Social: 9000, "Paid Ads": 5400 },
];

const CHANNEL_PERFORMANCE = [
  { channel: "Email", sent: "184,200", delivered: "99.2%", opened: "38.4%", clicked: "4.2%", revenue: "$89,400" },
  { channel: "Social", impressions: "842k", engagement: "4.8%", clicks: "12.1k", conversions: "341", revenue: "$24,300" },
  { channel: "Paid Ads", spend: "$18,200", impressions: "1.2M", clicks: "28.4k", conversions: "892", revenue: "$13,800" },
];

export default function ReportsPage() {
  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-display font-bold text-(--fg) flex items-center gap-2">
            <FileText size={20} className="text-(--primary)" /> Reports & Exports
          </h2>
          <p className="text-sm text-(--muted-fg) mt-1">Auto-generated performance reports and data exports</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm">
            <Calendar size={14} /> Schedule Report
          </Button>
          <Button size="sm">
            <FileText size={14} /> Generate Report
          </Button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {REPORT_SUMMARY.map((m, i) => (
          <motion.div
            key={m.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
            className="rounded-2xl bg-(--card) border border-(--border) p-5 card-shadow"
          >
            <m.icon size={18} className={`${m.color} mb-2`} />
            <p className="text-xs font-semibold text-(--muted-fg) mb-1">{m.label}</p>
            <p className="text-2xl font-display font-extrabold text-(--fg)">{m.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Revenue attribution stacked bar */}
      <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium p-5">
        <h3 className="font-display font-bold text-(--fg) flex items-center gap-2 mb-5">
          <DollarSign size={16} className="text-(--primary)" /> Revenue Attribution: Q1 2026
        </h3>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ATTRIBUTION_DATA} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: "var(--muted-fg)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--muted-fg)", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                formatter={(value, name) => value != null ? [`$${Number(value).toLocaleString("en-US")}`, String(name)] : ["-", String(name)]}
                contentStyle={{ backgroundColor: "var(--card)", borderWidth: "1px", borderStyle: "solid", borderColor: "var(--border)", borderRadius: "0.75rem", fontSize: 12 }}
                labelStyle={{ color: "var(--muted-fg)" }}
                itemStyle={{ color: "var(--fg)" }}
              />
              <Legend wrapperStyle={{ fontSize: 11, color: "var(--muted-fg)", paddingTop: 12 }} />
              <Bar dataKey="Email" stackId="a" fill="var(--primary)" radius={[0, 0, 0, 0]} />
              <Bar dataKey="Social" stackId="a" fill="var(--viz-accent)" radius={[0, 0, 0, 0]} />
              <Bar dataKey="Paid Ads" stackId="a" fill="var(--accent)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </SpotlightCard>

      {/* Channel breakdown */}
      <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium overflow-hidden">
        <div className="p-5 border-b border-(--border) flex items-center justify-between">
          <h3 className="font-display font-bold text-(--fg) flex items-center gap-2">
            <TrendingUp size={16} className="text-(--primary)" /> Channel Performance: Q1 2026
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-(--muted-fg) bg-(--muted)/20">
              <tr>
                <th className="px-5 py-3 font-semibold">Channel</th>
                <th className="px-5 py-3 font-semibold">Volume</th>
                <th className="px-5 py-3 font-semibold">Engagement</th>
                <th className="px-5 py-3 font-semibold">Conversions</th>
                <th className="px-5 py-3 font-semibold">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--border)">
              {CHANNEL_PERFORMANCE.map((ch) => (
                <tr key={ch.channel} className="hover:bg-(--muted)/10 transition-colors">
                  <td className="px-5 py-3 font-bold text-(--fg)">{ch.channel}</td>
                  <td className="px-5 py-3 text-(--muted-fg)">
                    {ch.channel === "Email" ? ch.sent : ch.channel === "Social" ? `${ch.impressions} impr.` : `$${ch.spend} spend`}
                  </td>
                  <td className="px-5 py-3 text-(--muted-fg)">
                    {ch.channel === "Email" ? `${ch.opened} open` : `${ch.engagement} eng.`}
                  </td>
                  <td className="px-5 py-3 text-(--muted-fg)">
                    {ch.channel === "Email" ? `${ch.clicked} click` : ch.conversions}
                  </td>
                  <td className="px-5 py-3 font-semibold text-severity-success">{ch.revenue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SpotlightCard>

      {/* Report list */}
      <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium">
        <div className="p-5 border-b border-(--border)">
          <h3 className="font-display font-bold text-(--fg)">Generated Reports</h3>
        </div>
        <div className="divide-y divide-(--border)">
          {REPORTS.map((r, i) => (
            <motion.div
              key={r.name}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.06 }}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-(--muted)/10 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-(--accent) flex items-center justify-center shrink-0">
                  <FileText size={18} className="text-(--primary)" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-(--fg)">{r.name}</h4>
                  <p className="text-xs text-(--muted-fg)">{r.type} · {r.pages} pages · {r.generated}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={r.status === "ready" ? "success" : "secondary"}>{r.status}</Badge>
                {r.status === "ready" && (
                  <Button variant="secondary" size="sm">
                    <Download size={14} /> PDF
                  </Button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </SpotlightCard>
    </div>
  );
}
