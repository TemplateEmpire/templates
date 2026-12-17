"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, ChevronDown, HelpCircle, LogOut, Settings, X } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { HELP_LINKS, NOTIFICATIONS, useOutsideClick, usePopoverEscape } from "@/components/layout/dashboard-header-data";

export function DashboardHeaderActions() {
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);

  const notifRef = useRef<HTMLDivElement>(null);
  const helpRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const helpPanelRef = useRef<HTMLDivElement>(null);
  const notifPanelRef = useRef<HTMLDivElement>(null);
  const profilePanelRef = useRef<HTMLDivElement>(null);
  const helpTriggerRef = useRef<HTMLButtonElement>(null);
  const notifTriggerRef = useRef<HTMLButtonElement>(null);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  useOutsideClick(notifRef, () => setNotifOpen(false));
  useOutsideClick(helpRef, () => setHelpOpen(false));
  useOutsideClick(profileRef, () => setProfileOpen(false));
  usePopoverEscape(helpOpen, setHelpOpen, helpTriggerRef);
  usePopoverEscape(notifOpen, setNotifOpen, notifTriggerRef);
  usePopoverEscape(profileOpen, setProfileOpen, profileTriggerRef);
  useFocusTrap(helpPanelRef, helpOpen);
  useFocusTrap(notifPanelRef, notifOpen);
  useFocusTrap(profilePanelRef, profileOpen);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const markAllRead = () => setNotifications((ns) => ns.map((n) => ({ ...n, unread: false })));
  const dismiss = (id: number) => setNotifications((ns) => ns.filter((n) => n.id !== id));

  return (
    <div className="flex shrink-0 items-center gap-1 px-2 sm:gap-2 sm:px-4">
      <div ref={helpRef} className="relative hidden sm:block">
        <button
          ref={helpTriggerRef}
          type="button"
          aria-label="Help"
          aria-controls="dashboard-help-menu"
          aria-expanded={helpOpen}
          aria-haspopup="dialog"
          onClick={() => {
            setHelpOpen((o) => !o);
            setNotifOpen(false);
          }}
          className={`flex h-11 w-11 items-center justify-center rounded-md transition-colors ${helpOpen ? "bg-[var(--hover-bg)] text-[var(--text-secondary)]" : "text-[var(--text-tertiary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-secondary)]"}`}
        >
          <HelpCircle className="h-4 w-4" />
        </button>

        {helpOpen && (
          <div
            id="dashboard-help-menu"
            ref={helpPanelRef}
            role="dialog"
            aria-label="Help and resources"
            tabIndex={-1}
            className="absolute right-0 top-full mt-2 w-52 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] py-1 shadow-xl focus:outline-none"
          >
            <p className="px-3 pb-1 pt-2 text-[10px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">Help & resources</p>
            {HELP_LINKS.map(({ icon: Icon, label, href }) => (
              <Link
                key={label}
                href={href}
                onClick={() => setHelpOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)] focus-visible:bg-[var(--hover-bg)] focus-visible:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--brand-accent)] focus-visible:outline-offset-[-2px]"
              >
                <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[var(--text-tertiary)]" />
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>

      <div ref={notifRef} className="relative">
        <button
          ref={notifTriggerRef}
          type="button"
          aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
          aria-controls="dashboard-notifications"
          aria-expanded={notifOpen}
          aria-haspopup="dialog"
          onClick={() => {
            setNotifOpen((o) => !o);
            setHelpOpen(false);
          }}
          className={`relative flex h-11 w-11 items-center justify-center rounded-md transition-colors ${notifOpen ? "bg-[var(--hover-bg)] text-[var(--text-secondary)]" : "text-[var(--text-tertiary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-secondary)]"}`}
        >
          <Bell aria-hidden="true" className="h-4 w-4" />
          {unreadCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute right-1 top-1 flex h-2 w-2 items-center justify-center rounded-full bg-[var(--brand-accent)]"
            />
          )}
        </button>

        {notifOpen && (
          <div
            id="dashboard-notifications"
            ref={notifPanelRef}
            role="dialog"
            aria-label="Notifications"
            tabIndex={-1}
            className="absolute right-0 top-full mt-2 w-80 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] shadow-xl focus:outline-none"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-primary)] px-4 py-3">
              <span className="text-sm font-medium text-[var(--text-primary)]">
                Notifications{" "}
                {unreadCount > 0 && (
                  <span className="ml-1.5 rounded-full bg-[var(--brand-accent)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--bg-deep)]">
                    {unreadCount}
                  </span>
                )}
              </span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex min-h-11 items-center rounded px-2 text-xs text-[var(--brand-accent)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
                >
                  Mark all read
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-[var(--text-tertiary)]">All caught up.</div>
            ) : (
              <div className="max-h-[340px] overflow-y-auto">
                {notifications.map(({ id, icon: Icon, iconColor, title, body, time, unread }) => (
                  <div
                    key={id}
                    className={`group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-[var(--hover-bg)] ${unread ? "bg-[var(--bg-elevated)]" : ""}`}
                  >
                    <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-snug text-[var(--text-primary)]">{title}</p>
                      <p className="mt-0.5 text-xs leading-snug text-[var(--text-tertiary)]">{body}</p>
                      <p className="mt-1 text-[10px] text-[var(--text-tertiary)]">{time}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => dismiss(id)}
                      aria-label="Dismiss"
                      className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded text-[var(--text-tertiary)] opacity-0 transition-opacity hover:text-[var(--text-secondary)] focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)] group-hover:opacity-100 group-focus-within:opacity-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <ThemeToggle />
      <div className="hidden h-4 w-px bg-[var(--border-primary)] sm:block" />
      <div ref={profileRef} className="relative">
        <button
          ref={profileTriggerRef}
          type="button"
         
          aria-controls="dashboard-account-menu"
          aria-expanded={profileOpen}
          aria-haspopup="dialog"
          onClick={() => {
            setProfileOpen((o) => !o);
            setNotifOpen(false);
            setHelpOpen(false);
          }}
          className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md px-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--hover-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)] lg:min-w-0 lg:justify-start"
        >
          {/* DEMO_CONTENT */}
          <div aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand-accent)] text-[10px] font-bold text-[var(--bg-deep)]">
            S
          </div>
          <div className="hidden text-left lg:block">
            <p className="text-xs font-medium leading-none text-[var(--text-primary)]">Sarah Whitmore</p>
            <p className="text-[10px] text-[var(--text-tertiary)]">Free tier</p>
          </div>
          <ChevronDown
            className={`hidden h-3 w-3 text-[var(--text-tertiary)] transition-transform duration-150 lg:block ${profileOpen ? "rotate-180" : ""}`}
          />
          <span className="sr-only">Account menu</span>
        </button>
        {profileOpen && (
          <div
            id="dashboard-account-menu"
            ref={profilePanelRef}
            role="dialog"
            aria-label="Account menu"
            tabIndex={-1}
            className="absolute right-0 top-full z-50 mt-2 w-52 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] py-1 shadow-xl focus:outline-none"
          >
            {/* DEMO_CONTENT */}
            <div className="border-b border-[var(--border-primary)] px-3 py-2.5">
              <p className="text-sm font-medium text-[var(--text-primary)]">Sarah Whitmore</p>
              <p className="text-xs text-[var(--text-tertiary)]">sarah.whitmore@example.com</p>
            </div>
            <div className="py-1">
              <Link
                href="/dashboard/settings/"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)] focus-visible:bg-[var(--hover-bg)] focus-visible:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--brand-accent)] focus-visible:outline-offset-[-2px]"
              >
                <Settings aria-hidden="true" className="h-3.5 w-3.5 shrink-0" /> Settings
              </Link>
            </div>
            <div className="border-t border-[var(--border-primary)] py-1">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  router.push("/");
                }}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-[var(--status-error)] transition-colors hover:bg-[var(--hover-bg)] focus-visible:bg-[var(--hover-bg)] focus-visible:outline-2 focus-visible:outline-[var(--brand-accent)] focus-visible:outline-offset-[-2px]"
              >
                <LogOut aria-hidden="true" className="h-3.5 w-3.5" /> Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
