/* DEMO_CONTENT
 * Bookings page for Tendholt — Service Business CRM.
 * Replace MOCK_BOOKINGS with live data from your API.
 * See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useState } from "react";
import { Clock, CheckCircle2, AlertCircle, XCircle, Calendar } from "lucide-react";
import { MOCK_BOOKINGS, type BookingStatus } from "@/lib/tendholt-mock-data";

const TABS = [
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Past" },
  { key: "cancelled", label: "Cancelled" },
] as const;

type Tab = (typeof TABS)[number]["key"];

const UPCOMING_STATUSES: BookingStatus[] = ["confirmed", "unconfirmed"];
const PAST_STATUSES: BookingStatus[] = ["completed", "no-show"];
const CANCELLED_STATUSES: BookingStatus[] = ["cancelled"];

const STATUS_CONFIG: Record<BookingStatus, { icon: React.ComponentType<{ className?: string }>; color: string; label: string }> = {
  confirmed: { icon: CheckCircle2, color: "text-[var(--severity-success)]", label: "Confirmed" },
  unconfirmed: { icon: AlertCircle, color: "text-[var(--severity-warning)]", label: "Pending" },
  completed: { icon: CheckCircle2, color: "text-(--text-tertiary)", label: "Completed" },
  cancelled: { icon: XCircle, color: "text-[var(--severity-error)]", label: "Cancelled" },
  "no-show": { icon: XCircle, color: "text-[var(--severity-error)]", label: "No-show" },
};

function getTabBookings(tab: Tab) {
  if (tab === "upcoming") return MOCK_BOOKINGS.filter((b) => UPCOMING_STATUSES.includes(b.status));
  if (tab === "past") return MOCK_BOOKINGS.filter((b) => PAST_STATUSES.includes(b.status));
  return MOCK_BOOKINGS.filter((b) => CANCELLED_STATUSES.includes(b.status));
}

export default function BookingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("upcoming");
  const bookings = getTabBookings(activeTab);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header>
        <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">Schedule</p>
        <h1 className="text-2xl font-semibold tracking-tight">Bookings</h1>
      </header>

      {/* Tabs */}
      <div role="tablist" aria-label="Booking status" className="flex gap-1 rounded-xl border border-tint/8 bg-(--bg-elevated) p-1">
        {TABS.map((tab) => {
          const count = getTabBookings(tab.key).length;
          return (
            <button
              key={tab.key}
              role="tab"
              aria-selected={activeTab === tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === tab.key ? "bg-(--brand-accent) text-(--on-accent)" : "text-(--text-secondary) hover:text-(--text-primary)"
              }`}
            >
              {tab.label}
              <span className={`rounded-full px-1.5 py-0.5 text-xs ${activeTab === tab.key ? "bg-tint/20" : "bg-tint/8"}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Booking list */}
      {bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-tint/8 bg-(--bg-elevated) py-16 text-center">
          <Calendar aria-hidden="true" className="mb-3 h-10 w-10 text-(--text-tertiary)" />
          <p className="text-base font-medium text-(--text-primary)">No bookings here</p>
          <p className="mt-1 text-sm text-(--text-tertiary)">Nothing to show for this category.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {bookings.map((booking) => {
            const cfg = STATUS_CONFIG[booking.status];
            const Icon = cfg.icon;
            return (
              <li
                key={booking.id}
                className="flex flex-wrap items-center gap-4 rounded-xl border border-tint/8 bg-(--bg-elevated) px-5 py-4"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-(--brand-accent)/10 text-xs font-semibold text-(--brand-accent-text)">
                  {booking.clientInitials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-(--text-primary)">{booking.clientName}</p>
                  <p className="text-xs text-(--text-secondary)">{booking.service} · {booking.duration}min</p>
                </div>
                <div className="flex items-center gap-1 text-xs text-(--text-tertiary)">
                  <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                  {booking.date} at {booking.time}
                </div>
                <div className="flex items-center gap-1.5">
                  <Icon aria-hidden="true" className={`h-3.5 w-3.5 ${cfg.color}`} />
                  <span className={`text-xs font-medium ${cfg.color}`}>{cfg.label}</span>
                </div>
                <div className="shrink-0 text-sm font-semibold text-(--text-primary)">£{booking.amount}</div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
