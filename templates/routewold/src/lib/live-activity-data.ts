/*
 * DEMO_CONTENT
 *
 * Domain-appropriate signals for a fleet / logistics / delivery routing platform
 * — deliveries, dispatches, route optimisations, driver check-ins, vehicle
 * flags, delays, temperature alerts, mileage logs.
 *
 * Icons are referenced by string identifier (`iconName`) — see the `ICON_MAP`
 * export in the component for the 8 available keys. Keeping events serializable
 * lets a Server Component fetch / shape the pool and hand it straight to the
 * Client Component rail.
 *
 * Keep at least 12+ entries so the rail's rolling cursor cycles through a
 * meaningful window before repeating.
 */

import type { ActivityEvent } from "@/components/ui/live-activity-rail";

export const LIVE_ACTIVITY_EVENTS: ReadonlyArray<ActivityEvent> = [
  {
    id: "delivery-complete",
    iconName: "check-circle",
    title: "Delivery complete",
    meta: "route-east-42 · on time",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "dispatch-sent",
    iconName: "arrow-up-right",
    title: "Dispatch sent",
    meta: "12 pkgs · van-09",
    badge: "-",
    badgeTone: "info",
  },
  {
    id: "route-optimized",
    iconName: "zap",
    title: "Route optimised",
    meta: "saved 14 min · -3 stops",
    badge: "-14m",
    badgeTone: "success",
  },
  {
    id: "driver-checked-in",
    iconName: "user-plus",
    title: "Driver checked in",
    meta: "Helena R. · van-09",
    badge: "ok",
    badgeTone: "info",
  },
  {
    id: "vehicle-flagged",
    iconName: "triangle-alert",
    title: "Vehicle flagged",
    meta: "truck-23 · service due",
    badge: "flag",
    badgeTone: "warning",
  },
  {
    id: "delay-reported",
    iconName: "bell",
    title: "Delay reported",
    meta: "route-west-12 · +35 min",
    badge: "+35m",
    badgeTone: "warning",
  },
  {
    id: "pickup-confirmed",
    iconName: "check-circle",
    title: "Pickup confirmed",
    meta: "warehouse-east · 84 pkgs",
    badge: "+84",
    badgeTone: "success",
  },
  {
    id: "temperature-alert",
    iconName: "triangle-alert",
    title: "Temperature alert",
    meta: "cold-chain · refer 12",
    badge: "alert",
    badgeTone: "error",
  },
  {
    id: "fuel-fill",
    iconName: "activity",
    title: "Fuel fill recorded",
    meta: "truck-04 · £142",
    badge: "-",
    badgeTone: "neutral",
  },
  {
    id: "mileage-logged",
    iconName: "circle-dot",
    title: "Mileage logged",
    meta: "fleet · 8,420 mi/wk",
    badge: "-",
    badgeTone: "info",
  },
  {
    id: "driver-rating",
    iconName: "arrow-up-right",
    title: "Driver rated",
    meta: "5★ · Wren O.",
    badge: "★★★★★",
    badgeTone: "success",
  },
  {
    id: "shift-end",
    iconName: "activity",
    title: "Shift ended",
    meta: "driver-12 · 9.5h",
    badge: "-",
    badgeTone: "neutral",
  },
];
