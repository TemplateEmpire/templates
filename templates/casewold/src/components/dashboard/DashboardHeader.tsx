/* DEMO_CONTENT
 * Replace demo user details (name, email, avatar initials, plan label)
 * with your own placeholder values before publishing.
 * See DEMO_CONTENT.md for the full inventory.
 */
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu, Bell, Sun, Moon, ChevronRight, ChevronDown, Settings, LogOut,
} from "lucide-react";
import { useTheme } from "@/components/providers";
import { useViewTransition } from "@/lib/animations/use-view-transition";

const NOTIFICATIONS = [
  { id: 1, title: "Matter deadline approaching", desc: "Harrison v. Meridian Corp: hearing scheduled in 3 days.", time: "2m ago", unread: true },
  { id: 2, title: "Document ready for review", desc: "Blackwood Merger NDA: draft v4 awaiting your approval.", time: "18m ago", unread: true },
  { id: 3, title: "Time entry reminder", desc: "No time logged for Estate of R. Holloway this week.", time: "1h ago", unread: false },
  { id: 4, title: "Invoice sent", desc: "Invoice #1042 for $4,850 sent to Nguyen IP Portfolio.", time: "3h ago", unread: false },
];

interface DashboardHeaderProps {
  breadcrumb: string;
  onOpenSidebar: () => void;
}

export function DashboardHeader({ breadcrumb, onOpenSidebar }: DashboardHeaderProps) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const triggerViewTransition = useViewTransition();
  const toggleTheme = (e: React.MouseEvent) => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    triggerViewTransition(e, () => setTheme(next));
  };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifOpen && notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileOpen && profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [notifOpen, profileOpen]);

  /* Move focus to first interactive item when dropdowns open */
  useEffect(() => {
    if (notifOpen) {
      const first = notifMenuRef.current?.querySelector<HTMLElement>("button");
      first?.focus();
    }
  }, [notifOpen]);

  useEffect(() => {
    if (profileOpen) {
      const first = profileMenuRef.current?.querySelector<HTMLElement>('[role="menuitem"]');
      first?.focus();
    }
  }, [profileOpen]);

  /* Close dropdowns on Escape and return focus to trigger */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (notifOpen) {
          setNotifOpen(false);
          notifRef.current?.querySelector<HTMLElement>("button")?.focus();
        } else if (profileOpen) {
          setProfileOpen(false);
          profileRef.current?.querySelector<HTMLElement>("button")?.focus();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [notifOpen, profileOpen]);

  const unreadCount = NOTIFICATIONS.filter((n) => n.unread).length;

  return (
    <header className="flex h-16 items-center gap-4 border-b border-tint/5 px-6">
      <button type="button" onClick={onOpenSidebar} className="flex min-h-11 min-w-11 items-center justify-center text-(--text-tertiary) lg:hidden" aria-label="Open sidebar">
        <Menu className="h-5 w-5" />
      </button>

      <nav className="hidden items-center gap-1.5 text-sm md:flex" aria-label="Breadcrumb">
        <ol className="flex items-center gap-1.5">
          <li>
            <span className="text-(--text-tertiary)">Dashboard</span>
          </li>
          {breadcrumb !== "Dashboard" && (
            <>
              <li aria-hidden="true">
                <ChevronRight className="h-3 w-3 text-(--text-tertiary)" />
              </li>
              <li>
                <span className="font-medium text-(--text-primary)" aria-current="page">{breadcrumb}</span>
              </li>
            </>
          )}
        </ol>
      </nav>

      <div className="flex-1" />

      <button type="button" onClick={toggleTheme} className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-md text-(--text-tertiary) transition-all hover:border-tint/20 hover:bg-white/[0.08] hover:text-(--text-primary) hover:shadow-[0_0_12px_var(--brand-glow)]" aria-label="Toggle theme">
        {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      {/* Notifications */}
      <div className="relative" ref={notifRef}>
        <button type="button" onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }} className="relative flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-tint/10 text-(--text-tertiary) transition-colors hover:border-tint/20 hover:text-(--text-primary)" aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"} aria-expanded={notifOpen} aria-controls="notifications-menu" aria-haspopup="menu">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span aria-hidden="true" className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-(--brand-accent) text-xs font-bold text-(--on-accent)">{unreadCount}</span>
          )}
        </button>
        {notifOpen && (
          <div
            id="notifications-menu"
            ref={notifMenuRef}
            role="menu"
            tabIndex={-1}
            aria-label="Notifications"
            className="absolute right-0 top-12 z-50 w-80 rounded-xl border border-tint/10 bg-(--bg-surface) shadow-2xl"
            onKeyDown={(e) => {
              const btns = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("button"));
              const idx = btns.indexOf(document.activeElement as HTMLElement);
              if (e.key === "ArrowDown") { e.preventDefault(); btns[(idx + 1) % btns.length]?.focus(); }
              else if (e.key === "ArrowUp") { e.preventDefault(); btns[(idx - 1 + btns.length) % btns.length]?.focus(); }
            }}
          >
            <div role="none" className="flex items-center justify-between border-b border-tint/5 px-4 py-3">
              <h2 className="text-sm font-semibold text-(--text-primary)">Notifications</h2>
              <button type="button" role="menuitem" className="inline-flex min-h-[44px] min-w-[80px] items-center justify-center rounded px-2 py-1 text-xs text-(--brand-accent-text) hover:text-(--brand-accent-hover)">Mark all read</button>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {NOTIFICATIONS.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  role="menuitem"
                  className={`flex w-full gap-3 border-b border-tint/5 px-4 py-3 text-left last:border-0 transition-colors hover:bg-tint/3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--brand-accent) ${n.unread ? "bg-(--brand-accent)/5" : ""}`}
                >
                  {n.unread && <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-(--brand-accent)" aria-hidden="true" />}
                  <div className={n.unread ? "" : "pl-5"}>
                    <p className="text-sm font-medium text-(--text-primary)">{n.title}</p>
                    <p className="text-xs text-(--text-tertiary)">{n.desc}</p>
                    <p className="mt-1 text-xs text-(--text-tertiary)">{n.time}</p>
                  </div>
                </button>
              ))}
            </div>
            <div role="none" className="border-t border-tint/5 px-4 py-2">
              <button type="button" role="menuitem" className="w-full rounded-lg py-1.5 text-center text-xs font-medium text-(--brand-accent-text) hover:bg-(--brand-accent)/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)">View all notifications</button>
            </div>
          </div>
        )}
      </div>

      {/* Profile dropdown */}
      <div className="relative" ref={profileRef}>
        <button type="button" onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }} className="flex items-center gap-2 rounded-xl px-1 py-1 transition-colors hover:bg-tint/5" aria-expanded={profileOpen} aria-haspopup="menu">
          <div aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-(--brand-accent)/20 text-xs font-bold text-(--brand-accent-text)">JS</div>
          <div className="hidden text-left md:block">
            <p className="text-sm font-medium leading-none text-(--text-primary)">Jane Smith</p>
            <p className="text-xs text-(--text-tertiary)">Firm Plan</p>
          </div>
          <ChevronDown aria-hidden="true" className="hidden h-3.5 w-3.5 text-(--text-tertiary) md:block" />
          <span className="sr-only">Account menu</span>
        </button>
        {profileOpen && (
          <div
              ref={profileMenuRef}
              className="absolute right-0 top-12 z-50 w-56 rounded-xl border border-tint/10 bg-(--bg-surface) py-1 shadow-2xl"
              role="menu"
              tabIndex={-1}
              aria-label="Account menu"
              onKeyDown={(e) => {
                const items = Array.from(
                  e.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')
                );
                const idx = items.indexOf(document.activeElement as HTMLElement);
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  items[(idx + 1) % items.length]?.focus();
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  items[(idx - 1 + items.length) % items.length]?.focus();
                }
              }}
            >
            <div className="border-b border-tint/5 px-4 py-3" role="none">
              <p className="text-sm font-medium text-(--text-primary)">Jane Smith</p>
              <p className="text-xs text-(--text-tertiary)">jane@example.com</p>
            </div>
            <div className="py-1" role="none">
              <Link href="/dashboard/settings/" role="menuitem" className="flex items-center gap-2 px-4 py-2 text-sm text-(--text-secondary) hover:bg-tint/5 hover:text-(--text-primary)">
                <Settings className="h-3.5 w-3.5" aria-hidden="true" /> Settings
              </Link>
            </div>
            <div className="border-t border-tint/5 py-1" role="none">
              <button type="button" role="menuitem" onClick={() => { setProfileOpen(false); router.push("/login/"); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-[var(--severity-error)] hover:bg-tint/5">
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" /> Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
