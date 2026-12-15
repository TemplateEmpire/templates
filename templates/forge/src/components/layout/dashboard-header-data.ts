/* DEMO_CONTENT */

import { useEffect, type RefObject } from "react";
import { AlertTriangle, CheckCircle, Zap, Info, BookOpen, ExternalLink } from "lucide-react";

export const NOTIFICATIONS = [
  {
    id: 1,
    icon: AlertTriangle,
    iconColor: "text-[var(--status-warning)]",
    title: "Webhook delivery failed",
    body: "billing-events -> 3 retries exhausted",
    time: "2m ago",
    unread: true,
  },
  {
    id: 2,
    icon: CheckCircle,
    iconColor: "text-[var(--status-success)]",
    title: "Deployment complete",
    body: "api-gateway v2.4.1 is live",
    time: "18m ago",
    unread: true,
  },
  {
    id: 3,
    icon: Zap,
    iconColor: "text-[var(--brand-accent)]",
    title: "Usage at 25% of limit",
    body: "124k / 500k requests this period",
    time: "1h ago",
    unread: false,
  },
  {
    id: 4,
    icon: Info,
    iconColor: "text-[var(--text-tertiary)]",
    title: "Scheduled maintenance",
    body: "Mar 8 - 02:00-04:00 UTC - no downtime expected",
    time: "3h ago",
    unread: false,
  },
];

export const HELP_LINKS = [
  { icon: BookOpen, label: "Documentation", href: "/docs/" },
  { icon: ExternalLink, label: "Status page", href: "/status/" },
];

export const BREADCRUMB_MAP: { href: string; label: string }[] = [
  { href: "/dashboard/empty/", label: "Projects" },
  { href: "/dashboard/analytics/", label: "Analytics" },
  { href: "/dashboard/logs/", label: "Logs" },
  { href: "/dashboard/api-keys/", label: "API Keys" },
  { href: "/dashboard/webhooks/", label: "Webhooks" },
  { href: "/dashboard/cli-sdk/", label: "CLI & SDK" },
  { href: "/dashboard/team/", label: "Team" },
  { href: "/dashboard/billing/", label: "Billing" },
  { href: "/dashboard/audit/", label: "Audit Log" },
  { href: "/dashboard/settings/", label: "Settings" },
];

export function useOutsideClick(ref: RefObject<HTMLElement | null>, handler: () => void): void {
  useEffect(() => {
    function listener(e: MouseEvent) {
      if (!ref.current || ref.current.contains(e.target as Node)) return;
      handler();
    }
    document.addEventListener("mousedown", listener);
    return () => document.removeEventListener("mousedown", listener);
  }, [ref, handler]);
}

export function usePopoverEscape(open: boolean, setOpen: (next: boolean) => void, triggerRef?: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
        triggerRef?.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, setOpen, triggerRef]);
}
