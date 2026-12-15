"use client";

import { motion } from "motion/react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Search, TrendingUp, TrendingDown, Globe, ExternalLink, AlertTriangle } from "lucide-react";

const SEO_METRICS = [
  { label: "Domain Rating", value: "62", change: "+3", trend: "up", max: 100 },
  { label: "Organic Traffic", value: "48.2k", change: "+12%", trend: "up" },
  { label: "Indexed Pages", value: "1,247", change: "+34", trend: "up" },
  { label: "Avg. Position", value: "14.3", change: "-2.1", trend: "up" },
];

const TOP_KEYWORDS = [
  { keyword: "marketing automation platform", position: 4, volume: "8,100", change: "+2", url: "/features" },
  { keyword: "email campaign builder", position: 7, volume: "5,400", change: "+1", url: "/features" },
  { keyword: "audience segmentation tool", position: 11, volume: "3,200", change: "-3", url: "/features" },
  { keyword: "campaign analytics dashboard", position: 15, volume: "2,900", change: "+5", url: "/dashboard" },
  { keyword: "marketing automation for startups", position: 3, volume: "1,800", change: "0", url: "/" },
  { keyword: "email marketing ROI calculator", position: 22, volume: "1,200", change: "+8", url: "/features" },
];

const ISSUES = [
  { severity: "high", title: "3 pages missing meta descriptions", pages: "/blog/new-features, /changelog, /solutions" },
  { severity: "medium", title: "12 images missing alt attributes", pages: "Various blog pages" },
  { severity: "low", title: "2 broken internal links detected", pages: "/docs, /changelog" },
];

export default function SeoPage() {
  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-display font-bold text-(--fg) flex items-center gap-2">
            <Search size={20} className="text-(--primary)" /> SEO Intelligence
          </h2>
          <p className="text-sm text-(--muted-fg) mt-1">Organic search performance and keyword rankings</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {SEO_METRICS.map((m, i) => (
          <motion.div
            key={m.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
            className="rounded-2xl bg-(--card) border border-(--border) p-5 card-shadow-premium"
          >
            <p className="text-xs font-semibold text-(--muted-fg) mb-2">{m.label}</p>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-display font-extrabold text-(--fg)">{m.value}</span>
              <span className={`text-xs font-bold mb-1 flex items-center gap-0.5 ${m.trend === "up" ? "text-(--primary)" : "text-(--destructive)"}`}>
                {m.trend === "up" ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {m.change}
              </span>
            </div>
            {m.max && (
              <div className="mt-3 w-full h-1.5 bg-(--muted) rounded-full overflow-hidden">
                <div className="h-full bg-(--primary) rounded-full" style={{ width: `${(parseInt(m.value) / m.max) * 100}%` }} />
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Keywords Table */}
      <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium overflow-hidden">
        <div className="p-5 border-b border-(--border) flex items-center justify-between">
          <h3 className="font-display font-bold text-(--fg)">Top Keywords</h3>
          <Globe size={16} className="text-(--muted-fg)" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-(--muted-fg) bg-(--muted)/20">
              <tr>
                <th className="px-5 py-3 font-semibold">Keyword</th>
                <th className="px-5 py-3 font-semibold">Position</th>
                <th className="px-5 py-3 font-semibold">Volume</th>
                <th className="px-5 py-3 font-semibold">Change</th>
                <th className="px-5 py-3 font-semibold">URL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--border)">
              {TOP_KEYWORDS.map((kw) => (
                <tr key={kw.keyword} className="hover:bg-(--muted)/10 transition-colors">
                  <td className="px-5 py-3 font-medium text-(--fg)">{kw.keyword}</td>
                  <td className="px-5 py-3">
                    <span className={`font-bold ${kw.position <= 10 ? "text-(--primary)" : "text-(--fg)"}`}>#{kw.position}</span>
                  </td>
                  <td className="px-5 py-3 text-(--muted-fg)">{kw.volume}/mo</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-bold ${parseInt(kw.change) > 0 ? "text-(--primary)" : parseInt(kw.change) < 0 ? "text-(--destructive)" : "text-(--muted-fg)"}`}>
                      {parseInt(kw.change) > 0 ? "+" : ""}{kw.change}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span className="text-xs text-(--primary) flex items-center gap-1">{kw.url} <ExternalLink size={10} /></span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SpotlightCard>

      {/* Issues */}
      <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium p-5">
        <h3 className="font-display font-bold text-(--fg) mb-4 flex items-center gap-2">
          <AlertTriangle size={18} className="text-(--accent-fg)" /> SEO Issues
        </h3>
        <div className="space-y-3">
          {ISSUES.map((issue) => (
            <div key={issue.title} className="flex items-start gap-3 p-3 rounded-xl bg-(--muted)/30 border border-(--border)">
              <span className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${issue.severity === "high" ? "bg-(--destructive)" : issue.severity === "medium" ? "bg-(--accent)" : "bg-(--primary)"}`} />
              <div>
                <p className="text-sm font-semibold text-(--fg)">{issue.title}</p>
                <p className="text-xs text-(--muted-fg)">{issue.pages}</p>
              </div>
            </div>
          ))}
        </div>
      </SpotlightCard>
    </div>
  );
}
