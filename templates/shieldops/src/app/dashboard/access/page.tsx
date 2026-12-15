"use client";

import { Users, Plus, Search, Shield, MoreHorizontal, Key, Clock } from "lucide-react";
import { useState } from "react";
import { MEMBERS, type Role, type Status } from "./access-data";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

const ROLE_COLOR: Record<Role, string> = {
  "Super Admin":      "badge-critical",
  "SOC Manager":      "badge-medium",
  "Security Analyst": "badge-low",
  "Read Only":        "badge-safe",
  "Compliance":       "badge-safe",
};

const STATUS_COLOR: Record<Status, string> = {
  active:    "text-safe",
  inactive:  "text-muted-foreground",
  suspended: "text-critical",
};

const API_KEYS = [
  { name:"SIEM Integration",    key:"shld_live_•••••••••••••4f2a", created:"Jan 15, 2025", last:"2m ago",    scope:"read:threats write:alerts" },
  { name:"SOAR Playbooks",      key:"shld_live_•••••••••••••8b91", created:"Feb 3, 2025",  last:"1h ago",    scope:"write:responses read:threats" },
  { name:"Compliance Export",   key:"shld_live_•••••••••••••3c77", created:"Dec 10, 2024", last:"1d ago",    scope:"read:compliance" },
  { name:"Legacy BI Tool",      key:"shld_live_•••••••••••••9d44", created:"Aug 5, 2024",  last:"45d ago",   scope:"read:analytics" },
];

export default function AccessPage() {
  const [search, setSearch] = useState("");
  const filtered = MEMBERS.filter((m) =>
    !search || [m.name, m.email, m.role].some((s) => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="p-3 sm:p-6 space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Users className="h-5 w-5 text-info" />
            User & Access Management
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">{MEMBERS.filter((m) => m.status === "active").length} active members · {MEMBERS.filter((m) => !m.mfa).length} without MFA</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg bg-critical/10 border border-critical/20 px-4 py-2 text-sm text-critical hover:bg-critical/15 transition-colors">
          <Plus className="h-4 w-4" />
          Invite Member
        </button>
      </div>

      {/* MFA warning */}
      {MEMBERS.some((m) => !m.mfa && m.status === "active") && (
        <div className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/5 px-3 py-3 sm:px-5 sm:py-4">
          <Shield className="h-5 w-5 text-warning shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-semibold text-warning">MFA not enabled for {MEMBERS.filter((m) => !m.mfa && m.status === "active").length} user(s)</div>
            <div className="text-xs text-muted-foreground mt-1">
              Enforce MFA organisation-wide to meet SOC2 CC6.1 requirements.{" "}
              <button className="text-warning hover:underline">Enforce now →</button>
            </div>
          </div>
        </div>
      )}

      {/* Members table */}
      <div className="rounded-xl border border-border bg-surface-1 overflow-hidden">
        <div className="flex items-center gap-3 px-3 py-3 sm:px-5 sm:py-3.5 border-b border-border">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search members..."
            aria-label="Search members"
            className="flex-1 bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)] focus-visible:rounded-sm min-w-0"
          />
        </div>
        <div className="hidden md:block">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="text-left px-5 py-3 font-medium">Member</th>
                <th className="text-left px-5 py-3 font-medium">Role</th>
                <th className="text-left px-5 py-3 font-medium">Status</th>
                <th className="text-left px-5 py-3 font-medium">MFA</th>
                <th className="text-left px-5 py-3 font-medium">Last seen</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((m) => (
                <tr
                  key={m.email}
                  className="hover:bg-surface-2/40 transition-colors"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-surface-3 flex items-center justify-center text-xs font-semibold border border-border">
                        {m.initials}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-foreground">{m.name}</div>
                        <div className="text-xs text-muted-foreground">{m.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`${ROLE_COLOR[m.role]} text-[10px] rounded px-1.5 py-0.5 font-mono`}>{m.role}</span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs capitalize font-mono ${STATUS_COLOR[m.status]}`}>{m.status}</span>
                  </td>
                  <td className="px-5 py-3">
                    {m.mfa
                      ? <span className="badge-safe text-[10px] rounded px-1.5 py-0.5">Enabled</span>
                      : <span className="badge-critical text-[10px] rounded px-1.5 py-0.5">Disabled</span>
                    }
                  </td>
                  <td className="px-5 py-3">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />{m.lastSeen}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <button aria-label={`Actions for ${m.name}`} className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]">
                      <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
            <div className="md:hidden divide-y divide-border">
              {filtered.map((m) => (
                <div key={m.email} className="px-3 py-2.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="h-7 w-7 rounded-lg bg-surface-3 flex items-center justify-center text-[10px] font-semibold border border-border shrink-0">{m.initials}</div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-foreground truncate">{m.name}</div>
                        <div className="text-[11px] text-muted-foreground truncate">{m.email}</div>
                      </div>
                    </div>
                    <button aria-label={`Actions for ${m.name}`} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]">
                      <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className={`${ROLE_COLOR[m.role]} text-[10px] rounded px-1.5 py-0.5 font-mono`}>{m.role}</span>
                    <span className={`capitalize font-mono text-[10px] ${STATUS_COLOR[m.status]}`}>{m.status}</span>
                    {m.mfa
                      ? <span className="badge-safe text-[10px] rounded px-1 py-0.5">MFA</span>
                      : <span className="badge-critical text-[10px] rounded px-1 py-0.5">No MFA</span>
                    }
                    <span className="text-muted-foreground ml-auto text-[10px] flex items-center gap-1 shrink-0"><Clock className="h-2.5 w-2.5" />{m.lastSeen}</span>
                  </div>
                </div>
              ))}
            </div>
      </div>

      {/* API Keys */}
      <div className="rounded-xl border border-border bg-surface-1 overflow-hidden">
        <div className="flex items-center justify-between px-3 py-3 sm:px-5 sm:py-3.5 border-b border-border">
          <div className="flex items-center gap-2">
            <Key className="h-4 w-4 text-warning" />
            <h2 className="text-sm font-semibold">API Keys</h2>
          </div>
          <button className="inline-flex items-center gap-1.5 min-h-6 px-2 py-1 text-xs text-info hover:underline">
            <Plus className="h-3.5 w-3.5" />
            Generate key
          </button>
        </div>
        <div className="divide-y divide-border">
          {API_KEYS.map((k) => (
            <div key={k.name} className="px-3 py-3 sm:px-5 sm:py-3.5 hover:bg-surface-2/40 transition-colors space-y-1.5 sm:space-y-0 sm:flex sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="text-sm font-medium">{k.name}</div>
                <div className="flex items-center gap-3 mt-0.5">
                  <code className="font-mono text-xs text-muted-foreground truncate">{k.key}</code>
                  <span className="text-[10px] text-muted-foreground border border-border rounded px-1.5 py-px shrink-0 hidden sm:inline">{k.scope}</span>
                </div>
              </div>
              <div className="flex items-center justify-between sm:block sm:text-right text-xs text-muted-foreground">
                <div>Used {k.last}</div>
                <div className="text-[10px] mt-0.5">Created {k.created}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

