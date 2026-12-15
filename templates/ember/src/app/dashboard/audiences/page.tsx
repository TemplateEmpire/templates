"use client";

/* DEMO_CONTENT
 * Audience-segmentation dashboard populated with fictional user records
 * from the canonical persona pool (Daniel Park / Marcus Reid / Priya Nair /
 * James Holloway / Leila Hassan at Growspark / Prism Analytics / Kestrel
 * Analytics). All names, emails, LTV figures, and last-active timestamps are
 * placeholder fixtures so the cluster map and segment table have something to
 * render. Replace with a real analytics backend before production use.
 */
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { AudienceClusterMap } from "@/components/ui/audience-cluster-map";
import { Filter, Download, Search, Plus, MoreHorizontal } from "lucide-react";

const USERS_DATA = [
  { id: "usr_01", email: "daniel@growspark.example.com", name: "Daniel Park", segment: "High Intent", ltv: "$1,240", lastActive: "2 mins ago" },
  { id: "usr_02", email: "marcus@prismanalytics.example.com", name: "Marcus Reid", segment: "At Risk", ltv: "$340", lastActive: "14 days ago" },
  { id: "usr_03", email: "priya@kestrel-analytics.example.com", name: "Priya Nair", segment: "Champion", ltv: "$4,100", lastActive: "1 hr ago" },
  { id: "usr_04", email: "james@prismanalytics.example.com", name: "James Holloway", segment: "New", ltv: "$0", lastActive: "Just now" },
  { id: "usr_05", email: "leila@kestrel-analytics.example.com", name: "Leila Hassan", segment: "High Intent", ltv: "$890", lastActive: "4 hrs ago" },
];

export default function AudiencesPage() {
  return (
      <div className="space-y-6 md:space-y-8 animate-in fade-in zoom-in-95 duration-500">
        
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-(--muted-fg) text-sm font-medium">Customer Data Platform & Segmentation</p>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2 border border-(--border) text-(--fg) text-sm font-semibold rounded-lg hover:bg-(--muted) transition-colors bg-(--card)">
              <Download size={16} /> Export CSV
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-(--primary) text-(--primary-fg) text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity shadow-[0_0_15px_var(--glow-halo-soft)]">
              <Plus size={16} /> Create Segment
            </button>
          </div>
        </div>

        {/* Semantic CDP Map */}
        <div className="w-full">
          <AudienceClusterMap />
        </div>

        {/* Data Table */}
        <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium flex flex-col overflow-hidden">
          
          {/* Table Toolbar */}
          <div className="p-4 sm:p-6 border-b border-(--border) flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex bg-(--muted)/50 p-1 rounded-lg">
              {["All Users", "High Intent", "At Risk", "Churned"].map((t, i) => (
                <button key={t} className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${i === 0 ? 'bg-(--card) text-(--fg) shadow-xs ring-1 ring-(--border)' : 'text-(--muted-fg) hover:text-(--fg)'}`}>
                  {t}
                </button>
              ))}
            </div>
            
            <div className="flex gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-(--muted-fg)" />
                <input type="text" aria-label="Search audience" placeholder="Search audience..." className="pl-9 pr-4 py-2 bg-(--bg) border border-(--border) rounded-lg text-sm text-(--fg) focus:outline-none focus:ring-1 focus:ring-(--primary) w-full" />
              </div>
              <button
                type="button"
                aria-label="Filter audience"
                className="flex items-center justify-center p-2 border border-(--border) text-(--fg) rounded-lg hover:bg-(--muted) transition-colors bg-(--bg)"
              >
                <Filter size={18} />
              </button>
            </div>
          </div>

          {/* Table proper */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="text-xs text-(--muted-fg) bg-(--muted)/20 border-b border-(--border)">
                <tr>
                  <th className="px-6 py-4 font-semibold">User Ident</th>
                  <th className="px-6 py-4 font-semibold">Segment</th>
                  <th className="px-6 py-4 font-semibold">Est. LTV</th>
                  <th className="px-6 py-4 font-semibold">Last Active</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--border)">
                {USERS_DATA.map((user) => (
                  <tr key={user.id} className="hover:bg-(--muted)/10 transition-colors group cursor-pointer">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-(--primary) flex items-center justify-center text-(--primary-fg) font-bold text-xs">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-(--fg)">{user.name}</p>
                          <p className="text-xs text-(--muted-fg)">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-md border ${
                        user.segment === 'High Intent' ? 'bg-severity-success/10 text-severity-success border-severity-success/20' :
                        user.segment === 'At Risk' ? 'bg-(--status-bounced)/10 text-(--status-bounced) border-(--status-bounced)/20' :
                        user.segment === 'Champion' ? 'bg-(--primary)/10 text-(--primary) border-(--primary)/20' :
                        'bg-(--muted) text-(--muted-fg) border-(--border)'
                      }`}>
                        {user.segment}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-(--fg)">{user.ltv}</td>
                    <td className="px-6 py-4 text-(--muted-fg)">{user.lastActive}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        aria-label={`More options for ${user.name}`}
                        className="text-(--muted-fg) hover:text-(--fg) p-1 rounded-md hover:bg-(--muted) transition-colors"
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="p-4 border-t border-(--border) flex items-center justify-between text-xs font-medium text-(--muted-fg)">
            <span>Showing 5 of 12,847 records</span>
            <div className="flex gap-2">
              <button className="px-3 py-1.5 border border-(--border) rounded-md hover:bg-(--muted) disabled:opacity-50" disabled>Previous</button>
              <button className="px-3 py-1.5 border border-(--border) rounded-md hover:bg-(--muted) text-(--fg)">Next</button>
            </div>
          </div>
        </SpotlightCard>
      </div>
  );
}
