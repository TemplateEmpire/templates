/* Server Component — was "use client" only to host motion-driven entry
   animations. Converted to CSS `animate-fade-up` utilities. */
import {
  Watch, Heart, Activity, Moon as MoonIcon, Droplets, Footprints,
  Wifi, WifiOff, Plus, Info, ShieldCheck, Bell, Lock,
} from 'lucide-react';
import { PortalShell } from '@/components/portal/portal-shell';
import { cn } from '@/lib/utils';

/* ── Connected Devices ─────────────────────────────────────────── */
const CONNECTED_DEVICES = [
  {
    id: 'D-001',
    name: 'Apple Watch Series 9',
    connectedSince: 'Mar 2025',
    lastSync: '2 hours ago',
    syncing: ['Heart Rate', 'Activity', 'Sleep'],
    icon: Watch,
  },
  {
    id: 'D-002',
    name: 'Omron Blood Pressure Monitor',
    connectedSince: 'Jan 2025',
    lastSync: 'Yesterday',
    syncing: ['Blood Pressure'],
    icon: Droplets,
  },
];

/* ── Available Devices ─────────────────────────────────────────── */
const AVAILABLE_DEVICES = [
  { id: 'A-001', name: 'Dexcom G7', description: 'Continuous Glucose Monitor', icon: Activity },
  { id: 'A-002', name: 'Withings Body+', description: 'Smart Scale', icon: Activity },
  { id: 'A-003', name: 'Fitbit Sense 2', description: 'Fitness & Health Tracker', icon: Watch },
];

/* ── Recent Readings ───────────────────────────────────────────── */
const RECENT_READINGS = [
  { id: 'R-001', label: 'Heart Rate', value: '72 bpm', source: 'Apple Watch', time: '2 hrs ago', icon: Heart, color: 'text-[color:var(--vital-hr)]', bg: 'bg-[color:var(--vital-hr)]/10' },
  { id: 'R-002', label: 'Blood Pressure', value: '118/74 mmHg', source: 'Omron', time: 'Yesterday', icon: Droplets, color: 'text-[color:var(--vital-bp)]', bg: 'bg-[color:var(--vital-bp)]/10' },
  { id: 'R-003', label: 'Steps', value: '8,432', source: 'Apple Watch', time: 'Today', icon: Footprints, color: 'text-[color:var(--vital-spo2-text)]', bg: 'bg-[color:var(--vital-spo2)]/10' },
  { id: 'R-004', label: 'Sleep', value: '7h 23m', source: 'Apple Watch', time: 'Last night', icon: MoonIcon, color: 'text-[color:var(--vital-weight-text)]', bg: 'bg-[color:var(--vital-weight)]/10' },
  { id: 'R-005', label: 'Resting HR', value: '64 bpm', source: 'Apple Watch', time: 'This morning', icon: Heart, color: 'text-[color:var(--vital-hr)]', bg: 'bg-[color:var(--vital-hr)]/10' },
];

/* ── How It Works ──────────────────────────────────────────────── */
const HOW_IT_WORKS = [
  { icon: Lock, text: 'Your device data is encrypted and shared only with your care team' },
  { icon: Bell, text: 'Abnormal readings trigger automatic alerts to your provider' },
  { icon: ShieldCheck, text: 'Your data is encrypted and stored securely' },
];

export default function ConnectedDevicesPage() {
  return (
    <PortalShell>
      <div className="space-y-8">
        {/* Header */}
        <div className="animate-fade-up">
          <h1 className="text-2xl font-bold text-foreground font-display">
            Connected Devices
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Sync your health devices to share real-time data with your care team.
          </p>
        </div>

        {/* ── Connected Devices ─────────────────────────────────────── */}
        <div
          className="animate-fade-up rounded-xl border border-border bg-card"
          style={{ animationDelay: '70ms' }}
        >
          <div className="flex items-center gap-2 p-5 border-b border-border">
            <Wifi className="h-4 w-4 text-severity-success" aria-hidden="true" />
            <h2 className="font-semibold text-foreground text-sm">Connected Devices</h2>
            <span className="ml-auto text-xs text-muted-foreground">{CONNECTED_DEVICES.length} connected</span>
          </div>
          <ul className="divide-y divide-border">
            {CONNECTED_DEVICES.map((device) => {
              const Icon = device.icon;
              return (
                <li key={device.id} className="px-5 py-4">
                  <div className="flex items-start gap-4">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 shrink-0">
                      <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground">{device.name}</p>
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-severity-success">
                          <span className="w-1.5 h-1.5 rounded-full bg-severity-success" aria-hidden="true" />
                          Connected
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Connected since {device.connectedSince} &middot; Last sync: {device.lastSync}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {device.syncing.map((metric) => (
                          <span
                            key={metric}
                            className="inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground"
                          >
                            {metric}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button className="text-xs text-destructive font-medium hover:underline shrink-0 mt-1">
                      Disconnect
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* ── Available to Connect ──────────────────────────────────── */}
        <div
          className="animate-fade-up rounded-xl border border-border bg-card"
          style={{ animationDelay: '140ms' }}
        >
          <div className="flex items-center gap-2 p-5 border-b border-border">
            <WifiOff className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <h2 className="font-semibold text-foreground text-sm">Available to Connect</h2>
          </div>
          <ul className="divide-y divide-border">
            {AVAILABLE_DEVICES.map((device) => {
              const Icon = device.icon;
              return (
                <li key={device.id} className="flex items-center gap-4 px-5 py-4">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-muted shrink-0">
                    <Icon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{device.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{device.description}</p>
                  </div>
                  <button className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors shrink-0">
                    <Plus className="h-3.5 w-3.5" /> Connect
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* ── Recent Readings ──────────────────────────────────────── */}
        <div
          className="animate-fade-up rounded-xl border border-border bg-card"
          style={{ animationDelay: '210ms' }}
        >
          <div className="flex items-center gap-2 p-5 border-b border-border">
            <Activity className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 className="font-semibold text-foreground text-sm">Recent Readings from Devices</h2>
          </div>
          <ul className="divide-y divide-border">
            {RECENT_READINGS.map((reading) => {
              const Icon = reading.icon;
              return (
                <li key={reading.id} className="flex items-center gap-3 px-5 py-3">
                  <span className={cn('inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0', reading.bg)}>
                    <Icon className={cn('h-4 w-4', reading.color)} aria-hidden="true" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-foreground">{reading.label}</p>
                      <span className="text-sm font-bold text-foreground num">{reading.value}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {reading.source} &middot; {reading.time}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* ── How It Works ─────────────────────────────────────────── */}
        <div className="animate-fade-up" style={{ animationDelay: '280ms' }}>
          <h3 className="font-semibold text-foreground mb-3">How It Works</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.text}
                  className="rounded-xl border border-border bg-card p-4 flex items-start gap-3"
                >
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 shrink-0 mt-0.5">
                    <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                  </span>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Info Banner ──────────────────────────────────────────── */}
        <div
          className="animate-fade-up rounded-xl border border-primary/20 bg-primary/5 p-5 flex items-start gap-3"
          style={{ animationDelay: '350ms' }}
        >
          <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-foreground">Remote Patient Monitoring</p>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
              Your care team may review your device data between visits to proactively manage
              your health. This service may be covered by your insurance.
            </p>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
