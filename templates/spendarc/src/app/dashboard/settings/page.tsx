"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RefreshCw } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { USER_PROFILE, TEAM_MEMBERS } from "./settings-data";

const TABS = ["Profile", "Team", "Banks", "API Keys"] as const;
type Tab = (typeof TABS)[number];

function ProfileTab() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Personal information</CardTitle>
          <CardDescription>Update your name and contact details.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="settings-first">First name</Label>
              <Input id="settings-first" defaultValue={USER_PROFILE.firstName} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="settings-last">Last name</Label>
              <Input id="settings-last" defaultValue={USER_PROFILE.lastName} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="settings-email">Work email</Label>
            <Input id="settings-email" type="email" defaultValue={USER_PROFILE.email} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="settings-title">Job title</Label>
            <Input id="settings-title" defaultValue={USER_PROFILE.jobTitle} />
          </div>
          <Button>Save changes</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Security</CardTitle>
          <CardDescription>Update your password.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="settings-current-pw">Current password</Label>
            <Input id="settings-current-pw" type="password" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="settings-new-pw">New password</Label>
            <Input id="settings-new-pw" type="password" placeholder="Min. 8 characters" />
          </div>
          <Button variant="outline">Update password</Button>
        </CardContent>
      </Card>
    </div>
  );
}

function TeamTab() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base">Team members</CardTitle>
            <CardDescription>{TEAM_MEMBERS.length} members</CardDescription>
          </div>
          <Button size="sm">Invite member</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-0">
          {TEAM_MEMBERS.map((m) => (
            <div
              key={m.email}
              className="flex items-center justify-between border-b border-border/50 py-3 last:border-0"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {m.initials}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{m.name}</p>
                  <p className="text-xs text-muted-foreground">{m.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                  {m.role}
                </span>
                {m.role !== "Admin" && (
                  <button className="text-xs text-[var(--debit)] hover:underline">Remove</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* DEMO_CONTENT
 * Bank-account names below are demo placeholders. Real bank-name display
 * requires either (a) the developer's actual bank-linking integration showing
 * verified account labels, or (b) explicit licence to use the bank's
 * trademark. Shipping a kit with named real banks (Chase, SVB, BofA, etc.)
 * as "verified: true" connected accounts is Lanham Act §43(a) false-
 * affiliation exposure and FTC §5 deceptive-practices exposure. Replace
 * with your real connected-bank data — never display third-party bank
 * names you do not have a partnership with. */
const BANKS = [
  { name: "Demo Business Checking", last4: "4821", type: "checking", verified: true },
  { name: "Demo Operations Account", last4: "3302", type: "savings", verified: true },
];

function BanksTab() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Connected accounts</CardTitle>
              <CardDescription>Linked bank accounts for funding your {SITE_CONFIG.name} balance.</CardDescription>
            </div>
            <Button size="sm">Add account</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {BANKS.map((bank) => (
              <div
                key={bank.last4}
                className="flex items-center justify-between rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/30"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted text-lg font-bold text-muted-foreground">
                    🏦
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-foreground">{bank.name}</p>
                      {bank.verified && (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                          Verified
                        </span>
                      )}
                    </div>
                    <p className="num mt-1 text-xs text-muted-foreground">
                      {bank.type === "checking" ? "Checking" : "Savings"} •••• {bank.last4}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-[var(--debit)]">
                  Remove
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ApiKeysTab() {
  const [show, setShow] = useState(false);
  const apiKey = "demo_key_tlu05_aBcDeFgHiJkLmNoPqRsTuVwXyZ";
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-base">Production keys</CardTitle>
              <CardDescription>
                Use these secret keys to authenticate your server-side API requests. Do not share them publicly.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Live Secret Key</Label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Input
                  readOnly
                  value={show ? apiKey : "demo_key_tlu05_" + "•".repeat(32)}
                  className="num bg-muted/30 font-mono text-sm pr-20"
                />
                <button
                  onClick={() => setShow((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  {show ? "Hide" : "Reveal"}
                </button>
              </div>
              <Button variant="secondary" onClick={handleCopy} className="w-20">
                {copied ? "Copied!" : "Copy"}
              </Button>
            </div>
          </div>
          
          <Separator />
          
          <div className="flex items-start justify-between rounded-lg border border-[var(--pending)]/30 bg-[var(--pending)]/5 p-4">
            <div>
              <h4 className="text-sm font-semibold text-foreground">Rotate API key</h4>
              <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                Rotating your key will instantly invalidate the current one. Any applications using the old key will fail.
              </p>
            </div>
            <Button variant="outline" size="sm" className="shrink-0 border-[var(--pending)]/50 text-[var(--pending)] hover:bg-[var(--pending)]/10 hover:text-[var(--pending)]">
              <RefreshCw className="mr-2 h-3.5 w-3.5" />
              Rotate key
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Webhooks</CardTitle>
          <CardDescription>Listen for real-time events on your {SITE_CONFIG.name} account.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center text-sm text-muted-foreground">
            <p>No webhook endpoints configured.</p>
            <Button variant="link" className="mt-2 text-primary">Add an endpoint &rarr;</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("Profile");

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground">Manage your account, team, and integrations.</p>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Settings sections"
          className="flex gap-1 border-b border-border"
        >
          {TABS.map((tab) => {
            const panelId = `settings-panel-${tab.toLowerCase().replace(/\s+/g, "-")}`;
            const tabId = `settings-tab-${tab.toLowerCase().replace(/\s+/g, "-")}`;
            return (
              <button
                key={tab}
                role="tab"
                id={tabId}
                aria-selected={activeTab === tab}
                aria-controls={panelId}
                tabIndex={activeTab === tab ? 0 : -1}
                onClick={() => setActiveTab(tab)}
                onKeyDown={(e) => {
                  const idx = TABS.indexOf(tab);
                  if (e.key === "ArrowRight") {
                    const next = TABS[(idx + 1) % TABS.length];
                    if (next) setActiveTab(next);
                  }
                  if (e.key === "ArrowLeft") {
                    const prev = TABS[(idx - 1 + TABS.length) % TABS.length];
                    if (prev) setActiveTab(prev);
                  }
                }}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === tab
                    ? "border-b-2 border-primary text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {TABS.map((tab) => {
          const panelId = `settings-panel-${tab.toLowerCase().replace(/\s+/g, "-")}`;
          const tabId = `settings-tab-${tab.toLowerCase().replace(/\s+/g, "-")}`;
          return (
            <div
              key={tab}
              role="tabpanel"
              id={panelId}
              aria-labelledby={tabId}
              tabIndex={0}
              hidden={activeTab !== tab}
            >
              {tab === "Profile" && <ProfileTab />}
              {tab === "Team" && <TeamTab />}
              {tab === "Banks" && <BanksTab />}
              {tab === "API Keys" && <ApiKeysTab />}
            </div>
          );
        })}
      </div>
    </DashboardShell>
  );
}
