/* DEMO_CONTENT
 * Dashboard 404 page — quick-links point to Casewold dashboard routes.
 * Verify all hrefs match your final routing before publishing.
 */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, LayoutDashboard, Scale, CreditCard, Settings, Users,
} from "lucide-react";

const SUGGESTED = [
  { icon: Scale, label: "Matters", href: "/dashboard/matters/", desc: "View all active matters" },
  { icon: CreditCard, label: "Billing", href: "/dashboard/billing/", desc: "Invoices and payments" },
  { icon: Users, label: "Contacts", href: "/dashboard/contacts/", desc: "Client directory" },
  { icon: Settings, label: "Settings", href: "/dashboard/settings/", desc: "Manage account" },
];

export default function DashboardNotFound() {
  const router = useRouter();
  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <div className="w-full max-w-md text-center animate-enter">
        <div className="mb-6 font-display text-[7rem] font-bold leading-none tracking-tighter">
          <span className="bg-gradient-to-b from-(--text-primary) to-(--text-tertiary) bg-clip-text text-transparent">
            404
          </span>
        </div>

        <h1 className="mb-3 text-xl font-bold text-(--text-primary)">
          Page not found
        </h1>

        <p className="mb-8 text-sm text-(--text-secondary)">
          This dashboard page doesn&apos;t exist. You may have followed a broken link or mistyped the URL.
        </p>

        <div className="mb-10 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => { if (window.history.length > 1) window.history.back(); else router.push("/dashboard/"); }}
            className="flex items-center gap-2 rounded-xl border border-tint/10 px-4 py-2.5 text-sm font-medium text-(--text-secondary) transition-colors hover:border-tint/20 hover:text-(--text-primary)"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
          <Link
            href="/dashboard/"
            className="flex items-center gap-2 rounded-xl bg-(--brand-accent) px-4 py-2.5 text-sm font-medium text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover)"
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--text-tertiary)">
            Quick links
          </p>
          <div className="grid grid-cols-2 gap-2">
            {SUGGESTED.map((s) => (
              <Link
                key={s.label}
                href={s.href}
                className="group flex items-start gap-3 rounded-xl border border-tint/5 bg-(--bg-surface) shadow-[var(--card-shadow)] p-3 text-left transition-all hover:border-(--brand-accent)/30 hover:shadow-[0_0_16px_var(--brand-glow)]"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-(--brand-accent)/10">
                  <s.icon className="h-3.5 w-3.5 text-(--brand-accent-text)" />
                </div>
                <div>
                  <p className="text-sm font-medium text-(--text-primary)">{s.label}</p>
                  <p className="text-xs text-(--text-tertiary)">{s.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
