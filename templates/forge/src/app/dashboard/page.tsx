import { Network, Cloud, Server, Database, Terminal, Activity } from "lucide-react";
import { MotionDiv } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { LiveActivityRail } from "@/components/ui/live-activity-rail";
import { LIVE_ACTIVITY_EVENTS } from "@/lib/live-activity-data";

/* DEMO_CONTENT */

/* ── 90-day uptime data (1 = up, 0.5 = degraded, 0 = down) ────────── */
const UPTIME_DAYS = Array.from({ length: 90 }, (_, i) => {
  if (i === 23 || i === 24) return 0.5; // degraded 2 days
  if (i === 67) return 0; // outage 1 day
  return 1; // operational
});
const UPTIME_PCT = "99.97";

const RECENT_EVENTS = [
  {
    id: "1",
    type: "api.request",
    status: "success",
    method: "POST",
    path: "/v1/events",
    time: "12:04:02",
  },
  {
    id: "2",
    type: "webhook.sent",
    status: "success",
    method: "POST",
    path: "https://api.example.com",
    time: "12:04:05",
  },
  {
    id: "3",
    type: "api.request",
    status: "error",
    method: "GET",
    path: "/v1/keys/invalid",
    time: "12:04:12",
  },
  {
    id: "4",
    type: "api.request",
    status: "success",
    method: "GET",
    path: "/v1/analytics",
    time: "12:04:18",
  },
  {
    id: "5",
    type: "webhook.sent",
    status: "success",
    method: "POST",
    path: "https://hooks.example-service.com",
    time: "12:04:24",
  },
  {
    id: "6",
    type: "api.request",
    status: "success",
    method: "PUT",
    path: "/v1/settings",
    time: "12:04:31",
  },
] as const;

export default function DashboardPage() {
  return (
    <MotionDiv variants={smoothStagger} initial="hidden" animate="visible">
      <MotionDiv variants={smoothFadeUp}>
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">Overview</h1>
        <p className="mt-1 text-sm text-[var(--text-tertiary)]">Monitor your platform activity in real time.</p>
      </MotionDiv>

      {/* ── IDE Split Container — single connected unit ────────────── */}
      <MotionDiv variants={smoothFadeUp} className="mt-6 overflow-hidden rounded-xl border border-[var(--border-primary)] shadow-sm">
        {/* Upper Pane: Topology */}
        <div className="bg-[var(--bg-surface)]">
          <div className="border-b border-[var(--border-primary)] bg-[var(--hover-bg)] px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Network className="h-4 w-4 text-[var(--text-tertiary)]" />
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">System Topology</h2>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--status-success)]">
              <span className="relative flex h-2 w-2 shadow-[0_0_8px_var(--status-success)]">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--status-success)] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--status-success)]"></span>
              </span>
              ROUTING_ACTIVE
            </div>
          </div>

          <div className="p-4 md:p-8 overflow-hidden">
            <div className="grid grid-cols-3 gap-2 md:gap-8 relative items-start md:items-center justify-items-center">
              <div className="absolute top-[30%] md:top-[40%] left-[16%] right-[16%] h-px bg-[var(--border-primary)] -translate-y-1/2 z-0" />

              <div className="relative z-10 flex flex-col items-center gap-2 md:gap-3">
                <div className="h-10 w-10 md:h-16 md:w-16 rounded-full border-2 border-[var(--border-primary)] bg-[var(--bg-deep)] flex items-center justify-center shadow-[0_0_15px_var(--shadow-drop)]">
                  <Cloud className="h-5 w-5 md:h-6 md:w-6 text-[var(--brand-accent)]" />
                </div>
                <div className="text-center bg-[var(--bg-surface)] px-1 md:px-2 py-1 rounded max-w-[90px] md:max-w-none break-words">
                  <div className="text-[9px] md:text-xs font-mono text-[var(--text-primary)] leading-tight">EDGE_ROUTER</div>
                  <div className="text-[8px] md:text-[10px] font-mono text-[var(--status-success)] mt-0.5 md:mt-1">12ms latency</div>
                </div>
              </div>

              <div className="relative z-10 flex flex-col items-center gap-2 md:gap-3">
                <div className="h-12 w-12 md:h-20 md:w-20 rounded-xl border-2 border-[var(--brand-accent)] bg-[var(--bg-deep)] flex items-center justify-center shadow-[0_0_20px_var(--brand-glow-strong)] outline outline-2 md:outline-4 outline-[var(--bg-surface)]">
                  <Server className="h-6 w-6 md:h-8 md:w-8 text-[var(--brand-accent)]" />
                  <div className="absolute inset-0 rounded-xl bg-[var(--brand-accent)] opacity-10 animate-[pulse_2s_ease-in-out_infinite]" />
                </div>
                <div className="text-center bg-[var(--bg-surface)] px-1 md:px-2 py-1 rounded mt-0.5 md:mt-0 max-w-[90px] md:max-w-none break-words">
                  <div className="text-[9px] md:text-xs font-mono text-[var(--text-primary)] font-bold leading-tight">CORE_API</div>
                  <div className="text-[8px] md:text-[10px] font-mono text-[var(--text-tertiary)] mt-0.5 md:mt-1">1.2M reqs/d</div>
                </div>
              </div>

              <div className="relative z-10 flex flex-col items-center gap-2 md:gap-3">
                <div className="h-10 w-10 md:h-16 md:w-16 rounded-full border-2 border-[var(--border-primary)] bg-[var(--bg-deep)] flex items-center justify-center shadow-[0_0_15px_var(--shadow-drop)]">
                  <Database className="h-5 w-5 md:h-6 md:w-6 text-[var(--text-secondary)]" />
                </div>
                <div className="text-center bg-[var(--bg-surface)] px-1 md:px-2 py-1 rounded max-w-[90px] md:max-w-none break-words">
                  <div className="text-[9px] md:text-xs font-mono text-[var(--text-primary)] leading-tight">MAIN_CLUSTER</div>
                  <div className="text-[8px] md:text-[10px] font-mono text-[var(--text-tertiary)] mt-0.5 md:mt-1">98% capacity</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="flex items-center justify-center border-y border-[var(--border-primary)] bg-[var(--hover-bg)] py-0.5">
          <div className="h-[3px] w-8 rounded-full bg-[var(--border-primary)]" />
        </div>

        {/* Middle Pane: Uptime Grid */}
        <div className="bg-[var(--bg-surface)]">
          <div className="border-b border-[var(--border-primary)] bg-[var(--hover-bg)] px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[var(--text-tertiary)]" />
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Uptime · Last 90 days</h2>
            </div>
            <span className="font-mono text-xs text-[var(--status-success)]">{UPTIME_PCT}%</span>
          </div>
          <div className="p-4">
            <div
              className="flex flex-wrap gap-[3px]"
              role="img"
              aria-label={`Uptime over the last 90 days. ${UPTIME_PCT}% operational. ${UPTIME_DAYS.filter((v) => v < 1).length} days with incidents.`}
            >
              {UPTIME_DAYS.map((val, i) => (
                <div
                  key={i}
                  aria-hidden="true"
                  title={`Day ${90 - i}: ${val === 1 ? "Operational" : val === 0.5 ? "Degraded" : "Outage"}`}
                  className={`h-3 w-3 rounded-[2px] transition-colors ${
                    val === 1
                      ? "bg-[var(--status-success)]/70 hover:bg-[var(--status-success)]"
                      : val === 0.5
                        ? "bg-[var(--status-warning)]/70 hover:bg-[var(--status-warning)]"
                        : "bg-[var(--status-error)]/70 hover:bg-[var(--status-error)]"
                  }`}
                />
              ))}
            </div>
            <div className="mt-3 flex items-center gap-4 text-[10px] text-[var(--text-tertiary)]">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-[2px] bg-[var(--status-success)]/70" /> Operational
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-[2px] bg-[var(--status-warning)]/70" /> Degraded
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-[2px] bg-[var(--status-error)]/70" /> Outage
              </span>
              <span className="ml-auto font-mono">90 days ago ← Today</span>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="flex items-center justify-center border-y border-[var(--border-primary)] bg-[var(--hover-bg)] py-0.5">
          <div className="h-[3px] w-8 rounded-full bg-[var(--border-primary)]" />
        </div>

        {/* Lower Pane: Terminal Log */}
        <div className="bg-[var(--bg-deep)]">
          <div className="border-b border-[var(--border-primary)] bg-[var(--bg-surface)] px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-[var(--text-tertiary)]" />
              <span className="text-xs font-mono text-[var(--text-secondary)]">tail -f /var/log/api.log</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-mono text-[var(--brand-accent)] border border-[var(--brand-accent)]/30 px-2 py-0.5 rounded bg-[var(--brand-accent)]/10">
                Live
              </span>
            </div>
          </div>

          <div className="p-4 min-h-[300px]">
            <div className="flex flex-col gap-1.5 font-mono text-[11px] leading-tight text-[var(--text-primary)] sm:text-[13px]">
              {RECENT_EVENTS.map((evt) => (
                <div
                  key={evt.id}
                  className="flex items-start gap-2 hover:bg-[var(--hover-bg)] px-2 py-1 rounded transition-colors -mx-2 sm:gap-4"
                >
                  <span className="text-[var(--text-tertiary)] shrink-0 hidden sm:inline">[{evt.time}]</span>

                  <span className={`shrink-0 ${evt.status === "success" ? "text-[var(--status-success)]" : "text-[var(--status-error)]"}`}>
                    {evt.status === "success" ? "200" : "500"}
                  </span>

                  <span className="shrink-0 font-semibold text-[var(--text-secondary)]">{evt.method}</span>

                  <span className="text-[var(--text-primary)] truncate flex-1 min-w-0">{evt.path}</span>

                  <span className="text-[var(--text-tertiary)] shrink-0 hidden lg:block">{evt.type}</span>
                </div>
              ))}
              <div className="flex items-center gap-2 mt-4 px-2">
                <span className="text-[var(--text-tertiary)]">Waiting for connection</span>
                <span className="h-3 w-2 bg-[var(--brand-accent)] animate-[pulse_1s_ease-in-out_infinite]" />
              </div>
            </div>
          </div>
        </div>
      </MotionDiv>

      <MotionDiv variants={smoothFadeUp} className="mt-6">
        <LiveActivityRail events={LIVE_ACTIVITY_EVENTS} />
      </MotionDiv>
    </MotionDiv>
  );
}
