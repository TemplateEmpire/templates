"use client";

import { useRef, useEffect, useState } from "react";
import { Bell, AlertCircle, AlertTriangle, Info, CheckCircle2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFocusTrap } from "@/hooks/use-focus-trap";

const NOTIFICATIONS = [
  { id: 1, type: "critical", icon: AlertCircle,  title: "Ransomware activity detected",   desc: "WIN-PROD-07 · EDR triggered isolation",        time: "2m ago",  unread: true  },
  { id: 2, type: "warning",  icon: AlertTriangle,title: "DNS tunneling: 10.0.2.14",      desc: "Network sensor flagged suspicious DNS queries", time: "7m ago",  unread: true  },
  { id: 3, type: "info",     icon: Info,         title: "Compliance scan completed",      desc: "SOC 2: 94/100 controls passing",              time: "1h ago",  unread: false },
  { id: 4, type: "success",  icon: CheckCircle2, title: "Threat feed updated",            desc: "2,847 new IOCs ingested from 12 sources",      time: "2h ago",  unread: false },
  { id: 5, type: "info",     icon: Info,         title: "User access review due",         desc: "Quarterly review for 24 accounts pending",     time: "3h ago",  unread: false },
];

const NOTIF_COLORS: Record<string, string> = {
  critical: "text-critical",
  warning:  "text-warning",
  info:     "text-info",
  success:  "text-safe",
};

export function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, open);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  const unreadCount = NOTIFICATIONS.filter((n) => n.unread).length;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-8 w-8 min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <Bell aria-hidden="true" className="h-4 w-4" />
        {unreadCount > 0 && (
          <span aria-hidden="true" className="absolute right-1 top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Notifications"
          tabIndex={-1}
          onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
          className="absolute right-0 top-full mt-2 w-80 rounded-xl border border-border bg-popover shadow-2xl shadow-black/20 overflow-hidden z-50"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <span className="text-sm font-semibold text-popover-foreground">Notifications</span>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <span className="badge-critical text-[10px] px-1.5 py-0.5 rounded-full font-mono font-semibold">{unreadCount} new</span>
              )}
              <button onClick={() => setOpen(false)} aria-label="Close notifications" className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]">
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="divide-y divide-border max-h-72 overflow-y-auto">
            {NOTIFICATIONS.map((n) => {
              const NIcon = n.icon;
              return (
                <div key={n.id}
                  className={cn(
                    "flex gap-3 px-4 py-3 text-sm transition-colors",
                    n.unread && "bg-muted/30",
                  )}
                >
                  <NIcon className={cn("h-4 w-4 mt-0.5 shrink-0", NOTIF_COLORS[n.type])} />
                  <div className="flex-1 min-w-0">
                    <div className={cn("font-medium truncate text-xs", n.unread ? "text-popover-foreground" : "text-muted-foreground")}>
                      {n.title}
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">{n.desc}</div>
                    <div className="text-[10px] text-muted-foreground mt-1 font-mono">{n.time}</div>
                  </div>
                  {n.unread && <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />}
                </div>
              );
            })}
          </div>
          <div className="px-4 py-2.5 border-t border-border">
            <button className="min-h-[44px] w-full flex items-center text-xs text-info hover:text-info/80 transition-colors">Mark all as read</button>
          </div>
        </div>
      )}
    </div>
  );
}
