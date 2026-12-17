/* DEMO_CONTENT
 * Dashboard overview page for Tendholt — Service Business CRM.
 * Replace stat values and appointment data with live API data.
 * See CUSTOMIZATION.md for guidance.
 */
"use client";

import Link from "next/link";
import { Calendar, Users, CreditCard, Star, TrendingUp, ArrowRight, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { LiveActivityRail } from "@/components/ui/live-activity-rail";
import { LIVE_ACTIVITY_EVENTS } from "@/lib/live-activity-data";
import { MOCK_BOOKINGS, REVENUE_7_DAY } from "@/lib/tendholt-mock-data";
import { SITE_CONFIG } from "@/lib/site-config";

const TODAY_BOOKINGS = MOCK_BOOKINGS.filter((b) => b.date === "2026-05-14");
const UPCOMING_BOOKINGS = MOCK_BOOKINGS.filter((b) => b.status === "confirmed" || b.status === "unconfirmed").slice(0, 5);
const UNCONFIRMED_COUNT = MOCK_BOOKINGS.filter((b) => b.status === "unconfirmed").length;

const STAT_CARDS = [
  { label: "Bookings today", value: TODAY_BOOKINGS.length.toString(), sub: "3 confirmed · 1 pending", icon: Calendar, href: "/dashboard/calendar/", color: "text-(--brand-accent-text)" },
  { label: "Active clients", value: "8", sub: "2 new this month", icon: Users, href: "/dashboard/clients/", color: "text-(--brand-accent-text)" },
  { label: "Revenue this week", value: "£1,150", sub: "+18% vs last week", icon: CreditCard, href: "/dashboard/payments/", color: "text-(--brand-accent-text)" },
  { label: "Avg. review score", value: "4.9", sub: "8 reviews: 7 Google", icon: Star, href: "/dashboard/reviews/", color: "text-(--brand-accent-text)" },
];

const STATUS_STYLES: Record<string, string> = {
  confirmed: "bg-[var(--severity-success)]/10 text-[var(--severity-success)]",
  unconfirmed: "bg-[var(--severity-warning)]/10 text-[var(--severity-warning)]",
  completed: "bg-tint/5 text-(--text-tertiary)",
  cancelled: "bg-[var(--severity-error)]/10 text-[var(--severity-error)]",
  "no-show": "bg-[var(--severity-error)]/10 text-[var(--severity-error)]",
};

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <header>
        <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
          {SITE_CONFIG.name}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Good morning
        </h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          You have {TODAY_BOOKINGS.length} appointments today
          {UNCONFIRMED_COUNT > 0 && ` · ${UNCONFIRMED_COUNT} awaiting confirmation`}.
        </p>
      </header>

      {/* Stat tiles */}
      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STAT_CARDS.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="group rounded-xl border border-tint/8 bg-(--bg-elevated) p-5 transition-colors hover:border-tint/15"
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-medium text-(--text-tertiary)">{card.label}</p>
              <card.icon aria-hidden="true" className={`h-4 w-4 ${card.color}`} />
            </div>
            <p className="text-3xl font-semibold tracking-tight text-(--text-primary)">{card.value}</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-(--text-tertiary)">
              <TrendingUp aria-hidden="true" className="h-3 w-3 text-(--brand-accent-text)" />
              {card.sub}
            </p>
          </Link>
        ))}
      </section>

      {/* Revenue chart + upcoming bookings */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Revenue chart */}
        <section aria-labelledby="revenue-heading" className="rounded-xl border border-tint/8 bg-(--bg-elevated) p-6 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="revenue-heading" className="text-sm font-semibold text-(--text-primary)">
              Revenue: last 7 days
            </h2>
            <Link href="/dashboard/payments/" className="flex items-center gap-1 text-xs text-(--brand-accent-text) hover:text-(--brand-accent-hover)">
              View all <ArrowRight aria-hidden="true" className="h-3 w-3" />
            </Link>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={[...REVENUE_7_DAY]} barSize={28}>
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "var(--text-tertiary)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "var(--text-tertiary)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `£${v}`} width={38} />
              <Tooltip
                contentStyle={{ backgroundColor: "var(--bg-surface)", borderWidth: "1px", borderStyle: "solid", borderColor: "var(--scrim-light-08)", borderRadius: "0.75rem", fontSize: "12px" }}
                formatter={(value) => [`£${value as number}`, "Revenue"]}
              />
              <Bar dataKey="revenue" fill="var(--brand-accent)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>

        {/* Upcoming bookings */}
        <section aria-labelledby="upcoming-heading" className="rounded-xl border border-tint/8 bg-(--bg-elevated) p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="upcoming-heading" className="text-sm font-semibold text-(--text-primary)">Upcoming</h2>
            <Link href="/dashboard/bookings/" className="flex items-center gap-1 text-xs text-(--brand-accent-text) hover:text-(--brand-accent-hover)">
              View all <ArrowRight aria-hidden="true" className="h-3 w-3" />
            </Link>
          </div>
          <ul className="space-y-3">
            {UPCOMING_BOOKINGS.map((booking) => (
              <li key={booking.id} className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-(--brand-accent)/10 text-xs font-semibold text-(--brand-accent-text)">
                  {booking.clientInitials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-(--text-primary)">{booking.clientName}</p>
                  <p className="flex items-center gap-1 text-xs text-(--text-tertiary)">
                    <Clock aria-hidden="true" className="h-3 w-3" />
                    {booking.time} · {booking.service}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[booking.status]}`}>
                  {booking.status === "unconfirmed" ? (
                    <span className="flex items-center gap-1"><AlertCircle className="h-3 w-3" /> Pending</span>
                  ) : (
                    <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Confirmed</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <LiveActivityRail events={LIVE_ACTIVITY_EVENTS} />
    </div>
  );
}
