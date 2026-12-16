"use client";

/* DEMO_CONTENT — This page ships illustrative organisation settings (org name,
   reporting period, notification preferences). Wire each field to your real
   user/org preference store before publishing. */

import { useState, useRef, useCallback } from "react";
import { motion } from "motion/react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DemoNotice } from "@/components/ui/demo-notice";
import { cn } from "@/lib/utils";
import {
  Building2, CalendarDays, Database, Puzzle, Bell,
  CheckCircle2, XCircle, RefreshCw, Upload, Plus, Plug,
} from "lucide-react";

const TABS = [
  { id: "org",       label: "Organisation",     icon: Building2    },
  { id: "periods",   label: "Reporting Periods", icon: CalendarDays },
  { id: "sources",   label: "Data Sources",      icon: Database     },
  { id: "integrations", label: "Integrations",   icon: Puzzle       },
  { id: "notifications", label: "Notifications", icon: Bell         },
] as const;

type TabId = (typeof TABS)[number]["id"];

/* ── Organisation ─────────────────────────────────────────────────── */
function OrgTab() {
  const [form, setForm] = useState({
    company: "Boreal", industry: "Manufacturing", reportYear: "FY 2025",
    fyStart: "January", headcount: "1200", country: "United States",
  });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((p) => ({ ...p, [k]: e.target.value }));

  return (
    <div className="space-y-5 max-w-lg">
      <h2 className="text-sm font-semibold text-foreground">Organisation details</h2>
      <div className="grid grid-cols-1 gap-4">
        {([
          { label: "Company name",       key: "company"    as const, opts: null },
          { label: "Reporting year",     key: "reportYear" as const, opts: ["FY 2025","FY 2024","FY 2023"] },
          { label: "Fiscal year start",  key: "fyStart"    as const, opts: ["January","April","July","October"] },
          { label: "Employee headcount", key: "headcount"  as const, opts: null },
          { label: "HQ Country",         key: "country"    as const, opts: null },
        ] satisfies { label: string; key: keyof typeof form; opts: string[] | null }[]).map(({ label, key, opts }) => {
          const inputId = `org-field-${key}`;
          return (
          <div key={key} className="space-y-1.5">
            <label htmlFor={inputId} className="text-sm font-medium text-foreground">{label}</label>
            {opts === null ? (
              <Input id={inputId} value={form[key]} onChange={set(key)} className="h-9" />
            ) : (
              <select
                id={inputId}
                value={form[key]}
                onChange={set(key)}
                className="h-9 w-full rounded-lg border border-input bg-input px-3 text-sm text-foreground"
              >
                {opts.map((o) => <option key={o}>{o}</option>)}
              </select>
            )}
          </div>
          );
        })}
        <div className="space-y-1.5">
          <label htmlFor="org-field-industry" className="text-sm font-medium text-foreground">Industry</label>
          <select
            id="org-field-industry"
            value={form.industry}
            onChange={set("industry")}
            className="h-9 w-full rounded-lg border border-input bg-input px-3 text-sm text-foreground"
          >
            {["Manufacturing","Retail","Services","Technology","Energy","Other"].map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
      </div>
      <Button size="sm" className="mt-2 min-h-11 min-w-11">Save changes</Button>
    </div>
  );
}

/* ── Reporting Periods ────────────────────────────────────────────── */
function PeriodsTab() {
  const periods = [
    { label: "FY 2025 (Jan–Dec)", status: "Active" as const },
    { label: "FY 2024 (Jan–Dec)", status: "Past"   as const },
    { label: "FY 2023 (Jan–Dec)", status: "Past"   as const },
  ];
  return (
    <div className="space-y-5 max-w-lg">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground">Reporting periods</h2>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs min-h-11 min-w-11">
          <Plus className="h-3.5 w-3.5" /> Add period
        </Button>
      </div>
      <div className="space-y-2">
        {periods.map((p) => (
          <div key={p.label} className="flex items-center justify-between px-4 py-3 rounded-lg border border-border bg-card">
            <span className="text-sm text-foreground">{p.label}</span>
            <span className={cn(
              "text-xs font-semibold px-2 py-0.5 rounded-full border",
              p.status === "Active"
                ? "bg-[color:var(--positive)]/10 text-[color:var(--positive-text)] border-[color:var(--positive)]/20"
                : "bg-muted text-muted-foreground border-border",
            )}>
              {p.status}
            </span>
          </div>
        ))}
      </div>
      <div className="rounded-lg border-2 border-dashed border-border px-4 py-8 text-center space-y-2">
        <Upload className="h-6 w-6 mx-auto text-muted-foreground" />
        <p className="text-sm font-medium text-foreground">Historical import</p>
        <p className="text-xs text-muted-foreground">Drag &amp; drop a CSV or click to browse</p>
        <Button size="sm" variant="outline" className="text-xs min-h-11 min-w-11">Browse files</Button>
      </div>
    </div>
  );
}

/* ── Data Sources ─────────────────────────────────────────────────── */
function SourcesTab() {
  const sources = [
    { name: "Utility API",       connected: true,  lastSync: "Last sync: 2h ago",   action: "Sync now",    actionIcon: RefreshCw },
    { name: "ERP System",        connected: false, lastSync: "Not connected",       action: "Connect",     actionIcon: Plug      },
    { name: "Fleet Management",  connected: true,  lastSync: "Last sync: 1d ago",   action: "Sync now",    actionIcon: RefreshCw },
    { name: "Manual Upload",     connected: true,  lastSync: "Active",              action: "Upload CSV",  actionIcon: Upload    },
  ];
  return (
    <div className="space-y-4 max-w-lg">
      <h2 className="text-sm font-semibold text-foreground">Data source connections</h2>
      {sources.map((s) => (
        <div key={s.name} className="flex items-center gap-3 px-4 py-3.5 rounded-lg border border-border bg-card">
          <div className={cn(
            "h-8 w-8 rounded-lg flex items-center justify-center shrink-0",
            s.connected ? "bg-[color:var(--positive)]/10 text-[color:var(--positive-text)]" : "bg-muted text-muted-foreground",
          )}>
            {s.connected ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground">{s.name}</p>
            <p className="text-xs text-muted-foreground">{s.lastSync}</p>
          </div>
          <Badge variant={s.connected ? "default" : "outline"} className="text-[10px] shrink-0">
            {s.connected ? "Connected" : "Not connected"}
          </Badge>
          <Button size="sm" variant={s.connected ? "outline" : "default"} className="gap-1.5 text-xs shrink-0 min-h-11 min-w-11">
            <s.actionIcon className="h-3.5 w-3.5" /> {s.action}
          </Button>
        </div>
      ))}
    </div>
  );
}

/* ── Integrations ─────────────────────────────────────────────────── */
function IntegrationsTab() {
  const integrations = [
    { name: "SAP",           connected: true  },
    { name: "Salesforce",    connected: false },
    { name: "Oracle",        connected: false },
    { name: "Workday",       connected: true  },
    { name: "Microsoft 365", connected: true  },
    { name: "Custom API",    connected: false },
  ];
  return (
    <div className="space-y-4 max-w-lg">
      <h2 className="text-sm font-semibold text-foreground">Available integrations</h2>
      <div className="grid grid-cols-2 gap-3">
        {integrations.map((int) => (
          <div key={int.name} className="flex flex-col gap-3 px-4 py-4 rounded-lg border border-border bg-card">
            <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center text-xs font-bold text-foreground">
              {int.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-foreground leading-tight">{int.name}</p>
              <Button size="sm" variant={int.connected ? "secondary" : "outline"} className="text-xs h-7 px-2.5 shrink-0">
                {int.connected ? "Connected" : "Connect"}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Notifications ────────────────────────────────────────────────── */
function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className="relative flex h-11 w-11 items-center justify-center rounded-lg shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span
        aria-hidden="true"
        className={cn(
          "relative block h-5 w-9 rounded-full transition-colors",
          on ? "bg-[color:var(--scope-1)]" : "bg-border",
        )}
      >
        <span className={cn(
          "absolute top-0.5 h-4 w-4 rounded-full bg-white dark:bg-foreground shadow transition-transform",
          on ? "translate-x-4" : "translate-x-0.5",
        )} />
      </span>
    </button>
  );
}

function NotificationsTab() {
  const [settings, setSettings] = useState({
    threshold: true,
    supplierData: false,
    reportReady: true,
    digest: true,
    deadlines: false,
  });
  const items: { key: keyof typeof settings; label: string; desc: string }[] = [
    { key: "threshold",   label: "Emissions threshold exceeded", desc: ">10% increase triggers an alert" },
    { key: "supplierData",label: "New supplier data available",  desc: "When a vendor submits updated figures" },
    { key: "reportReady", label: "Report ready for review",      desc: "Draft report is awaiting your sign-off" },
    { key: "digest",      label: "Monthly digest email",         desc: "Summary of month-end emissions data" },
    { key: "deadlines",   label: "CSRD deadline reminders",      desc: "30, 14, and 7 days before filing" },
  ];
  return (
    <div className="space-y-4 max-w-lg">
      <h2 className="text-sm font-semibold text-foreground">Notification preferences</h2>
      {items.map((item) => (
        <div key={item.key} className="flex items-center justify-between gap-4 px-4 py-3.5 rounded-lg border border-border bg-card">
          <div>
            <p className="text-sm font-medium text-foreground">{item.label}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
          </div>
          <Toggle on={settings[item.key]} onChange={(v) => setSettings((p) => ({ ...p, [item.key]: v }))} label={item.label} />
        </div>
      ))}
    </div>
  );
}

const TAB_CONTENT: Record<TabId, React.ReactNode> = {
  org:           <OrgTab />,
  periods:       <PeriodsTab />,
  sources:       <SourcesTab />,
  integrations:  <IntegrationsTab />,
  notifications: <NotificationsTab />,
};

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabId>("org");
  const tabRefs = useRef<Map<TabId, HTMLButtonElement>>(new Map());

  const handleTabKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>, currentId: TabId) => {
      const ids = TABS.map((t) => t.id) as TabId[];
      const currentIndex = ids.indexOf(currentId);
      let nextIndex: number | null = null;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        nextIndex = (currentIndex + 1) % ids.length;
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        nextIndex = (currentIndex - 1 + ids.length) % ids.length;
      }

      if (nextIndex !== null) {
        const nextId = ids[nextIndex] as TabId;
        setActiveTab(nextId);
        tabRefs.current.get(nextId)?.focus();
      }
    },
    [],
  );

  return (
    <>
      {/* CUSTOMISE: DELETE this <DemoNotice> once real settings state is wired. */}
      <DemoNotice>
        Organisation name, reporting period defaults, and notification
        preferences shown here are illustrative placeholders. Wire each field
        to your real user/org preference store before publishing.
      </DemoNotice>
      <div className="animate-fade-up flex flex-col gap-4 sm:flex-row sm:gap-5 min-h-[500px]">
        {/* Tab sidebar */}
        <div role="tablist" aria-label="Settings sections" className="grid grid-cols-3 gap-1 sm:grid-cols-1 sm:w-52 sm:shrink-0">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                aria-controls={`settings-panel-${tab.id}`}
                id={`settings-tab-${tab.id}`}
                tabIndex={active ? 0 : -1}
                ref={(el) => {
                  if (el) tabRefs.current.set(tab.id, el);
                  else tabRefs.current.delete(tab.id);
                }}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, tab.id)}
                className={cn(
                  "relative flex items-center gap-2 sm:gap-2.5 px-2 sm:px-3 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm transition-colors",
                  active
                    ? "text-[color:var(--scope-1)] font-medium"
                    : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="settings-active"
                    className="absolute inset-0 rounded-lg bg-[color:var(--scope-1)]/10"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 z-10 h-5 w-[3px] rounded-r-full bg-[color:var(--scope-1)] hidden sm:block" />
                )}
                <tab.icon className="relative z-10 h-4 w-4 shrink-0" />
                <span className="relative z-10 truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        <div
          role="tabpanel"
          id={`settings-panel-${activeTab}`}
          aria-labelledby={`settings-tab-${activeTab}`}
          className="flex-1 bg-card rounded-xl border border-border p-4 sm:p-6 min-w-0"
        >
          <div key={activeTab} className="animate-fade-up">
            {TAB_CONTENT[activeTab]}
          </div>
        </div>
      </div>
    </>
  );
}
