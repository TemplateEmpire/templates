"use client";

import { Wifi, WifiOff, RefreshCw } from "lucide-react";
import { useConnectionStatus, type ConnectionStatus } from "@/hooks/use-connection-status";

/*
 * ConnectionPill — compact sync-state indicator for the driver portal.
 *
 * Drivers need to know, at a glance, whether their recent actions are uploaded.
 * The pill surfaces that through three states:
 *
 * online  — blue dot, "Online" offline — failed-red bg, "Offline · queued"
 * syncing — orange, rotating icon, "Syncing"
 *
 * Placed in the driver-portal top bar so it is always visible without stealing
 * focus. On the customer tracking page, a sibling variant could be used for the
 * driver's GPS state — out of scope here.
 */

interface ConnectionPillProps {
  /** Override the live status (useful for docs/stories and the POD review screen). */
  status?: ConnectionStatus;
  compact?: boolean;
  className?: string;
}

const COPY: Record<ConnectionStatus, string> = {
  online: "Online",
  offline: "Offline · queued",
  syncing: "Syncing",
};

export function ConnectionPill({ status, compact = false, className = "" }: ConnectionPillProps) {
  const live = useConnectionStatus();
  const state = status ?? live;

  const icon =
    state === "offline" ? (
      <WifiOff className="size-3.5" aria-hidden="true" />
    ) : state === "syncing" ? (
      <RefreshCw className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
    ) : (
      <Wifi className="size-3.5" aria-hidden="true" />
    );

  const tone =
    state === "offline"
      ? "bg-[var(--status-failed-bg)] text-[var(--status-failed-text)] border-[var(--status-failed-text)]/30"
      : state === "syncing"
        ? "bg-[var(--status-delayed-bg)] text-[var(--status-delayed-text)] border-[var(--alert-warning)]/30"
        : "bg-[var(--accent-subtle)] text-[var(--accent-text)] border-[var(--accent)]/30";

  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${tone} ${className}`}
    >
      {icon}
      {!compact && <span>{COPY[state]}</span>}
    </span>
  );
}
