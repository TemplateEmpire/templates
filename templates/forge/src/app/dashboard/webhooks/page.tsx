"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, CheckCircle, XCircle, Clock, RotateCcw } from "lucide-react";
import { MotionDiv } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { motion, AnimatePresence } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/* DEMO_CONTENT */

interface WebhookEvent {
  id: string;
  event: string;
  status: "delivered" | "failed" | "pending";
  endpoint: string;
  timestamp: string;
  statusCode: number | null;
  duration: string;
  payload: string;
}

const EVENTS: WebhookEvent[] = [
  {
    id: "evt_01",
    event: "user.created",
    status: "delivered",
    endpoint: "https://api.example.com/webhooks",
    timestamp: "2025-03-28 14:32:01",
    statusCode: 200,
    duration: "142ms",
    payload:
      '{\n  "event": "user.created",\n  "data": {\n    "id": "usr_a1b2c3",\n    "email": "dev@example.com",\n    "plan": "pro"\n  }\n}',
  },
  {
    id: "evt_02",
    event: "invoice.paid",
    status: "delivered",
    endpoint: "https://billing.example.com/hook",
    timestamp: "2025-03-28 14:31:45",
    statusCode: 200,
    duration: "89ms",
    payload: '{\n  "event": "invoice.paid",\n  "data": {\n    "id": "inv_x9y8z7",\n    "amount": 4900,\n    "currency": "usd"\n  }\n}',
  },
  {
    id: "evt_03",
    event: "deployment.failed",
    status: "failed",
    endpoint: "https://hooks.example-service.com/services/...",
    timestamp: "2025-03-28 14:30:12",
    statusCode: 500,
    duration: "3012ms",
    payload: '{\n  "event": "deployment.failed",\n  "data": {\n    "id": "dpl_f4e5d6",\n    "error": "Build timeout exceeded"\n  }\n}',
  },
  {
    id: "evt_04",
    event: "api_key.rotated",
    status: "delivered",
    endpoint: "https://api.example.com/webhooks",
    timestamp: "2025-03-28 14:28:55",
    statusCode: 200,
    duration: "67ms",
    payload: '{\n  "event": "api_key.rotated",\n  "data": {\n    "key_id": "key_m3n4o5",\n    "rotated_by": "usr_a1b2c3"\n  }\n}',
  },
  {
    id: "evt_05",
    event: "user.deleted",
    status: "pending",
    endpoint: "https://api.example.com/webhooks",
    timestamp: "2025-03-28 14:27:30",
    statusCode: null,
    duration: "-",
    payload: '{\n  "event": "user.deleted",\n  "data": {\n    "id": "usr_z9y8x7"\n  }\n}',
  },
];

function StatusBadge({ status }: Readonly<{ status: WebhookEvent["status"] }>) {
  const config = {
    delivered: {
      icon: CheckCircle,
      color: "text-[var(--status-success)]",
      bg: "bg-[var(--status-success)]/10",
      label: "Delivered",
    },
    failed: {
      icon: XCircle,
      color: "text-[var(--status-error)]",
      bg: "bg-[var(--status-error)]/10",
      label: "Failed",
    },
    pending: {
      icon: Clock,
      color: "text-[var(--status-warning)]",
      bg: "bg-[var(--status-warning)]/10",
      label: "Pending",
    },
  } as const;
  const { icon: Icon, color, bg, label } = config[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium ${color} ${bg}`}>
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
}

function EventRow({ event, onRetry }: Readonly<{ event: WebhookEvent; onRetry: (eventId: string) => void }>) {
  const [expanded, setExpanded] = useState(false);
  const prefersReduced = useReducedMotion();

  return (
    <>
      <tr className="border-b border-[var(--border-primary)] transition-colors hover:bg-[var(--hover-bg)]">
        <td className="px-4 py-2.5">
          <button
            type="button"
            aria-label={expanded ? "Hide webhook details" : "Show webhook details"}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded text-[var(--text-tertiary)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
          >
            {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          </button>
        </td>
        <td className="px-4 py-2.5 font-mono text-xs text-[var(--text-secondary)]">{event.event}</td>
        <td className="px-4 py-2.5">
          <StatusBadge status={event.status} />
        </td>
        <td className="hidden max-w-[200px] truncate px-4 py-2.5 font-mono text-xs text-[var(--text-tertiary)] sm:table-cell">
          {event.endpoint}
        </td>
        <td className="hidden px-4 py-2.5 font-mono text-xs tabular-nums text-[var(--text-tertiary)] md:table-cell">
          {event.statusCode ?? "-"}
        </td>
        <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums text-[var(--text-tertiary)]">{event.duration}</td>
      </tr>
      <AnimatePresence initial={false}>
        {expanded && (
          <tr>
            <td colSpan={6} className="border-b border-[var(--border-primary)] px-4 py-0">
              <motion.div
                initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={prefersReduced ? { duration: 0 } : { duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="flex items-start justify-between py-3">
                  <pre className="flex-1 overflow-x-auto rounded bg-[var(--bg-deep)] p-3 font-mono text-xs text-[var(--text-secondary)]">
                    {event.payload}
                  </pre>
                  {event.status === "failed" && (
                    <button
                      type="button"
                      aria-label="Retry webhook delivery"
                      onClick={() => onRetry(event.id)}
                      className="ml-3 mt-1 inline-flex items-center gap-1 rounded-md border border-[var(--border-primary)] px-2 py-1 text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--hover-bg)] focus-visible:outline-2 focus-visible:outline-[var(--brand-accent)] focus-visible:outline-offset-[-2px]"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      Retry
                    </button>
                  )}
                </div>
                <p className="pb-3 font-mono text-[10px] text-[var(--text-tertiary)]">
                  {event.timestamp} - {event.endpoint}
                </p>
              </motion.div>
            </td>
          </tr>
        )}
      </AnimatePresence>
    </>
  );
}

function EventCard({ event, onRetry }: Readonly<{ event: WebhookEvent; onRetry: (eventId: string) => void }>) {
  const [expanded, setExpanded] = useState(false);
  const prefersReduced = useReducedMotion();
  return (
    <div className="border-b border-[var(--border-primary)] last:border-0">
      <button
        type="button"
        aria-expanded={expanded}
        aria-label={expanded ? "Hide webhook details" : "Show webhook details"}
        className="block min-h-11 w-full space-y-1.5 px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-accent)]"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs text-[var(--text-secondary)]">{event.event}</span>
          <StatusBadge status={event.status} />
        </div>
        <div className="flex items-center justify-between text-xs text-[var(--text-tertiary)]">
          <span className="min-w-0 flex-1 truncate pr-2 font-mono">{event.endpoint}</span>
          <span className="shrink-0 font-mono">{event.duration}</span>
        </div>
        <div className="flex items-center justify-between text-[10px] text-[var(--text-tertiary)]">
          <span className="font-mono">{event.timestamp}</span>
          {event.statusCode && <span className="font-mono">{event.statusCode}</span>}
        </div>
      </button>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={prefersReduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={prefersReduced ? { duration: 0 } : { duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-2 px-4 pb-3">
              <pre className="overflow-x-auto rounded bg-[var(--bg-deep)] p-3 font-mono text-xs text-[var(--text-secondary)]">
                {event.payload}
              </pre>
              {event.status === "failed" && (
                <button
                  type="button"
                  aria-label="Retry webhook delivery"
                  onClick={() => onRetry(event.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--border-primary)] px-2 py-1 text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--hover-bg)] focus-visible:outline-2 focus-visible:outline-[var(--brand-accent)] focus-visible:outline-offset-[-2px]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" /> Retry
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function WebhooksPage() {
  const [events, setEvents] = useState(EVENTS);
  const [statusMessage, setStatusMessage] = useState("");

  function retryDelivery(eventId: string): void {
    const event = events.find((item) => item.id === eventId);
    if (!event) return;
    setEvents((current) =>
      current.map((item) =>
        item.id === eventId
          ? {
              ...item,
              status: "pending",
              statusCode: null,
              duration: "Retrying",
            }
          : item,
      ),
    );
    setStatusMessage(`Retry queued for ${event.event}.`);
    window.setTimeout(() => {
      setEvents((current) =>
        current.map((item) =>
          item.id === eventId
            ? {
                ...item,
                status: "delivered",
                statusCode: 200,
                duration: "118ms",
              }
            : item,
        ),
      );
      setStatusMessage(`${event.event} delivered on retry.`);
    }, 900);
  }

  return (
    <MotionDiv variants={smoothStagger} initial="hidden" animate="visible" className="space-y-4">
      <MotionDiv variants={smoothFadeUp}>
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">Webhook Events</h1>
        <p className="mt-1 text-sm text-[var(--text-tertiary)]">Inspect deliveries, view payloads, and retry failed events.</p>
      </MotionDiv>

      {statusMessage && (
        <MotionDiv
          variants={smoothFadeUp}
          role="status"
          aria-live="polite"
          className="rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] px-4 py-2 text-sm text-[var(--text-secondary)]"
        >
          {statusMessage}
        </MotionDiv>
      )}

      <MotionDiv variants={smoothFadeUp} className="mt-6 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)]">
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-primary)]">
                <th className="w-10 px-4 py-2.5">
                  <span className="sr-only">Expand</span>
                </th>
                <th className="px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)]">Event</th>
                <th className="px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)]">Status</th>
                <th className="hidden px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)] sm:table-cell">Endpoint</th>
                <th className="hidden px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)] md:table-cell">Code</th>
                <th className="px-4 py-2.5 text-right text-xs font-medium text-[var(--text-tertiary)]">Duration</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <EventRow key={event.id} event={event} onRetry={retryDelivery} />
              ))}
            </tbody>
          </table>
        </div>
        <div className="divide-y divide-[var(--border-primary)] md:hidden">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onRetry={retryDelivery} />
          ))}
        </div>
      </MotionDiv>
    </MotionDiv>
  );
}
