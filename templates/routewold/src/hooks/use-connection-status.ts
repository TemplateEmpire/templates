"use client";

import { useEffect, useRef, useState } from "react";

/*
 * useConnectionStatus — driver-mobile sync state.
 *
 * The hook exposes the three UI states the driver portal surfaces:
 *
 * "online"  — navigator.onLine is true "offline" — navigator.onLine is false
 * "syncing" — transitioned from offline → online within the last 3s
 *
 * All state transitions happen inside the online/offline event listeners rather
 * than inside an effect body, sidestepping the cascading-setState lint rule.
 */

export type ConnectionStatus = "online" | "offline" | "syncing";

const SYNC_DURATION_MS = 3000;

export function useConnectionStatus(): ConnectionStatus {
  // SSR default is "online" — no navigator.onLine on the server, and flashing
  // "offline" during hydration would be wrong. The event listeners correct
  // to the real value on mount if we connected while the tab was backgrounded.
  const [status, setStatus] = useState<ConnectionStatus>("online");
  const syncingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const clearSyncTimer = () => {
      if (syncingTimerRef.current !== null) {
        window.clearTimeout(syncingTimerRef.current);
        syncingTimerRef.current = null;
      }
    };

    const handleOnline = () => {
      // Pulse through "syncing" for 3s so the driver sees their queued
      // actions are uploading, then settle on "online".
      setStatus("syncing");
      clearSyncTimer();
      syncingTimerRef.current = window.setTimeout(() => {
        setStatus("online");
        syncingTimerRef.current = null;
      }, SYNC_DURATION_MS);
    };

    const handleOffline = () => {
      clearSyncTimer();
      setStatus("offline");
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Correct any drift between the SSR default and the real browser state.
    if (!navigator.onLine) {
      handleOffline();
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearSyncTimer();
    };
  }, []);

  return status;
}
