"use client";

/* DEMO_CONTENT — Notification titles, bodies, timestamps, and unread counts are
   illustrative. Wire this panel to your real notification source before publishing. */

import { useRef, useEffect, useState } from "react";
import { Bell, X } from "lucide-react";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { cn } from "@/lib/utils";

// CUSTOMISE: Replace with your notifications provider. Titles, descriptions,
// and timestamps below are illustrative placeholders.
const NOTIFICATIONS = [
  { id: 1, title: "Carbon target on track",        desc: "Q1 emissions down 12% YoY",                  time: "5m ago",  unread: true  },
  { id: 2, title: "3 new supplier reports",         desc: "Scope 3 data updated for Tier 1 suppliers",  time: "1h ago",  unread: true  },
  { id: 3, title: "Compliance deadline approaching", desc: "GHG Protocol submission due in 14 days",    time: "3h ago",  unread: false },
];

interface NotificationDropdownProps {
  onOpenChange?: (open: boolean) => void;
}

export function NotificationDropdown({ onOpenChange }: NotificationDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  useFocusTrap(panelRef, open);
  const unreadCount = NOTIFICATIONS.filter((n) => n.unread).length;

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    if (open) {
      document.addEventListener("mousedown", onClickOutside);
      document.addEventListener("keydown", onKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // when the panel closes, return focus to the trigger so keyboard
  // users don't get dropped back to the top of the tab order.
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (wasOpenRef.current && !open) {
      triggerRef.current?.focus();
    }
    wasOpenRef.current = open;
  }, [open]);

  function toggle() {
    setOpen((v) => !v);
    onOpenChange?.(!open);
  }

  return (
    <div ref={ref} className="relative">
      <button
        ref={triggerRef}
        onClick={toggle}
        className="relative flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : "Notifications"}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span aria-hidden="true" className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[color:var(--scope-1)] text-[10px] font-bold text-primary-foreground">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Notifications"
          tabIndex={-1}
          className="absolute right-0 top-full mt-2 w-80 rounded-xl border border-border bg-popover shadow-xl overflow-hidden z-50 focus:outline-none"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <span className="text-sm font-semibold text-popover-foreground">Notifications</span>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <span className="rounded-full bg-[color:var(--scope-1)]/20 text-[color:var(--scope-1)] text-[10px] px-1.5 py-0.5 font-mono font-semibold">
                  {unreadCount} new
                </span>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close notifications"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <div className="divide-y divide-border max-h-72 overflow-y-auto">
            {NOTIFICATIONS.map((n) => (
              <div
                key={n.id}
                className={cn(
                  "flex gap-3 px-4 py-3 text-sm transition-colors",
                  n.unread && "bg-muted/30",
                )}
              >
                <div className="flex-1 min-w-0">
                  <div className={cn("font-medium truncate text-xs", n.unread ? "text-popover-foreground" : "text-muted-foreground")}>
                    {n.title}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">{n.desc}</div>
                  <div className="text-[10px] text-muted-foreground mt-1 font-mono">{n.time}</div>
                </div>
                {n.unread && <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[color:var(--scope-1)] shrink-0" />}
              </div>
            ))}
          </div>
          <div className="px-4 py-2.5 border-t border-border">
            <button className="min-h-[44px] w-full flex items-center text-xs text-[color:var(--scope-1)] hover:opacity-80 transition-opacity">Mark all as read</button>
          </div>
        </div>
      )}
    </div>
  );
}
