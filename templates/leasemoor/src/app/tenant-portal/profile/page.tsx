"use client";

import Link from "next/link";
import { ArrowLeft, User, Bell } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function TenantProfilePage() {
  return (
    <DashboardShell
      heading="My Profile"
      description="Update your contact information"
      actions={
        <Link href="/tenant-portal/">
          <Button size="sm" variant="outline">
            <ArrowLeft size={14} aria-hidden="true" />
            Portal
          </Button>
        </Link>
      }
    >
      <div className="max-w-lg space-y-6">
        {/* Profile info */}
        <section
          className="rounded-2xl border p-6"
          style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
        >
          <div className="flex items-center gap-2 mb-5">
            <User size={15} style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
            <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Contact Information</h2>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <Avatar size="xl">
              <AvatarFallback style={{ background: "var(--brand-accent)", color: "var(--on-accent)" }}>RD</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>Rachel Dominguez</p>
              <p className="text-xs" style={{ color: "var(--text-tertiary)" }}>1240 Skyline Drive, Unit 42A</p>
            </div>
          </div>

          <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="p-first" className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                  First name
                </label>
                <input
                  id="p-first"
                  type="text"
                  defaultValue="Rachel"
                  className="w-full rounded-xl border px-3 py-2.5 text-sm outline-none"
                  style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
                />
              </div>
              <div>
                <label htmlFor="p-last" className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                  Last name
                </label>
                <input
                  id="p-last"
                  type="text"
                  defaultValue="Dominguez"
                  className="w-full rounded-xl border px-3 py-2.5 text-sm outline-none"
                  style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
                />
              </div>
            </div>
            <div>
              <label htmlFor="p-email" className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                Email
              </label>
              <input
                id="p-email"
                type="email"
                defaultValue="rachel.d@email.com"
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
                style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
              />
            </div>
            <div>
              <label htmlFor="p-phone" className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                Phone
              </label>
              <input
                id="p-phone"
                type="tel"
                defaultValue="+1 (415) 813-0312"
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
                style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
              />
            </div>
            <Button type="submit">Save changes</Button>
          </form>
        </section>

        {/* Notification preferences */}
        <section
          className="rounded-2xl border p-6"
          style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
        >
          <div className="flex items-center gap-2 mb-5">
            <Bell size={15} style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
            <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Notifications</h2>
          </div>
          <fieldset className="space-y-3">
            <legend className="sr-only">Notification preferences</legend>
            {[
              { id: "tn-rent", label: "Rent due reminders", defaultChecked: true },
              { id: "tn-maint", label: "Maintenance request updates", defaultChecked: true },
              { id: "tn-lease", label: "Lease expiration notices", defaultChecked: true },
              { id: "tn-general", label: "Property announcements", defaultChecked: false },
            ].map((pref) => (
              <label key={pref.id} htmlFor={pref.id} className="flex items-center justify-between cursor-pointer">
                <span className="text-sm" style={{ color: "var(--text-secondary)" }}>{pref.label}</span>
                <input id={pref.id} type="checkbox" defaultChecked={pref.defaultChecked} className="sr-only peer" />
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
      </div>
    </DashboardShell>
  );
}
