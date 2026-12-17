/* DEMO_CONTENT */
/*
 * Dashboard header chrome: sample notifications array, fake user
 * profile ("Demo User A" / demo.user.a@example.test), and any quota copy in the
 * dropdown are placeholder content. Developers MUST replace before
 * publishing. See DEMO_CONTENT.md for the full checklist.
 */
"use client";

import { useCallback, useState, useEffect, useRef, type KeyboardEvent, type RefObject } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu, Search, Bell, Sun, Moon, ChevronRight, ChevronDown, Settings, LogOut,
} from "lucide-react";
import { useTheme } from "@/components/providers";
import { useViewTransition } from "@/lib/animations/use-view-transition";

const PROFILE_MENU_ITEM_COUNT = 2;

const NOTIFICATIONS = [
  { id: 1, title: "Model update available", desc: "A new provider model is available in your workspace.", time: "2m ago", unread: true },
  { id: 2, title: "Document embedded", desc: "brand-guidelines-2025.pdf processed successfully.", time: "18m ago", unread: true },
  { id: 3, title: "Usage alert", desc: "You\u2019ve used 75% of your monthly token quota.", time: "1h ago", unread: false },
  { id: 4, title: "Team invite accepted", desc: "Demo User D joined your workspace.", time: "3h ago", unread: false },
];

const NOTIFICATIONS_PANEL_ID = "dashboard-notifications-panel";
const PROFILE_MENU_ID = "dashboard-profile-menu";

interface DashboardHeaderProps {
  breadcrumb: string;
  onOpenSidebar: () => void;
  onOpenSearch: () => void;
  /** Forwarded to the "Open sidebar" trigger so the drawer's inert-background
   *  exempt list can keep it interactive while the drawer is open. */
  openSidebarRef?: RefObject<HTMLButtonElement | null>;
}

export function DashboardHeader({ breadcrumb, onOpenSidebar, onOpenSearch, openSidebarRef }: DashboardHeaderProps) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifTriggerRef = useRef<HTMLButtonElement>(null);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const profileSettingsRef = useRef<HTMLAnchorElement>(null);
  const profileSignOutRef = useRef<HTMLButtonElement>(null);
  const [focusedProfileIdx, setFocusedProfileIdx] = useState(0);

  const triggerViewTransition = useViewTransition();
  const toggleTheme = (e: React.MouseEvent) => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    triggerViewTransition(e, () => setTheme(next));
  };

  const closeNotifications = useCallback((restoreFocus = false) => {
    setNotifOpen(false);
    if (restoreFocus) window.requestAnimationFrame(() => notifTriggerRef.current?.focus());
  }, []);

  const closeProfile = useCallback((restoreFocus = false) => {
    setProfileOpen(false);
    if (restoreFocus) window.requestAnimationFrame(() => profileTriggerRef.current?.focus());
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifOpen && notifRef.current && !notifRef.current.contains(e.target as Node)) closeNotifications(false);
      if (profileOpen && profileRef.current && !profileRef.current.contains(e.target as Node)) closeProfile(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [closeNotifications, closeProfile, notifOpen, profileOpen]);

  /* Close dropdowns on Escape */
  useEffect(() => {
    const handler = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        if (notifOpen) closeNotifications(true);
        if (profileOpen) closeProfile(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [closeNotifications, closeProfile, notifOpen, profileOpen]);

  /* Focus first profile menu item on open */
  useEffect(() => {
    if (!profileOpen) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: reset focus index when menu opens
    setFocusedProfileIdx(0);
    const id = window.requestAnimationFrame(() => {
      profileSettingsRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, [profileOpen]);

  function focusProfileItem(idx: number): void {
    if (idx === 0) profileSettingsRef.current?.focus();
    else profileSignOutRef.current?.focus();
  }

  function handleProfileKeyDown(e: KeyboardEvent<HTMLDivElement>): void {
    const last = PROFILE_MENU_ITEM_COUNT - 1;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = focusedProfileIdx >= last ? 0 : focusedProfileIdx + 1;
      setFocusedProfileIdx(next);
      focusProfileItem(next);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = focusedProfileIdx <= 0 ? last : focusedProfileIdx - 1;
      setFocusedProfileIdx(next);
      focusProfileItem(next);
    } else if (e.key === "Home") {
      e.preventDefault();
      setFocusedProfileIdx(0);
      focusProfileItem(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setFocusedProfileIdx(last);
      focusProfileItem(last);
    } else if (e.key === "Tab") {
      closeProfile(false);
    }
  }

  const unreadCount = NOTIFICATIONS.filter((n) => n.unread).length;

  return (
    <header className="flex h-16 items-center gap-4 border-b border-(--glass-5) px-6">
      <button ref={openSidebarRef} type="button" onClick={onOpenSidebar} className="flex min-h-11 min-w-11 items-center justify-center text-(--text-tertiary) lg:hidden" aria-label="Open sidebar">
        <Menu className="h-5 w-5" />
      </button>

      <nav className="hidden md:block" aria-label="Breadcrumb">
        <ol className="flex items-center gap-1.5 text-sm">
          <li
            className="text-(--text-tertiary)"
            // When breadcrumb === "Chat" the only crumb IS the current page,
            // so it carries aria-current; otherwise it's a parent crumb.
            aria-current={breadcrumb === "Chat" ? "page" : undefined}
          >
            Chat
          </li>
          {breadcrumb !== "Chat" && (
            <>
              <li className="flex items-center" aria-hidden="true">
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

      <button type="button" onClick={onOpenSearch} className="flex min-h-11 items-center gap-2 rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-3 py-1.5 text-sm text-(--text-tertiary) transition-colors hover:border-(--glass-20)">
        <Search className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Search…</span>
        <span className="sr-only sm:hidden">Search</span>
        <kbd aria-hidden="true" className="hidden rounded bg-(--glass-5) px-1.5 py-0.5 font-mono text-xs text-(--text-tertiary) sm:inline">⌘K</kbd>
      </button>

      <button type="button" onClick={toggleTheme} className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-(--glass-8) bg-(--glass-5) backdrop-blur-md text-(--text-tertiary) transition-all hover:border-(--glass-20) hover:bg-(--glass-8) hover:text-(--text-primary) hover:shadow-[0_0_12px_var(--brand-glow)]" aria-label="Toggle theme">
        {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      {/* Notifications */}
      <div className="relative" ref={notifRef}>
        <button ref={notifTriggerRef} type="button" onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }} className="relative flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-(--glass-10) text-(--text-tertiary) transition-colors hover:border-(--glass-20) hover:text-(--text-primary)" aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"} aria-expanded={notifOpen} aria-controls={NOTIFICATIONS_PANEL_ID}>
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span aria-hidden="true" className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-(--brand-accent) text-xs font-bold text-brand-accent-foreground">{unreadCount}</span>
          )}
        </button>
        {notifOpen && (
          <div id={NOTIFICATIONS_PANEL_ID} className="absolute right-0 top-12 z-50 w-80 rounded-xl border border-(--glass-10) bg-(--bg-surface) shadow-2xl">
            <div className="flex items-center justify-between border-b border-(--glass-5) px-4 py-3">
              <h2 className="text-sm font-semibold text-(--text-primary)">Notifications</h2>
              <button type="button" className="min-h-11 rounded-md px-2 text-xs text-(--brand-accent-text) hover:text-(--brand-accent-text)">Mark all read</button>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {NOTIFICATIONS.map((n) => (
                <div key={n.id} className={`flex gap-3 border-b border-(--glass-5) px-4 py-3 last:border-0 ${n.unread ? "bg-(--brand-accent)/5" : ""}`}>
                  {n.unread && <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-(--brand-accent)" />}
                  <div className={n.unread ? "" : "pl-5"}>
                    <p className="text-sm font-medium text-(--text-primary)">{n.title}</p>
                    <p className="text-xs text-(--text-tertiary)">{n.desc}</p>
                    <p className="mt-1 text-xs text-(--text-tertiary)">{n.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-(--glass-5) px-4 py-2">
              <button type="button" className="min-h-11 w-full rounded-lg py-1.5 text-center text-xs font-medium text-(--brand-accent-text) hover:bg-(--brand-accent)/5">View all notifications</button>
            </div>
          </div>
        )}
      </div>

      {/* Profile dropdown */}
      <div className="relative" ref={profileRef}>
        <button ref={profileTriggerRef} type="button" onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }} className="flex min-h-11 items-center gap-2 rounded-xl px-2 py-1 transition-colors hover:bg-(--glass-5)" aria-haspopup="menu" aria-expanded={profileOpen} aria-controls={PROFILE_MENU_ID}>
          <div aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-(--brand-accent)/20 text-xs font-bold text-(--brand-accent-text)">DA</div>
          <div className="hidden text-left md:block">
            <p className="text-sm font-medium leading-none text-(--text-primary)">Demo User A</p>
            <p className="text-xs text-(--text-tertiary)">Pro Plan</p>
          </div>
          <ChevronDown className="hidden h-3.5 w-3.5 text-(--text-tertiary) md:block" />
          <span className="sr-only">Account menu</span>
        </button>
        {profileOpen && (
          <div
            ref={profileMenuRef}
            id={PROFILE_MENU_ID}
            role="menu"
            tabIndex={-1}
            aria-label="Account menu"
            onKeyDown={handleProfileKeyDown}
            className="absolute right-0 top-12 z-50 w-56 rounded-xl border border-(--glass-10) bg-(--bg-surface) py-1 shadow-2xl"
          >
            <div className="border-b border-(--glass-5) px-4 py-3">
              <p className="text-sm font-medium text-(--text-primary)">Demo User A</p>
              <p className="text-xs text-(--text-tertiary)">demo.user.a@example.test</p>
            </div>
            <div className="py-1">
              <Link
                ref={profileSettingsRef}
                href="/dashboard/settings/"
                prefetch={false}
                role="menuitem"
                tabIndex={focusedProfileIdx === 0 ? 0 : -1}
                onClick={() => closeProfile(false)}
                className="flex min-h-11 items-center gap-2 px-4 py-2 text-sm text-(--text-secondary) hover:bg-(--glass-5) hover:text-(--text-primary) focus-visible:bg-(--glass-5) focus-visible:text-(--text-primary) focus-visible:outline-2 focus-visible:outline-(--brand-accent) focus-visible:outline-offset-[-2px]"
              >
                <Settings className="h-3.5 w-3.5" /> Settings
              </Link>
            </div>
            <div className="border-t border-(--glass-5) py-1">
              <button
                ref={profileSignOutRef}
                type="button"
                role="menuitem"
                tabIndex={focusedProfileIdx === 1 ? 0 : -1}
                onClick={() => { closeProfile(false); router.push("/login/"); }}
                className="flex min-h-11 w-full items-center gap-2 px-4 py-2 text-sm text-severity-error hover:bg-(--glass-5) focus-visible:bg-(--glass-5) focus-visible:outline-2 focus-visible:outline-(--brand-accent) focus-visible:outline-offset-[-2px]"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
