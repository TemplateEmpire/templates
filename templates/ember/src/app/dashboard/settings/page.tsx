"use client";

/* DEMO_CONTENT
 * Account-settings page populated with a fictional profile (Sarah Whitmore,
 * email sourced from SITE_CONFIG.demoUser) and placeholder billing / device
 * fixtures so the Settings UI has populated state in the demo build. Replace
 * with a real authenticated profile + persisted preferences backend before
 * production use.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Shield, Smartphone, Monitor, Laptop, User, CreditCard, Bell, Lock } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/config/site";

type Tab = "profile" | "billing" | "notifications" | "security";

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: "profile", label: "Profile & Account", icon: User },
  { id: "billing", label: "Billing & Usage", icon: CreditCard },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security & Access", icon: Lock },
];

const INVOICES = [
  { date: "Jan 1, 2026", amount: "$149.00", status: "Paid" },
  { date: "Dec 1, 2025", amount: "$149.00", status: "Paid" },
  { date: "Nov 1, 2025", amount: "$149.00", status: "Paid" },
];

const SESSIONS = [
  { label: "Current browser", sub: "Chrome on macOS \u00B7 Seattle, WA", icon: Monitor, current: true },
  { label: "iPhone 15 Pro", sub: "Safari \u00B7 Los Angeles, CA \u00B7 2 days ago", icon: Smartphone, current: false },
  { label: "MacBook Pro 14\u201D", sub: "Arc on macOS \u00B7 New York, NY \u00B7 5 days ago", icon: Laptop, current: false },
];

function ToggleSwitch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring) ${
        checked ? "bg-(--primary)" : "bg-(--border)"
      }`}
    >
      <span className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${checked ? "translate-x-6" : "translate-x-1"}`} />
    </button>
  );
}

function UsageCircle({ percentage, label, sub }: { percentage: number; label: string; sub: string }) {
  const dashArray = 2 * Math.PI * 36;
  const dashOffset = dashArray - (dashArray * percentage) / 100;
  
  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative w-24 h-24 mb-4">
        <svg className="w-full h-full transform -rotate-90">
          {/* Background Track */}
          <circle cx="48" cy="48" r="36" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-(--muted)" />
          {/* Animated Progress */}
          <motion.circle 
            cx="48" cy="48" r="36" 
            stroke="currentColor" 
            strokeWidth="6" 
            fill="transparent" 
            strokeLinecap="round"
            className="text-(--primary)"
            initial={{ strokeDasharray: dashArray, strokeDashoffset: dashArray }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center font-display font-bold text-lg text-(--fg)">
          {percentage}%
        </div>
      </div>
      <p className="font-semibold text-sm text-(--fg)">{label}</p>
      <p className="text-xs text-(--muted-fg) mt-0.5">{sub}</p>
    </div>
  );
}

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>("profile");

  // State
  const [fullName] = useState("Sarah Whitmore");
  const [profileEmail] = useState(SITE_CONFIG.demoUser.email);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [productUpdates, setProductUpdates] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-500 pb-12">
      <div>
        <h1 className="text-2xl font-display font-bold text-(--fg)">Workspace Settings</h1>
        <p className="text-(--muted-fg) text-sm mt-1">Manage your account configurations and subscription.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Left Sidebar Navigation */}
        <aside className="w-full md:w-56 lg:w-64 shrink-0 overflow-x-auto md:overflow-visible">
          <nav className="flex md:flex-col gap-1 min-w-max md:min-w-0" aria-label="Settings pages navigation">
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all group relative overflow-hidden",
                    active ? "text-(--fg) bg-(--card) card-shadow border border-(--border)" : "text-(--muted-fg) hover:text-(--fg) hover:bg-(--muted)/50 border border-transparent"
                  )}
                >
                  {active && (
                    <motion.div layoutId="setting-active-indicator" className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-1/2 bg-(--primary) rounded-r-full" />
                  )}
                  <t.icon size={18} className={cn("transition-colors", active ? "text-(--primary)" : "group-hover:text-(--fg)")} />
                  {t.label}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right Content Pane */}
        <main className="flex-1 min-w-0 w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              
              {/* === PROFILE TAB === */}
              {tab === "profile" && (
                <div className="space-y-6">
                  <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium overflow-hidden">
                    <div className="p-6 md:p-8 border-b border-(--border)">
                      <h2 className="text-lg font-display font-bold text-(--fg)">Profile Information</h2>
                      <p className="text-sm text-(--muted-fg) mt-1">Update your personal details and branding.</p>
                    </div>
                    <div className="p-6 md:p-8 space-y-6">
                      <div className="flex items-center gap-6">
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-(--primary) to-(--p-accent-900) flex items-center justify-center text-white text-3xl font-display font-bold shadow-[0_4px_20px_var(--glow-halo-soft)]">
                          SW
                        </div>
                        <div>
                          <Button size="default" variant="default" className="mb-2">Upload New Avatar</Button>
                          <p className="text-xs text-(--muted-fg)">JPG, GIF or PNG. Max size 2MB.</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                        <div className="space-y-2">
                          <label htmlFor="settings-full-name" className="text-sm font-semibold text-(--fg)">Full Name</label>
                          <Input id="settings-full-name" value={fullName} className="bg-(--bg) focus:ring-(--primary) transition-shadow" readOnly />
                        </div>
                        <div className="space-y-2">
                          <label htmlFor="settings-account-email" className="text-sm font-semibold text-(--fg)">Account Email</label>
                          <Input id="settings-account-email" value={profileEmail} className="bg-(--bg) focus:ring-(--primary) transition-shadow" readOnly />
                        </div>
                      </div>
                    </div>
                    <div className="p-4 md:px-8 bg-(--muted)/20 border-t border-(--border) flex justify-end">
                      <Button variant="default">Save Changes</Button>
                    </div>
                  </SpotlightCard>
                </div>
              )}

              {/* === BILLING TAB === */}
              {tab === "billing" && (
                <div className="space-y-6">
                  {/* Current Plan Bento */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <SpotlightCard className="col-span-1 lg:col-span-2 bg-(--card) border border-(--border) rounded-2xl card-shadow-premium p-6 md:p-8 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h2 className="text-xl font-display font-bold text-(--fg)">Enterprise Plan</h2>
                          <Badge variant="default">Active</Badge>
                        </div>
                        <p className="text-sm text-(--muted-fg)">$149.00 per month. Next charge on Jan 1, 2027.</p>
                      </div>
                      <Button variant="secondary" className="shrink-0 bg-(--muted) hover:bg-(--border)">Manage Plan</Button>
                    </SpotlightCard>
                    <SpotlightCard className="col-span-1 bg-gradient-to-br from-(--p-accent-600) to-(--p-accent-700) rounded-2xl p-6 md:p-8 text-white relative overflow-hidden flex flex-col justify-center">
                      <div className="absolute inset-0 bg-[url('/noise.png')] opacity-20 mix-blend-overlay" />
                      <div className="relative z-10 text-center">
                        <h3 className="font-bold font-display text-lg mb-1">Need more power?</h3>
                        <p className="text-xs text-white/80 mb-4">Contact sales for custom limits.</p>
                        <Button className="w-full bg-white text-(--p-accent-600) hover:bg-white/90">Upgrade Limits</Button>
                      </div>
                    </SpotlightCard>
                  </div>

                  {/* Visual Usage Widget */}
                  <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium p-6 md:p-8">
                    <h2 className="text-lg font-display font-bold text-(--fg) mb-6">Resource Allocation</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 divide-x divide-(--border)">
                      <UsageCircle percentage={85} label="API Requests" sub="85k / 100k" />
                      <UsageCircle percentage={42} label="Compute Hrs" sub="420 / 1000" />
                      <UsageCircle percentage={92} label="Storage" sub="92GB / 100GB" />
                      <UsageCircle percentage={15} label="Team Seats" sub="3 / 20 Seats" />
                    </div>
                  </SpotlightCard>

                  {/* Invoices */}
                  <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium overflow-hidden">
                    <div className="p-6 border-b border-(--border)">
                      <h2 className="text-lg font-display font-bold text-(--fg)">Billing History</h2>
                    </div>
                    <table className="w-full text-sm text-left whitespace-nowrap">
                      <thead className="bg-(--muted)/20 border-b border-(--border)">
                        <tr>
                          <th className="px-6 py-3 font-semibold text-(--muted-fg)">Invoice Date</th>
                          <th className="px-6 py-3 font-semibold text-(--muted-fg)">Amount</th>
                          <th className="px-6 py-3 font-semibold text-(--muted-fg)">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-(--border)">
                        {INVOICES.map((inv, i) => (
                          <tr key={i} className="hover:bg-(--muted)/10">
                            <td className="px-6 py-4 font-medium text-(--fg)">{inv.date}</td>
                            <td className="px-6 py-4 text-(--muted-fg)">{inv.amount}</td>
                            <td className="px-6 py-4">
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-severity-success/10 text-severity-success border border-severity-success/20">
                                {inv.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </SpotlightCard>
                </div>
              )}

              {/* === SECURITY TAB === */}
              {tab === "security" && (
                <div className="space-y-6">
                  {/* Atmospheric 2FA Wrapper */}
                  <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium relative overflow-hidden group">
                    <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(45deg, currentcolor 25%, transparent 25%, transparent 50%, currentcolor 50%, currentcolor 75%, transparent 75%, transparent)', backgroundSize: '16px 16px' }} />
                    <div className="relative z-10 p-6 md:p-8 flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-severity-success/10 border border-severity-success/20 flex items-center justify-center text-severity-success shrink-0 shadow-[0_0_15px_var(--glow-success-soft)]">
                          <Shield size={24} />
                        </div>
                        <div>
                          <h3 className="text-lg font-display font-bold text-(--fg) mb-1">Two-Factor Authentication</h3>
                          <p className="text-sm text-(--muted-fg) max-w-md">Your account is highly secure. You are currently using an authenticator app for secondary verification.</p>
                        </div>
                      </div>
                      <ToggleSwitch checked={twoFactorEnabled} onChange={setTwoFactorEnabled} />
                    </div>
                  </SpotlightCard>

                  {/* Active Sessions */}
                  <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium overflow-hidden">
                    <div className="p-6 md:p-8 border-b border-(--border)">
                      <h2 className="text-lg font-display font-bold text-(--fg)">Active Sessions</h2>
                      <p className="text-sm text-(--muted-fg) mt-1">Review the devices currently logged into your account.</p>
                    </div>
                    <ul className="divide-y divide-(--border)">
                      {SESSIONS.map((session, i) => (
                        <li key={i} className="p-6 md:p-8 flex items-center justify-between gap-4 hover:bg-(--muted)/10 transition-colors">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-(--muted)/50 flex items-center justify-center shrink-0 border border-(--border) relative">
                              <session.icon size={20} className="text-(--muted-fg)" />
                              {session.current && (
                                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-severity-success opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-3 w-3 bg-severity-success border-2 border-(--card)"></span>
                                </span>
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-(--fg) text-sm mb-0.5">{session.label}</p>
                              <p className="text-xs text-(--muted-fg)">{session.sub}</p>
                            </div>
                          </div>
                          {!session.current && (
                            <Button variant="secondary" className="text-xs bg-(--bg) text-(--destructive) hover:text-(--destructive) hover:bg-(--destructive)/10 border-transparent hover:border-(--destructive)/20">
                              Revoke
                            </Button>
                          )}
                        </li>
                      ))}
                    </ul>
                  </SpotlightCard>
                </div>
              )}

              {/* === NOTIFICATIONS TAB === */}
              {tab === "notifications" && (
                <div className="space-y-6">
                  <SpotlightCard className="bg-(--card) border border-(--border) rounded-2xl card-shadow-premium overflow-hidden">
                    <div className="p-6 md:p-8 border-b border-(--border)">
                      <h2 className="text-lg font-display font-bold text-(--fg)">Communication Preferences</h2>
                      <p className="text-sm text-(--muted-fg) mt-1">Control how {SITE_CONFIG.name} Intelligence alerts you.</p>
                    </div>
                    <div className="divide-y divide-(--border)">
                      {[
                        { title: "Email Notifications", desc: "Critical alerts sent directly to your inbox.", state: emailNotifs, setState: setEmailNotifs },
                        { title: "Product Updates", desc: "Changelogs, new features, and version releases.", state: productUpdates, setState: setProductUpdates },
                        { title: "Weekly Digest", desc: "A robust rollup of your workspace telemetry every Monday.", state: weeklyDigest, setState: setWeeklyDigest },
                      ].map((item, i) => (
                        <div key={i} className="p-6 md:px-8 flex items-center justify-between hover:bg-(--muted)/10 transition-colors">
                          <div className="pr-8">
                            <p className="font-semibold text-sm text-(--fg) mb-1">{item.title}</p>
                            <p className="text-xs text-(--muted-fg)">{item.desc}</p>
                          </div>
                          <ToggleSwitch checked={item.state} onChange={item.setState} />
                        </div>
                      ))}
                    </div>
                  </SpotlightCard>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
