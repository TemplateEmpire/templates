'use client';

/* DEMO_CONTENT
 * Patient-portal settings page populated with fictional account details
 * for mock patient "Eleanor Hartman" (eleanor.hartman@example.com). All
 * profile fields, addresses, and emergency contacts are placeholder
 * fixtures. Replace with a real authenticated profile + preferences
 * backend before production use.
 */
import { useState } from 'react';
import { motion, AnimatePresence } from "motion/react";
import { useMotionSafe } from "@/lib/motion";
import {
  User, Bell, Building2, Shield, Database,
  Lock, Monitor, Download, ExternalLink,
  FileText,
} from 'lucide-react';
import { PortalShell } from '@/components/portal/portal-shell';
import { cn } from '@/lib/utils';
import { CommunicationSettingsTab, PersonalSettingsTab, Toggle } from './portal-settings-tabs';

/* ── Types ───────────────────────────────────────────────────────── */

type SettingsTab = 'personal' | 'communication' | 'pharmacy' | 'security' | 'privacy';

/* ── Data ────────────────────────────────────────────────────────── */

const TABS: { key: SettingsTab; label: string; icon: React.ElementType }[] = [
  { key: 'personal',      label: 'Personal Info',   icon: User      },
  { key: 'communication', label: 'Communication',   icon: Bell      },
  { key: 'pharmacy',      label: 'Pharmacy & Insurance', icon: Building2 },
  { key: 'security',      label: 'Security',        icon: Shield    },
  { key: 'privacy',       label: 'Data & Privacy',  icon: Database  },
];

export default function PortalSettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('personal');
  const prefersReducedMotion = !useMotionSafe();

  // Communication preferences
  const [comms, setComms] = useState({
    emailNotifications: true,
    smsNotifications: true,
    reminder24hr: true,
    reminder2hr: false,
    labResultNotifications: true,
    dnd: false,
    emailAppointments: true,
    emailResults: true,
    emailBilling: false,
    smsAppointments: true,
    smsUrgent: true,
    pushMessages: true,
    pushResults: true,
  });

  // Security
  const [twoFactor, setTwoFactor] = useState(false);

  // Privacy
  const [privacy, setPrivacy] = useState({
    researchParticipation: false,
    deidentifiedSharing: false,
    marketingComms: false,
  });
  const [exportFormat, setExportFormat] = useState<'pdf' | 'fhir' | 'csv'>('pdf');

  return (
    <PortalShell>
      <div>
        <h1 className="text-xl font-semibold text-foreground mb-6">Settings</h1>
        <div className="flex gap-6 flex-col md:flex-row">
          {/* Sidebar tabs */}
          <nav className="flex md:flex-col gap-1 md:w-52 shrink-0 overflow-x-auto" aria-label="Settings sections">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left min-h-[44px] whitespace-nowrap',
                    activeTab === tab.key
                      ? 'bg-accent text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                  aria-current={activeTab === tab.key ? 'page' : undefined}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={false}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: prefersReducedMotion ? 0 : -12 }}
                transition={{ duration: 0.2 }}
              >
                {/* Personal Information */}
                {activeTab === 'personal' && <PersonalSettingsTab />}
                {/* Communication Preferences */}
                {activeTab === 'communication' && (
                  <CommunicationSettingsTab comms={comms} setComms={setComms} />
                )}
                {/* Pharmacy & Insurance */}
                {activeTab === 'pharmacy' && (
                  <div className="space-y-4">
                    {/* Pharmacy */}
                    <div className="rounded-xl border border-border bg-card p-6">
                      <h3 className="font-semibold text-foreground mb-1">Pharmacy</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Where your prescriptions are sent.
                      </p>
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                          <Building2 className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground">Metro Pharmacy</p>
                          <p className="text-xs text-muted-foreground mt-0.5">456 Main St, Springfield, CA 94102</p>
                        </div>
                        <button className="h-9 px-3 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:bg-muted transition-colors min-h-[44px]">
                          Change pharmacy
                        </button>
                      </div>
                    </div>

                    {/* Insurance */}
                    <div className="rounded-xl border border-border bg-card p-6">
                      <h3 className="font-semibold text-foreground mb-1">Insurance</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Your current insurance on file.
                      </p>
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                          <Shield className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground">Aetna PPO</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Group 12345 &middot; Member ID: EH-789012
                          </p>
                        </div>
                        <button className="h-9 px-3 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:bg-muted transition-colors min-h-[44px]">
                          Update insurance
                        </button>
                      </div>
                    </div>

                    {/* Recent Prescriptions */}
                    <div className="rounded-xl border border-border bg-card overflow-hidden">
                      <div className="p-5 border-b border-border">
                        <h3 className="font-semibold text-foreground">Recent Prescriptions</h3>
                      </div>
                      <div className="divide-y divide-border">
                        {[
                          { drug: 'Metformin 1500mg ER', date: 'May 15, 2025', pharmacy: 'CVS Market St', status: 'Picked up', statusClass: 'text-severity-success' },
                          { drug: 'Lisinopril 10mg', date: 'May 1, 2025', pharmacy: 'CVS Market St', status: 'Ready', statusClass: 'text-severity-info' },
                          { drug: 'Atorvastatin 20mg', date: 'Apr 20, 2025', pharmacy: 'CVS Market St', status: 'Processing', statusClass: 'text-severity-warning' },
                        ].map((rx) => (
                          <div key={rx.drug} className="flex items-center justify-between gap-4 px-5 py-3.5">
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-foreground">{rx.drug}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">{rx.date} &middot; {rx.pharmacy}</p>
                            </div>
                            <span className={cn('text-xs font-semibold shrink-0', rx.statusClass)}>{rx.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Insurance Claims */}
                    <div className="rounded-xl border border-border bg-card overflow-hidden">
                      <div className="p-5 border-b border-border">
                        <h3 className="font-semibold text-foreground">Insurance Claims</h3>
                      </div>
                      <div className="divide-y divide-border">
                        {[
                          { date: 'Nov 28, 2024', service: 'Office Visit: Dr. Chen', billed: '$285.00', covered: '$250.00', responsibility: '$35.00' },
                          { date: 'Nov 20, 2024', service: 'Lab: Comprehensive Metabolic Panel', billed: '$145.00', covered: '$145.00', responsibility: '$0.00' },
                        ].map((claim) => (
                          <div key={claim.date + claim.service} className="px-5 py-3.5">
                            <div className="flex items-start justify-between gap-4">
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-foreground">{claim.service}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">{claim.date}</p>
                              </div>
                            </div>
                            <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                              <span>Billed: {claim.billed}</span>
                              <span>Covered: {claim.covered}</span>
                              <span>Your cost: <strong className="text-foreground">{claim.responsibility}</strong></span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Security */}
                {activeTab === 'security' && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-border bg-card p-6 space-y-5">
                      <div>
                        <h3 className="font-semibold text-foreground mb-1">Security</h3>
                        <p className="text-sm text-muted-foreground">
                          Protect your account and health information.
                        </p>
                      </div>

                      {/* Change password */}
                      <div className="flex items-center justify-between gap-4 py-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                            <Lock className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">Password</p>
                            <p className="text-xs text-muted-foreground mt-0.5">Last changed 45 days ago</p>
                          </div>
                        </div>
                        <button className="h-9 px-4 rounded-lg border border-border text-sm font-medium text-muted-foreground hover:bg-muted transition-colors min-h-[44px]">
                          Change password
                        </button>
                      </div>

                      {/* Two-factor */}
                      <div className="border-t border-border pt-4">
                        <Toggle
                          checked={twoFactor}
                          onChange={setTwoFactor}
                          label="Two-factor authentication"
                          description="Add an extra layer of security with a verification code on each login."
                        />
                      </div>
                    </div>

                    {/* Active sessions */}
                    <div className="rounded-xl border border-border bg-card overflow-hidden">
                      <div className="p-5 border-b border-border">
                        <h3 className="font-semibold text-foreground">Active Sessions</h3>
                      </div>
                      <ul className="divide-y divide-border">
                        <li className="flex items-center gap-4 px-5 py-4">
                          <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                            <Monitor className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground">Chrome on Windows</p>
                            <p className="text-xs text-muted-foreground mt-0.5">San Francisco, CA</p>
                          </div>
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-severity-success">
                            <span className="w-1.5 h-1.5 rounded-full bg-severity-success" />
                            Active now
                          </span>
                        </li>
                      </ul>
                    </div>

                    {/* Login History */}
                    <div className="rounded-xl border border-border bg-card overflow-hidden">
                      <div className="p-5 border-b border-border">
                        <h3 className="font-semibold text-foreground">Login History</h3>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-border text-left">
                              <th className="px-5 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date / Time</th>
                              <th className="px-5 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Device</th>
                              <th className="px-5 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Location</th>
                              <th className="px-5 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {[
                              { time: '2 hours ago', device: 'Chrome on Windows', location: 'San Francisco', status: 'Success' as const },
                              { time: 'Yesterday, 8:15 AM', device: 'Safari on iPhone', location: 'San Francisco', status: 'Success' as const },
                              { time: 'Apr 7, 3:42 PM', device: 'Chrome on Windows', location: 'San Francisco', status: 'Success' as const },
                              { time: 'Apr 5, 11:20 PM', device: 'Firefox on MacOS', location: 'Oakland', status: 'Failed' as const },
                              { time: 'Apr 4, 9:05 AM', device: 'Safari on iPhone', location: 'San Francisco', status: 'Success' as const },
                            ].map((entry, i) => (
                              <tr key={i}>
                                <td className="px-5 py-3 text-xs text-muted-foreground whitespace-nowrap">{entry.time}</td>
                                <td className="px-5 py-3 text-xs text-foreground whitespace-nowrap">{entry.device}</td>
                                <td className="px-5 py-3 text-xs text-muted-foreground whitespace-nowrap">{entry.location}</td>
                                <td className="px-5 py-3">
                                  <span className={cn(
                                    'text-xs font-semibold',
                                    entry.status === 'Success' ? 'text-severity-success' : 'text-severity-error'
                                  )}>
                                    {entry.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* Data & Privacy */}
                {activeTab === 'privacy' && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-border bg-card p-6 space-y-5">
                      <div>
                        <h3 className="font-semibold text-foreground mb-1">Data & Privacy</h3>
                        <p className="text-sm text-muted-foreground">
                          Manage your health data and review privacy policies.
                        </p>
                      </div>

                      <div className="space-y-3">
                        <button className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors">
                          <Download className="h-4 w-4" aria-hidden="true" />
                          Download my health records
                        </button>

                        <div className="flex flex-col gap-2">
                          <button className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            Request data deletion
                          </button>
                          <button className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            View HIPAA Notice of Privacy Practices
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Consent Preferences */}
                    <div className="rounded-xl border border-border bg-card p-6">
                      <h3 className="font-semibold text-foreground mb-1">Consent Preferences</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Control how your data is used beyond direct care.
                      </p>
                      <div className="divide-y divide-border">
                        <Toggle
                          checked={privacy.researchParticipation}
                          onChange={(v) => setPrivacy((p) => ({ ...p, researchParticipation: v }))}
                          label="Research participation"
                          description="Allow de-identified data to be used in approved clinical research studies."
                        />
                        <Toggle
                          checked={privacy.deidentifiedSharing}
                          onChange={(v) => setPrivacy((p) => ({ ...p, deidentifiedSharing: v }))}
                          label="De-identified data sharing"
                          description="Share anonymized health data with public health agencies for population health analysis."
                        />
                        <Toggle
                          checked={privacy.marketingComms}
                          onChange={(v) => setPrivacy((p) => ({ ...p, marketingComms: v }))}
                          label="Marketing communications"
                          description="Receive information about new services, wellness programs, and health tips."
                        />
                      </div>
                    </div>

                    {/* Export Format */}
                    <div className="rounded-xl border border-border bg-card p-6">
                      <h3 className="font-semibold text-foreground mb-1">Data Export Format</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Choose the format for your health record exports.
                      </p>
                      <div className="flex gap-2 flex-wrap">
                        {([
                          { key: 'pdf' as const, label: 'PDF', icon: FileText },
                          { key: 'fhir' as const, label: 'FHIR JSON', icon: Database },
                          { key: 'csv' as const, label: 'CSV', icon: Download },
                        ]).map((fmt) => {
                          const FmtIcon = fmt.icon;
                          return (
                            <button
                              key={fmt.key}
                              onClick={() => setExportFormat(fmt.key)}
                              className={cn(
                                'inline-flex items-center gap-2 h-10 px-4 rounded-lg border text-sm font-medium transition-colors',
                                exportFormat === fmt.key
                                  ? 'border-primary bg-primary/10 text-primary'
                                  : 'border-border text-muted-foreground hover:bg-muted'
                              )}
                            >
                              <FmtIcon className="h-4 w-4" aria-hidden="true" />
                              {fmt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}


