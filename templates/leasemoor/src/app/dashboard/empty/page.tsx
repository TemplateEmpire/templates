import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Get Started",
  description: "Add your first property listing to get started.",
};

function HouseKeyIcon() {
  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* House silhouette */}
      <path
        d="M40 12L10 38H18V66H36V50H44V66H62V38H70L40 12Z"
        fill="var(--glow-halo-faint)"
        stroke="var(--glow-halo-strong)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Door */}
      <rect
        x="34"
        y="50"
        width="12"
        height="16"
        rx="2"
        fill="var(--glow-halo-soft)"
        stroke="var(--glow-halo-medium)"
        strokeWidth="1.5"
      />
      {/* Key hole circle */}
      <circle
        cx="40"
        cy="57"
        r="3"
        fill="var(--glow-halo-strong)"
      />
      {/* Key hole stem */}
      <rect
        x="39"
        y="57"
        width="2"
        height="5"
        rx="1"
        fill="var(--glow-halo-strong)"
      />
    </svg>
  );
}

export default function EmptyStatePage() {
  return (
    <DashboardShell
      heading="Listings"
      description="Start building your portfolio"
    >
      <div
        className="flex flex-col items-center justify-center min-h-96 text-center rounded-2xl border p-12"
        style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
      >
        <HouseKeyIcon />
        <h2
          className="mt-6 font-display text-xl font-bold mb-2"
          style={{ color: "var(--text-primary)" }}
        >
          Your portfolio is empty
        </h2>
        <p
          className="text-sm max-w-xs mb-8 leading-relaxed"
          style={{ color: "var(--text-secondary)" }}
        >
          Add your first listing to start tracking showings, managing leads, and monitoring
          performance.
        </p>
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <Button size="lg">
            <Plus size={16} aria-hidden="true" />
            Add first listing
          </Button>
          <Link href="/pricing/">
            <Button size="lg" variant="outline">
              View plans
            </Button>
          </Link>
        </div>
        <p className="mt-8 text-xs" style={{ color: "var(--text-tertiary)" }}>
          Or{" "}
          <Link
            href="/dashboard/"
            className="underline underline-offset-4"
            style={{ color: "var(--brand-accent-text)" }}
          >
            go back to dashboard
          </Link>
          .
        </p>
      </div>

      {/* What you can do section */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            title: "Track every listing",
            body: "Monitor days on market, showing requests, and price change history.",
          },
          {
            title: "Manage your leads",
            body: "CRM built for real estate. Log touchpoints, set follow-up reminders, track interest.",
          },
          {
            title: "Sync with MLS",
            body: "Connect your MLS board and auto-import new listings in one click (Pro plan).",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border p-5"
            style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
          >
            <h3 className="font-semibold text-sm mb-2" style={{ color: "var(--brand-accent-text)" }}>
              {item.title}
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {item.body}
            </p>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
