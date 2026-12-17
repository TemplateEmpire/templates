"use client";

import { motion } from "motion/react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  TrendingUp,
  Mail,
  AlertCircle,
} from "lucide-react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

const AUTH_CHECKS = [
  { label: "SPF", status: "pass", detail: "v=spf1 include:_spf.ember.example ~all" },
  { label: "DKIM", status: "pass", detail: "2048-bit RSA · selector: ember1" },
  { label: "DMARC", status: "pass", detail: "p=quarantine; pct=100; rua=mailto:dmarc@ember.example" },
  { label: "BIMI", status: "warn", detail: "Logo record missing: add BIMI DNS TXT to unlock" },
];

const BOUNCE_CATEGORIES = [
  { label: "Hard Bounces", value: "0.18%", count: 332, color: "text-(--destructive)", bar: "bg-(--destructive)", width: "18%" },
  { label: "Soft Bounces", value: "0.62%", count: 1143, color: "text-severity-warning", bar: "bg-severity-warning", width: "62%" },
  { label: "Spam Complaints", value: "0.04%", count: 74, color: "text-(--muted-fg)", bar: "bg-(--muted-fg)", width: "4%" },
];

const REPUTATION_TREND = [
  { day: "Apr 1", score: 96.8 },
  { day: "Apr 5", score: 97.1 },
  { day: "Apr 10", score: 97.4 },
  { day: "Apr 15", score: 98.0 },
  { day: "Apr 20", score: 97.9 },
  { day: "Apr 25", score: 98.4 },
  { day: "Apr 30", score: 98.6 },
];

const SENDING_DOMAINS = [
  { domain: "mail.ember.example", type: "Shared", reputation: 98.6, status: "healthy", volume: "184.2k" },
  { domain: "campaigns.ember.example", type: "Dedicated IP", reputation: 97.1, status: "healthy", volume: "42.8k" },
  { domain: "transactional.ember.example", type: "Dedicated IP", reputation: 99.1, status: "healthy", volume: "28.4k" },
];

const ALERTS = [
  { type: "info", message: "BIMI logo record not configured, so the brand logo won't appear in Gmail inbox view.", time: "2 days ago" },
  { type: "warn", message: "Soft bounce spike on Apr 12 (0.91%), linked to stale segment imported from legacy CRM.", time: "20 days ago" },
];

export default function DeliverabilityPage() {
  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in zoom-in-95 duration-500">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-(--muted-fg) text-sm font-medium">
            Monitor sender health, authentication status, and bounce categories
          </p>
        </div>
        <Badge variant="success" className="self-start sm:self-auto text-xs px-3 py-1.5 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-severity-success animate-pulse mr-1.5 inline-block" />
          All systems healthy
        </Badge>
      </div>

      {/* Top row: Overall score + auth checks */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* Deliverability score */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl bg-(--card) border border-(--border) card-shadow-premium p-6 flex flex-col items-center justify-center gap-3 md:col-span-1"
        >
          <div className="relative w-28 h-28">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle cx="50" cy="50" r="42" fill="none" stroke="var(--muted)" strokeWidth="10" />
              <circle
                cx="50" cy="50" r="42"
                fill="none"
                stroke="var(--primary)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 42 * 0.986} ${2 * Math.PI * 42}`}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-display font-extrabold text-(--fg)">98.6</span>
              <span className="text-xs text-(--muted-fg) font-medium">/ 100</span>
            </div>
          </div>
          <div className="text-center">
            <p className="font-display font-bold text-(--fg)">Sender Score</p>
            <p className="text-xs text-(--muted-fg) mt-0.5">Top 3% of senders</p>
          </div>
        </motion.div>

        {/* Authentication checks */}
        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {AUTH_CHECKS.map((check, i) => (
            <motion.div
              key={check.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
            >
              <SpotlightCard className={`rounded-2xl p-4 border card-shadow h-full ${check.status === "pass" ? "bg-(--card) border-(--border)" : "bg-severity-warning/5 border-severity-warning/30"}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {check.status === "pass"
                      ? <CheckCircle2 size={18} className="text-severity-success shrink-0" />
                      : <AlertTriangle size={18} className="text-severity-warning shrink-0" />}
                    <span className="font-display font-bold text-(--fg) text-sm">{check.label}</span>
                  </div>
                  <Badge variant={check.status === "pass" ? "success" : "secondary"} className="text-[10px]">
                    {check.status === "pass" ? "Pass" : "Warning"}
                  </Badge>
                </div>
                <p className="mt-2 text-xs text-(--muted-fg) font-mono leading-relaxed break-all">{check.detail}</p>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Reputation trend */}
      <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium p-5">
        <h2 className="font-display font-bold text-(--fg) flex items-center gap-2 mb-5">
          <TrendingUp size={16} className="text-(--primary)" /> Sender Reputation: Last 30 Days
        </h2>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={REPUTATION_TREND} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: "var(--muted-fg)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[94, 100]} tick={{ fill: "var(--muted-fg)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: "var(--card)", borderWidth: "1px", borderStyle: "solid", borderColor: "var(--border)", borderRadius: "0.75rem", fontSize: 12 }}
                labelStyle={{ color: "var(--muted-fg)" }}
                itemStyle={{ color: "var(--fg)" }}
                formatter={(v) => v != null ? [`${v}`, "Score"] : ["-", "Score"]}
              />
              <Line
                type="monotone"
                dataKey="score"
                stroke="var(--primary)"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: "var(--card)", stroke: "var(--primary)", strokeWidth: 2 }}
                activeDot={{ r: 5, fill: "var(--primary)", stroke: "var(--card)", strokeWidth: 2 }}
                animationDuration={1200}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </SpotlightCard>

      {/* Bottom row: bounce categories + domain table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Bounce categories */}
        <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium p-5">
          <h2 className="font-display font-bold text-(--fg) flex items-center gap-2 mb-5">
            <Mail size={16} className="text-(--primary)" /> Bounce Categories: Last 30 Days
          </h2>
          <div className="space-y-5">
            {BOUNCE_CATEGORIES.map((b) => (
              <div key={b.label}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-(--fg)">{b.label}</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold ${b.color}`}>{b.value}</span>
                    <span className="text-xs text-(--muted-fg)">({b.count.toLocaleString("en-US")})</span>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-(--muted)">
                  <div className={`h-full rounded-full ${b.bar}`} style={{ width: b.width }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 pt-4 border-t border-(--border) flex items-center gap-2 text-xs text-(--muted-fg)">
            <ShieldCheck size={14} className="text-severity-success" />
            All bounce rates within industry thresholds (hard &lt;0.5%, spam &lt;0.1%)
          </div>
        </SpotlightCard>

        {/* Sending domains */}
        <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium overflow-hidden">
          <div className="p-5 border-b border-(--border)">
            <h2 className="font-display font-bold text-(--fg) flex items-center gap-2">
              <ShieldCheck size={16} className="text-(--primary)" /> Sending Domains
            </h2>
          </div>
          <div className="divide-y divide-(--border)">
            {SENDING_DOMAINS.map((d, i) => (
              <motion.div
                key={d.domain}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.08 }}
                className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-(--muted)/10 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-(--fg) font-mono truncate">{d.domain}</p>
                  <p className="text-xs text-(--muted-fg) mt-0.5">{d.type} · {d.volume} sent</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <p className="text-sm font-bold text-(--fg)">{d.reputation}</p>
                    <p className="text-xs text-(--muted-fg)">score</p>
                  </div>
                  <CheckCircle2 size={18} className="text-severity-success" />
                </div>
              </motion.div>
            ))}
          </div>
        </SpotlightCard>
      </div>

      {/* Alerts */}
      <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow p-5">
        <h2 className="font-display font-bold text-(--fg) flex items-center gap-2 mb-4">
          <AlertCircle size={16} className="text-(--primary)" /> Alerts & Notices
        </h2>
        <div className="space-y-3">
          {ALERTS.map((a, i) => (
            <div key={i} className={`flex items-start gap-3 p-3 rounded-xl border text-sm ${a.type === "warn" ? "bg-severity-warning/5 border-severity-warning/20" : "bg-(--muted)/30 border-(--border)"}`}>
              {a.type === "warn"
                ? <AlertTriangle size={16} className="text-severity-warning shrink-0 mt-0.5" />
                : <XCircle size={16} className="text-(--muted-fg) shrink-0 mt-0.5" />}
              <div className="flex-1 min-w-0">
                <p className="text-(--fg)">{a.message}</p>
                <p className="text-xs text-(--muted-fg) mt-1">{a.time}</p>
              </div>
            </div>
          ))}
        </div>
      </SpotlightCard>

    </div>
  );
}
