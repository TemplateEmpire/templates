"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Navigation2,
  Phone,
  Star,
  X,
  ChevronRight,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useFocusTrap } from "@/lib/use-focus-trap";
import type { Driver, Route, Vehicle } from "@/lib/mock-data";

/*
 * Drivers. The dedicated `/app/drivers/[driverId]/` page is kept for deep-links
 * + full profile; the drawer is the default in-app flow.
 */

interface Props {
  drivers: Driver[];
  vehicles: Vehicle[];
  routes: Route[];
}

export function DriversListView({ drivers, vehicles, routes }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = drivers.find((d) => d.id === openId) ?? null;
  const drawerRef = useRef<HTMLElement | null>(null);

  // Focus trap for driver detail drawer (WCAG 2.2 SC 2.1.2).
  useFocusTrap(drawerRef, openId !== null);

  // Close drawer on Escape, return focus to the invoking card.
  useEffect(() => {
    if (!openId) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenId(null);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [openId]);

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {drivers.map((driver) => {
          const vehicle = vehicles.find((v) => v.driverId === driver.id);
          const route = driver.activeRouteId
            ? routes.find((r) => r.id === driver.activeRouteId)
            : null;
          const selected = openId === driver.id;
          return (
            <button
              key={driver.id}
              type="button"
              onClick={() => setOpenId(driver.id)}
              aria-expanded={selected}
              className={`block space-y-4 rounded-2xl border p-6 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)] ${
                selected
                  ? "border-[var(--accent)] bg-[var(--bg-elevated)]"
                  : "border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/50"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar>{driver.initials}</Avatar>
                  <div>
                    <p className="flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                      {driver.name}
                      <ArrowUpRight
                        className="size-3.5 text-[var(--text-tertiary)]"
                        aria-hidden="true"
                      />
                    </p>
                    <p className="flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
                      <Phone className="size-3" aria-hidden="true" />
                      {driver.phone}
                    </p>
                  </div>
                </div>
                <Badge variant={driver.activeRouteId ? "blue" : "outline"}>
                  {driver.activeRouteId ? "On route" : "Available"}
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-[var(--border-subtle)] pt-3">
                <div className="text-center">
                  <p className="flex items-center justify-center gap-1 text-sm font-semibold text-[var(--text-primary)]">
                    <Star
                      className="size-3 text-[var(--accent-text)]"
                      aria-hidden="true"
                    />
                    {driver.rating}
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)]">Rating</p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {driver.deliveriesToday}
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)]">Today</p>
                </div>
                <div className="text-center">
                  <p className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                    {vehicle?.identifier ?? "-"}
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)]">Vehicle</p>
                </div>
              </div>

              {route && (
                <div className="border-t border-[var(--border-subtle)] pt-3">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                      <Navigation2 className="size-3" aria-hidden="true" />
                      {route.name.split("-")[1]?.trim() ?? route.name}
                    </span>
                    <span className="font-mono text-[var(--text-tertiary)]">
                      {route.progressPercent}%
                    </span>
                  </div>
                  <Progress
                    value={route.progressPercent}
                    variant="blue"
                    size="sm"
                  />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* ── Drawer ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {open && (
          <>
            {/* Scrim */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpenId(null)}
              className="fixed inset-0 z-40 bg-[var(--bg-deep)]/60 backdrop-blur-sm"
              aria-hidden="true"
            />

            {/* Panel */}
            <motion.aside
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label={`${open.name} detail`}
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 30,
                mass: 0.8,
              }}
              className="fixed right-0 top-0 z-50 flex h-dvh w-full max-w-md flex-col border-l border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xl"
            >
              {(() => {
                const vehicle = vehicles.find((v) => v.driverId === open.id);
                const route = open.activeRouteId
                  ? routes.find((r) => r.id === open.activeRouteId)
                  : null;
                return (
                  <>
                    <header className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] p-6">
                      <div className="flex items-center gap-4">
                        <Avatar size="lg">{open.initials}</Avatar>
                        <div>
                          <h2
                            className="font-bold text-[var(--text-primary)]"
                            style={{ fontSize: "var(--fs-xl)" }}
                          >
                            {open.name}
                          </h2>
                          <p className="flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
                            <Phone className="size-3" aria-hidden="true" />
                            {open.phone}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOpenId(null)}
                        aria-label="Close"
                        className="flex size-9 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                      >
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    </header>

                    <div className="flex-1 space-y-5 overflow-y-auto p-6">
                      <div className="grid grid-cols-3 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
                        <div className="text-center">
                          <p className="flex items-center justify-center gap-1 text-base font-semibold text-[var(--text-primary)]">
                            <Star
                              className="size-3.5 text-[var(--accent-text)]"
                              aria-hidden="true"
                            />
                            {open.rating}
                          </p>
                          <p className="text-xs text-[var(--text-tertiary)]">
                            Rating
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-base font-semibold text-[var(--text-primary)]">
                            {open.deliveriesToday}
                          </p>
                          <p className="text-xs text-[var(--text-tertiary)]">
                            Deliveries today
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="font-mono text-base font-semibold text-[var(--text-primary)]">
                            {vehicle?.identifier ?? "-"}
                          </p>
                          <p className="text-xs text-[var(--text-tertiary)]">
                            Vehicle
                          </p>
                        </div>
                      </div>

                      {route ? (
                        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)]">
                              <Navigation2
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              {route.name}
                            </span>
                            <span className="font-mono text-xs text-[var(--text-tertiary)]">
                              {route.progressPercent}%
                            </span>
                          </div>
                          <Progress value={route.progressPercent} variant="blue" />
                          <p className="mt-2 text-xs text-[var(--text-tertiary)]">
                            {
                              route.stops.filter((s) => s.status === "completed")
                                .length
                            }
                            /{route.stops.length} stops completed
                          </p>
                        </div>
                      ) : (
                        <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 p-4 text-center text-sm text-[var(--text-tertiary)]">
                          No active route. Driver available for assignment.
                        </div>
                      )}
                    </div>

                    <footer className="border-t border-[var(--border-subtle)] p-4">
                      <Link
                        href={`/app/drivers/${open.id}/`}
                        className="flex items-center justify-between rounded-lg bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--accent-foreground)] shadow-lg hover:opacity-90"
                      >
                        Open full profile
                        <ChevronRight className="size-4" aria-hidden="true" />
                      </Link>
                    </footer>
                  </>
                );
              })()}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
