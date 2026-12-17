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
  { id: 1, title: "Model update available", desc: "GPT-5.4 is now available in your workspace.", time: "2m ago", unread: true },
  { id: 2, title: "Document embedded", desc: "brand-guidelines-2025.pdf processed successfully.", time: "18m ago", unread: true },
  { id: 3, title: "Usage alert", desc: "You\u2019ve used 75% of your monthly token quota.", time: "1h ago", unread: false },
  { id: 4, title: "Team invite accepted", desc: "Alex Rivera joined your workspace.", time: "3h ago", unread: false },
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
  const profileRef = useRef<HTMLDivElement>(null);
  const notifTriggerRef = useRef<HTMLButtonElement>(null);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);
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

  /* Close dropdowns on Escape — return focus to the trigger that opened them */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (notifOpen) { setNotifOpen(false); notifTriggerRef.current?.focus(); }
        if (profileOpen) { setProfileOpen(false); profileTriggerRef.current?.focus(); }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [notifOpen, profileOpen]);

  useEffect(() => {
    if (notifOpen) notifMenuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, [notifOpen]);

  useEffect(() => {
    if (profileOpen) profileMenuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, [profileOpen]);

  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, menuRef: React.RefObject<HTMLDivElement | null>) => {
    if (!menuRef.current) return;
    const items = Array.from(menuRef.current.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    const idx = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown") { e.preventDefault(); items[(idx + 1) % items.length]?.focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); items[(idx - 1 + items.length) % items.length]?.focus(); }
  };

  const unreadCount = NOTIFICATIONS.filter((n) => n.unread).length;

  return (
    <header className="flex h-16 items-center gap-4 border-b border-white/5 px-6">
      <button type="button" onClick={onOpenSidebar} className="flex min-h-11 min-w-11 items-center justify-center text-(--text-tertiary) lg:hidden" aria-label="Open sidebar">
        <Menu className="h-5 w-5" />
      </button>

      <nav className="hidden items-center gap-1.5 text-sm md:flex" aria-label="Breadcrumb">
        <span className="text-(--text-tertiary)">Dashboard</span>
        {breadcrumb !== "Dashboard" && (
          <>
            <ChevronRight className="h-3 w-3 text-(--text-tertiary)" />
            <span className="font-medium text-(--text-primary)">{breadcrumb}</span>
          </>
        )}
      </nav>

      <div className="flex-1" />

      <button type="button" onClick={toggleTheme} className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-md text-(--text-tertiary) transition-all hover:border-white/20 hover:bg-white/[0.08] hover:text-(--text-primary) hover:shadow-[0_0_12px_var(--brand-glow)]" aria-label="Toggle theme">
        {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      {/* Notifications */}
      <div className="relative" ref={notifRef}>
        <button ref={notifTriggerRef} type="button" onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }} className="relative flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-white/10 text-(--text-tertiary) transition-colors hover:border-white/20 hover:text-(--text-primary)" aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"} aria-haspopup="menu" aria-expanded={notifOpen} aria-controls="notif-menu">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span aria-hidden="true" className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-(--brand-accent) text-xs font-bold text-brand-accent-foreground">{unreadCount}</span>
          )}
        </button>
        {notifOpen && (
          <div ref={notifMenuRef} role="menu" id="notif-menu" tabIndex={-1} onKeyDown={(e) => handleMenuKeyDown(e, notifMenuRef)} className="absolute right-0 top-12 z-50 w-80 rounded-xl border border-white/10 bg-(--bg-surface) shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
              <h2 className="text-sm font-semibold text-(--text-primary)">Notifications</h2>
              <button type="button" role="menuitem" className="inline-flex min-h-9 items-center rounded px-2 py-1 text-xs text-(--brand-accent-text) hover:text-(--brand-accent-hover)">Mark all read</button>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {NOTIFICATIONS.map((n) => (
                <div key={n.id} className={`flex gap-3 border-b border-white/5 px-4 py-3 last:border-0 ${n.unread ? "bg-(--brand-accent)/5" : ""}`}>
                  {n.unread && <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-(--brand-accent)" />}
                  <div className={n.unread ? "" : "pl-5"}>
                    <p className="text-sm font-medium text-(--text-primary)">{n.title}</p>
                    <p className="text-xs text-(--text-tertiary)">{n.desc}</p>
                    <p className="mt-1 text-xs text-(--text-tertiary)">{n.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-white/5 px-4 py-2">
              <button type="button" role="menuitem" className="inline-flex min-h-9 w-full items-center justify-center rounded-lg py-1.5 text-center text-xs font-medium text-(--brand-accent-text) hover:bg-(--brand-accent)/5">View all notifications</button>
            </div>
          </div>
        )}
      </div>

      {/* Profile dropdown */}
      <div className="relative" ref={profileRef}>
        <button ref={profileTriggerRef} type="button" onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }} className="flex items-center gap-2 rounded-xl px-1 py-1 transition-colors hover:bg-white/5" aria-haspopup="menu" aria-expanded={profileOpen} aria-controls="profile-menu">
          <div aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-(--brand-accent)/20 text-xs font-bold text-(--brand-accent-text)">JS</div>
          <div className="hidden text-left md:block">
            <p className="text-sm font-medium leading-none text-(--text-primary)">Jane Smith</p>
            <p className="text-xs text-(--text-tertiary)">Pro Plan</p>
          </div>
          <ChevronDown className="hidden h-3.5 w-3.5 text-(--text-tertiary) md:block" />
          <span className="sr-only">Account menu</span>
        </button>
        {profileOpen && (
          <div ref={profileMenuRef} role="menu" id="profile-menu" tabIndex={-1} onKeyDown={(e) => handleMenuKeyDown(e, profileMenuRef)} className="absolute right-0 top-12 z-50 w-56 rounded-xl border border-white/10 bg-(--bg-surface) py-1 shadow-2xl">
            <div className="border-b border-white/5 px-4 py-3">
              <p className="text-sm font-medium text-(--text-primary)">Jane Smith</p>
              <p className="text-xs text-(--text-tertiary)">jane@example.com</p>
            </div>
            <div className="py-1">
              <Link role="menuitem" href="/dashboard/settings/" className="flex items-center gap-2 px-4 py-2 text-sm text-(--text-secondary) hover:bg-white/5 hover:text-(--text-primary)">
                <Settings className="h-3.5 w-3.5" /> Settings
              </Link>
            </div>
            <div className="border-t border-white/5 py-1">
              <button type="button" role="menuitem" onClick={() => { setProfileOpen(false); router.push("/login/"); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-[var(--severity-error)] hover:bg-white/5">
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
