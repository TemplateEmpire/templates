'use client';

/* DEMO_CONTENT
 * Provider settings page with placeholder profile data ("Dr. Chen",
 * dr.chen@example.com). All fields are fictional fixtures so the
 * Settings UI has something to render in the demo build. Replace with
 * a real backend (auth context + persisted preferences) before going
 * live — the email shown here is mock data, not a live mailbox.
 */
import { useState } from 'react';
import { motion, AnimatePresence } from "motion/react";
import { useMotionSafe } from "@/lib/motion";
import {
  User, Lock, Bell, Smartphone,
  Laptop, Tablet, Smartphone as Phone, X,
} from 'lucide-react';
import { SITE_CONFIG } from "@/config/site";
import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { cn } from '@/lib/utils';
import { PrivacySettingsTab, ProfileSettingsTab, Toggle } from './provider-settings-tabs';

type SettingsTab = 'profile' | 'privacy' | 'notifications' | 'devices';

const TABS: { key: SettingsTab; label: string; icon: React.ElementType }[] = [
  { key: 'profile',       label: 'Profile',            icon: User        },
  { key: 'privacy',       label: 'Privacy',            icon: Lock        },
  { key: 'notifications', label: 'Notifications',      icon: Bell        },
  { key: 'devices',       label: 'Connected Devices',  icon: Smartphone  },
];

const DEVICES = [
  { id: 'dev-1', name: 'iPhone 14 Pro',  icon: Phone,   lastSync: '2025-06-09 · 08:42 AM', trusted: true  },
  { id: 'dev-2', name: 'iPad Air',        icon: Tablet,  lastSync: '2025-06-08 · 6:15 PM',  trusted: true  },
  { id: 'dev-3', name: 'MacBook Pro',     icon: Laptop,  lastSync: '2025-06-09 · 09:01 AM', trusted: true  },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const prefersReducedMotion = !useMotionSafe();

  // Profile state
  const [profile, setProfile] = useState({
    name: 'Dr. Sarah Chen',
    email: 'dr.chen@example.com',
    phone: '(415) 533-0142',
    specialty: 'Internal Medicine',
    license: 'CA-MD-123456',
    npi: '1234567890',
    dea: 'FC1234567',
    certifications: 'American Board of Internal Medicine, Fellow ACP',
    languages: 'English, Mandarin',
    bio: 'Board-certified internist with 12+ years of experience in primary care and chronic disease management. Special interest in diabetes management, preventive cardiology, and patient-centered care. Active researcher in clinical outcomes improvement.',
  });

  // Privacy toggles
  const [privacy, setPrivacy] = useState({
    dataSharing: true,
    analytics: false,
    thirdParty: false,
    researchConsent: true,
    shareReferring: true,
    allowResearchData: false,
    clinicalTrialMatching: true,
    twoFactor: true,
  });
  const [phiAccessLevel, setPhiAccessLevel] = useState('full');
  const [sessionTimeout, setSessionTimeout] = useState('15');

  // Notification toggles
  const [notifs, setNotifs] = useState({
    emailAlerts: true,
    smsReminders: true,
    labResults: true,
    appointmentReminders: true,
    systemUpdates: false,
    patientMessage: true,
    prescriptionRefill: true,
    criticalVitals: true,
    billingAlerts: false,
    weeklyDigest: true,
  });
  const [channels, setChannels] = useState<Record<string, 'email' | 'sms' | 'both'>>({
    labResults: 'both',
    appointmentReminders: 'email',
    patientMessage: 'email',
    prescriptionRefill: 'sms',
    billingAlerts: 'email',
  });

  // Devices state
  const [devices, setDevices] = useState(DEVICES);

  return (
    <DashboardShell title="Settings">
      <div>
        <div className="flex gap-6 flex-col md:flex-row">
          {/* Sidebar tabs */}
          <nav className="flex md:flex-col gap-1 md:w-48 shrink-0" aria-label="Settings sections">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left min-h-[44px]',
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
                {/* Profile tab */}
                {activeTab === 'profile' && (
                  <ProfileSettingsTab profile={profile} setProfile={setProfile} />
                )}
                {/* Privacy tab */}
                {activeTab === 'privacy' && (
                  <PrivacySettingsTab
                    privacy={privacy}
                    setPrivacy={setPrivacy}
                    phiAccessLevel={phiAccessLevel}
                    setPhiAccessLevel={setPhiAccessLevel}
                    sessionTimeout={sessionTimeout}
                    setSessionTimeout={setSessionTimeout}
                  />
                )}
                {/* Notifications tab */}
                {activeTab === 'notifications' && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-border bg-card p-6">
                      <h2 className="font-semibold text-foreground mb-1">Clinical Notifications</h2>
                      <p className="text-sm text-muted-foreground mb-4">Alerts for patient care activities and clinical results.</p>
                      <div className="divide-y divide-border">
                        {([
                          { key: 'labResults' as const, label: 'Lab results ready', desc: 'Immediate notification when lab results are available.' },
                          { key: 'appointmentReminders' as const, label: 'Appointment reminders', desc: '24-hour and 1-hour reminders for scheduled appointments.' },
                          { key: 'patientMessage' as const, label: 'Patient message received', desc: 'Alert when a patient sends a new message.' },
                          { key: 'prescriptionRefill' as const, label: 'Prescription refill requests', desc: 'Notification when a patient requests a prescription refill.' },
                        ]).map((item) => (
                          <div key={item.key} className="flex items-center justify-between gap-4 py-3">
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-foreground">{item.label}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <select
                                value={channels[item.key]}
                                onChange={(e) => setChannels((c) => ({ ...c, [item.key]: e.target.value as 'email' | 'sms' | 'both' }))}
                                className="h-7 rounded-lg border border-border bg-card px-2 text-[11px] text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                                aria-label={`${item.label} channel`}
                              >
                                <option value="email">Email</option>
                                <option value="sms">SMS</option>
                                <option value="both">Both</option>
                              </select>
                              <button
                                role="switch"
                                aria-checked={notifs[item.key]}
                                aria-label={item.label}
                                onClick={() => setNotifs((n) => ({ ...n, [item.key]: !n[item.key] }))}
                                className={cn(
                                  'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
                                  notifs[item.key] ? 'bg-primary' : 'bg-muted'
                                )}
                              >
                                <span className={cn('inline-block h-4 w-4 rounded-full bg-white shadow transition-transform', notifs[item.key] ? 'translate-x-6' : 'translate-x-1')} />
                              </button>
                            </div>
                          </div>
                        ))}
                        <div className="flex items-center justify-between gap-4 py-3">
                          <div>
                            <p className="text-sm font-medium text-foreground">Critical vital sign alerts</p>
                            <p className="text-xs text-muted-foreground mt-0.5">Immediate alert when patient vitals exceed critical thresholds. Always enabled.</p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="h-7 px-2 rounded-lg border border-border bg-card text-[11px] text-muted-foreground flex items-center opacity-60">Both</span>
                            <button
                              role="switch"
                              aria-checked={true}
                              aria-label="Critical vital sign alerts (always on)"
                              disabled
                              className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-primary opacity-60 cursor-not-allowed"
                            >
                              <span className="inline-block h-4 w-4 rounded-full bg-white shadow translate-x-6" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border bg-card p-6">
                      <h2 className="font-semibold text-foreground mb-1">Administrative Notifications</h2>
                      <p className="text-sm text-muted-foreground mb-4">Billing, system, and digest notifications.</p>
                      <div className="divide-y divide-border">
                        {([
                          { key: 'billingAlerts' as const, label: 'Billing alerts', desc: 'Notifications for claim status changes and payment updates.' },
                          { key: 'emailAlerts' as const, label: 'Email alerts', desc: 'Receive clinical alerts and updates via email.' },
                          { key: 'smsReminders' as const, label: 'SMS reminders', desc: 'Text messages for upcoming appointments.' },
                        ]).map((item) => (
                          <div key={item.key} className="flex items-center justify-between gap-4 py-3">
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-foreground">{item.label}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <select
                                value={channels[item.key] ?? 'email'}
                                onChange={(e) => setChannels((c) => ({ ...c, [item.key]: e.target.value as 'email' | 'sms' | 'both' }))}
                                className="h-7 rounded-lg border border-border bg-card px-2 text-[11px] text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                                aria-label={`${item.label} channel`}
                              >
                                <option value="email">Email</option>
                                <option value="sms">SMS</option>
                                <option value="both">Both</option>
                              </select>
                              <button
                                role="switch"
                                aria-checked={notifs[item.key]}
                                aria-label={item.label}
                                onClick={() => setNotifs((n) => ({ ...n, [item.key]: !n[item.key] }))}
                                className={cn(
                                  'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
                                  notifs[item.key] ? 'bg-primary' : 'bg-muted'
                                )}
                              >
                                <span className={cn('inline-block h-4 w-4 rounded-full bg-white shadow transition-transform', notifs[item.key] ? 'translate-x-6' : 'translate-x-1')} />
                              </button>
                            </div>
                          </div>
                        ))}
                        <Toggle checked={notifs.systemUpdates} onChange={(v) => setNotifs((n) => ({ ...n, systemUpdates: v }))} label="System maintenance notices" description="Product announcements and maintenance windows." />
                        <Toggle checked={notifs.weeklyDigest} onChange={(v) => setNotifs((n) => ({ ...n, weeklyDigest: v }))} label="Weekly summary digest" description="A weekly email summarizing patient activity, appointments, and pending tasks." />
                      </div>
                    </div>
                  </div>
                )}

                {/* Devices tab */}
                {activeTab === 'devices' && (
                  <div className="space-y-4">
                    {/* Active Sessions */}
                    <div className="rounded-xl border border-border bg-card overflow-hidden">
                      <div className="p-5 border-b border-border">
                        <h2 className="font-semibold text-foreground">Active Sessions</h2>
                        <p className="text-sm text-muted-foreground mt-0.5">Browsers and apps currently signed in to your account.</p>
                      </div>
                      <ul className="divide-y divide-border">
                        {[
                          { id: 'ses-1', browser: 'Chrome on Windows', location: 'San Francisco', time: 'Active now', current: true },
                          { id: 'ses-2', browser: 'Safari on iPhone', location: 'San Francisco', time: '2 hours ago', current: false },
                          { id: 'ses-3', browser: `${SITE_CONFIG.name} Mobile App`, location: 'San Francisco', time: 'Yesterday', current: false },
                        ].map((session) => (
                          <li key={session.id} className="flex items-center gap-4 px-5 py-4">
                            <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                              <Laptop className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground flex items-center gap-2">
                                {session.browser}
                                {session.current && (
                                  <span className="inline-flex px-1.5 py-0.5 rounded text-[10px] font-semibold bg-primary/10 text-primary">Current</span>
                                )}
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5">{session.location} &middot; {session.time}</p>
                            </div>
                            {!session.current && (
                              <button className="flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-destructive hover:border-destructive/50 transition-colors min-h-[44px]">
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                                Revoke
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Trusted Devices */}
                    <div className="rounded-xl border border-border bg-card overflow-hidden">
                      <div className="p-5 border-b border-border">
                        <h2 className="font-semibold text-foreground">Trusted Devices</h2>
                        <p className="text-sm text-muted-foreground mt-0.5">Devices with active {SITE_CONFIG.name} sessions and sync.</p>
                      </div>
                      <ul className="divide-y divide-border">
                        {devices.map((device) => {
                          const Icon = device.icon;
                          return (
                            <li key={device.id} className="flex items-center gap-4 px-5 py-4">
                              <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                                <Icon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-foreground">{device.name}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">Last sync: {device.lastSync}</p>
                              </div>
                              <button
                                onClick={() => setDevices((d) => d.filter((dev) => dev.id !== device.id))}
                                className="flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-destructive hover:border-destructive/50 transition-colors min-h-[44px]"
                                aria-label={`Revoke access for ${device.name}`}
                              >
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                                Revoke
                              </button>
                            </li>
                          );
                        })}
                        {devices.length === 0 && (
                          <li className="py-8 text-center text-sm text-muted-foreground">No trusted devices.</li>
                        )}
                      </ul>
                    </div>

                    {/* API Keys */}
                    <div className="rounded-xl border border-border bg-card p-6 space-y-4">
                      <div>
                        <h2 className="font-semibold text-foreground">API Keys</h2>
                        <p className="text-sm text-muted-foreground mt-0.5">Manage API keys for programmatic access to {SITE_CONFIG.name}.</p>
                      </div>
                      <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 px-4 py-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground">Production Key</p>
                          <p className="text-xs text-muted-foreground font-mono mt-0.5">pc_live_sk_...7f3d</p>
                        </div>
                        <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold bg-severity-success/10 text-severity-success">Active</span>
                      </div>
                      <button className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors">
                        Generate new key
                      </button>
                    </div>

                    {/* Integrations */}
                    <div className="rounded-xl border border-border bg-card overflow-hidden">
                      <div className="p-5 border-b border-border">
                        <h2 className="font-semibold text-foreground">Integrations</h2>
                        <p className="text-sm text-muted-foreground mt-0.5">Third-party services connected to your account.</p>
                      </div>
                      <ul className="divide-y divide-border">
                        {[
                          { name: 'EHR Portal (MyChart)', connected: true },
                          { name: 'HealthLink Connect', connected: false },
                          { name: 'Apple Health', connected: true },
                        ].map((integration) => (
                          <li key={integration.name} className="flex items-center justify-between gap-4 px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                                <span className="text-xs font-bold text-muted-foreground">{integration.name.slice(0, 2).toUpperCase()}</span>
                              </div>
                              <span className="text-sm font-medium text-foreground">{integration.name}</span>
                            </div>
                            {integration.connected ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-severity-success/10 text-severity-success">
                                Connected
                              </span>
                            ) : (
                              <button className="h-8 px-3 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                                Connect
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

