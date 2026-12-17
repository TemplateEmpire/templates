import type { Metadata } from "next";
import Link from "next/link";
import { FleetSettingsForm } from "@/components/app/fleet-settings-form";
import { PageHeader } from "@/components/app/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { DRIVERS } from "@/lib/mock-data";
import { ArrowUpRight, ExternalLink, Palette, Settings2, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your fleet configuration and team.",
};

export default function SettingsPage() {
  return (
    <div className="space-y-8 lg:space-y-10">
      <PageHeader
        title="Settings"
        description="Configure your fleet and manage your team."
      />

      {/* Configuration links */}
      <section aria-label="Configuration areas" className="grid gap-4 md:grid-cols-2">
        <Link
          href="/app/settings/customer-tracking/"
          className="group flex items-start gap-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--accent)]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)]"
        >
          <div className="flex size-10 flex-shrink-0 items-center justify-center rounded-lg bg-[var(--accent-subtle)]">
            <Palette className="size-5 text-[var(--accent-text)]" aria-hidden="true" />
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="font-semibold text-[var(--text-primary)]">
                Customer tracking
              </p>
              <ArrowUpRight
                className="size-4 flex-shrink-0 text-[var(--text-tertiary)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </div>
            <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
              White-label the public tracking page: logo, accent colour, messaging.
            </p>
          </div>
        </Link>

        <a
          href="https://docs.routewold.example/"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-start gap-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--accent)]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)]"
        >
          <div className="flex size-10 flex-shrink-0 items-center justify-center rounded-lg bg-[var(--accent-subtle)]">
            <Settings2 className="size-5 text-[var(--accent-text)]" aria-hidden="true" />
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="font-semibold text-[var(--text-primary)]">
                API & integrations
              </p>
              <ExternalLink
                className="size-4 flex-shrink-0 text-[var(--text-tertiary)]"
                aria-hidden="true"
              />
            </div>
            <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
              Webhooks, API keys, and connected services. Opens developer docs.
            </p>
          </div>
        </a>
      </section>

      {/* Fleet Settings */}
      <section aria-labelledby="fleet-settings-heading">
        <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center gap-2.5">
            <Settings2 className="size-4 text-[var(--accent-text)]" aria-hidden="true" />
            <h2
              id="fleet-settings-heading"
              className="font-semibold text-[var(--text-primary)]"
              style={{ fontSize: "var(--fs-base)" }}
            >
              Fleet Configuration
            </h2>
          </div>
          <div className="p-6">
            <FleetSettingsForm />
          </div>
        </div>
      </section>

      {/* Driver Management */}
      <section aria-labelledby="drivers-heading">
        <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Users className="size-4 text-[var(--accent-text)]" aria-hidden="true" />
              <h2
                id="drivers-heading"
                className="font-semibold text-[var(--text-primary)]"
                style={{ fontSize: "var(--fs-base)" }}
              >
                Driver Management
              </h2>
            </div>
            <Badge variant="outline">{DRIVERS.length} drivers</Badge>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {DRIVERS.map((driver) => (
              <div
                key={driver.id}
                className="flex items-center gap-4 px-6 py-4 hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <Avatar size="default">
                  {driver.initials}
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">{driver.name}</p>
                  <p className="text-xs text-[var(--text-tertiary)] truncate">{driver.phone}</p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <Badge
                    variant={driver.activeRouteId ? "blue" : "outline"}
                  >
                    {driver.activeRouteId ? "on route" : "available"}
                  </Badge>
                  <span className="hidden sm:block text-xs text-[var(--text-tertiary)] font-mono">
                    {driver.deliveriesToday} deliveries today
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
