/* DEMO_CONTENT
 * Staff management panel for Tendholt — fictional staff members.
 * Replace with real staff data from your API before publishing.
 */
"use client";

import { useState } from "react";
import { UserPlus, Calendar, Shield, Star } from "lucide-react";

const ROLE_STYLES: Record<string, string> = {
  Owner: "bg-amber-500/15 text-(--badge-gold) border-amber-500/20",
  Therapist: "bg-(--brand-accent)/10 text-(--brand-accent-text) border-(--brand-accent)/20",
  Reception: "bg-tint/5 text-(--text-secondary) border-tint/10",
};

const INITIAL_STAFF = [
  { id: "s1", name: "Rachel T.", initials: "RT", email: "rachel@tendholt.example", role: "Owner", active: true, bookingsThisMonth: 42, rating: 4.9 },
  { id: "s2", name: "Priya K.", initials: "PK", email: "priya@tendholt.example", role: "Therapist", active: true, bookingsThisMonth: 31, rating: 4.8 },
  { id: "s3", name: "Sam L.", initials: "SL", email: "sam@tendholt.example", role: "Reception", active: false, bookingsThisMonth: 0, rating: 0 },
];

export function SettingsStaff() {
  const [staff] = useState(INITIAL_STAFF);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-(--text-primary)">Staff members</h2>
          <p className="mt-1 text-sm text-(--text-secondary)">
            Manage your team. Each active member gets their own calendar. Available on the Team plan.
          </p>
        </div>
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-xl border border-tint/10 px-4 py-2 text-sm font-medium text-(--text-secondary) transition-colors hover:border-tint/20 hover:text-(--text-primary)"
        >
          <UserPlus aria-hidden="true" className="h-4 w-4" />
          Invite staff
        </button>
      </div>

      <ul className="space-y-3">
        {staff.map((member) => (
          <li
            key={member.id}
            className={`flex flex-wrap items-center gap-4 rounded-2xl border bg-(--bg-elevated) px-5 py-4 ${member.active ? "border-tint/8" : "border-tint/5 opacity-60"}`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-(--brand-accent)/10 text-sm font-bold text-(--brand-accent-text)">
              {member.initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-(--text-primary)">{member.name}</p>
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${ROLE_STYLES[member.role]}`}>
                  {member.role}
                </span>
                {!member.active && (
                  <span className="rounded-full bg-tint/5 px-2.5 py-0.5 text-xs text-(--text-tertiary)">Inactive</span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-(--text-tertiary)">{member.email}</p>
            </div>
            {member.active && (
              <div className="flex gap-4 text-xs text-(--text-tertiary)">
                <span className="flex items-center gap-1">
                  <Calendar aria-hidden="true" className="h-3.5 w-3.5" />
                  {member.bookingsThisMonth} bookings
                </span>
                {member.rating > 0 && (
                  <span className="flex items-center gap-1">
                    <Star aria-hidden="true" className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {member.rating}
                  </span>
                )}
              </div>
            )}
            <button
              type="button"
              className="rounded-xl border border-tint/10 px-3 py-1.5 text-xs text-(--text-secondary) transition-colors hover:border-tint/20"
            >
              Edit
            </button>
          </li>
        ))}
      </ul>

      <div className="rounded-xl border border-(--brand-accent)/20 bg-(--brand-accent)/5 p-4 text-sm">
        <div className="flex items-start gap-2">
          <Shield aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-(--brand-accent-text)" />
          <div>
            <p className="font-medium text-(--text-primary)">Staff management is a Team plan feature</p>
            <p className="mt-0.5 text-(--text-secondary)">Add up to 10 staff members with individual calendars and role-based permissions.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
