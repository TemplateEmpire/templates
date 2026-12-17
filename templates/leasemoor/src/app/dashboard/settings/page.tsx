import type { Metadata } from "next";
import { Bell, Link2, Shield } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AgencyProfileForm from "@/components/dashboard/agency-profile-form";

export const metadata: Metadata = {
  title: "Settings",
  description: "Agency profile, notifications, and integrations.",
};

const INTEGRATIONS = [
  {
    name: "MLS Direct",
    description: "Auto-sync listings from your MLS board",
    connected: true,
    badge: "Pro",
  },
  {
    name: "Zillow",
    description: "Publish listings to Zillow automatically",
    connected: false,
    badge: "Pro",
  },
  {
    name: "Realtor.com",
    description: "Syndicate to Realtor.com listing feed",
    connected: false,
    badge: "Brokerage",
  },
  {
    name: "Docusign",
    description: "Send and sign contracts from within Leasemoor",
    connected: false,
    badge: "Pro",
  },
];

export default function SettingsPage() {
  return (
    <DashboardShell
      heading="Settings"
      description="Manage your agency profile, notifications, and integrations."
    >
      <div className="max-w-2xl space-y-8">
        {/* Agency profile */}
        <section
          aria-labelledby="profile-heading"
          className="rounded-2xl border p-6"
          style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
        >
          <h2
            id="profile-heading"
            className="font-semibold text-sm mb-5"
            style={{ color: "var(--text-primary)" }}
          >
            Agency profile
          </h2>
          <AgencyProfileForm />
        </section>

        {/* Notification preferences */}
        <section
          aria-labelledby="notif-heading"
          className="rounded-2xl border p-6"
          style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
        >
          <div className="flex items-center gap-2 mb-5">
            <Bell size={15} style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
            <h2 id="notif-heading" className="font-semibold text-sm" style={{ color: "var(--text-primary)" }}>
              Notifications
            </h2>
          </div>

          <fieldset className="space-y-3">
            <legend className="sr-only">Notification preferences</legend>
            {[
              { id: "n-new-lead", label: "New lead added", defaultChecked: true },
              { id: "n-showing", label: "Showing confirmed or cancelled", defaultChecked: true },
              { id: "n-offer", label: "Offer received on a listing", defaultChecked: true },
              { id: "n-daily", label: "Daily portfolio summary (8 AM)", defaultChecked: false },
              { id: "n-market", label: "Weekly market report", defaultChecked: false },
            ].map((pref) => (
              <label
                key={pref.id}
                htmlFor={pref.id}
                className="flex items-center justify-between cursor-pointer"
              >
                <span className="text-sm" style={{ color: "var(--text-secondary)" }}>
                  {pref.label}
                </span>
                <input
                  id={pref.id}
                  type="checkbox"
                  defaultChecked={pref.defaultChecked}
                  className="sr-only peer"
                />
                <div
                  className="relative w-9 h-5 rounded-full transition-colors peer-checked:bg-[var(--brand-accent)] cursor-pointer"
                  style={{ background: "var(--bg-elevated)" }}
                  aria-hidden="true"
                >
                  <div className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white peer-checked:translate-x-4 transition-transform" />
                </div>
              </label>
            ))}
          </fieldset>
        </section>

        {/* Integrations */}
        <section
          aria-labelledby="integrations-heading"
          className="rounded-2xl border p-6"
          style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
        >
          <div className="flex items-center gap-2 mb-5">
            <Link2 size={15} style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
            <h2 id="integrations-heading" className="font-semibold text-sm" style={{ color: "var(--text-primary)" }}>
              Integrations
            </h2>
          </div>
          <div className="space-y-3">
            {INTEGRATIONS.map((integration) => (
              <div
                key={integration.name}
                className="flex items-center justify-between rounded-xl border p-3.5"
                style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-08)" }}
              >
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                      {integration.name}
                    </p>
                    <Badge variant="secondary" className="text-xs py-0">
                      {integration.badge}
                    </Badge>
                  </div>
                  <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                    {integration.description}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant={integration.connected ? "outline" : "secondary"}
                  className="shrink-0 ml-4"
                >
                  {integration.connected ? "Disconnect" : "Connect"}
                </Button>
              </div>
            ))}
          </div>
        </section>

        {/* Danger zone */}
        <section
          aria-labelledby="danger-heading"
          className="rounded-2xl border p-6"
          style={{ borderColor: "var(--glow-danger-border)", background: "var(--glow-danger-bg-faint)" }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Shield size={15} style={{ color: "var(--status-danger-icon)" }} aria-hidden="true" />
            <h2 id="danger-heading" className="font-semibold text-sm" style={{ color: "var(--status-danger-heading)" }}>
              Danger zone
            </h2>
          </div>
          <p className="text-xs mb-4" style={{ color: "var(--text-secondary)" }}>
            Permanently delete your account and all associated data. This action cannot be undone.
          </p>
          <Button variant="outline" size="sm">
            Delete account
          </Button>
        </section>
      </div>
    </DashboardShell>
  );
}
