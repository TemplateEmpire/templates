/* DEMO_CONTENT
 * Match tracker dashboard for Rift. Per Rift spec: tabbed list (Live
 * / Upcoming / Completed). Each row shows team vs team matchup,
 * current score, game/map, match duration or scheduled time, status
 * badge. Replay link badge on completed matches. Live matches show
 * pulsing indicator and score-input form. Dispute flag opens a modal.
 */
"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, AlertTriangle, Clock, Flag, PlayCircle, Swords, X } from "lucide-react";
import { MATCHES, type Match, type MatchStatus } from "@/lib/dashboard-data";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";

const TABS: { id: MatchStatus; label: string }[] = [
  { id: "live",      label: "Live" },
  { id: "upcoming",  label: "Upcoming" },
  { id: "completed", label: "Completed" },
];

const DISPUTE_REASONS = [
  "Score Error",
  "Rule Violation",
  "Technical Issue",
  "Other",
] as const;

type DisputeReason = (typeof DISPUTE_REASONS)[number];

interface DisputeModalProps {
  match: Match;
  onClose: () => void;
  onSubmit: (matchId: string) => void;
}

function DisputeModal({ match, onClose, onSubmit }: DisputeModalProps) {
  const [reason, setReason] = useState<DisputeReason>("Score Error");
  const overlayRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Accessible modal wiring (mirrors the navbar / sidebar pattern): trap
  // Tab within the dialog and restore focus to the trigger on close, mark
  // the rest of the page inert, and close on Escape. The overlay ref —
  // which wraps BOTH the click-to-close backdrop and the dialog — is what
  // useInertBackground receives, so the backdrop stays interactive.
  useFocusTrap(dialogRef, true);
  useInertBackground(overlayRef, true);
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(match.id);
    onClose();
  }

  return (
    <div ref={overlayRef} className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        role="presentation"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="relative"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dispute-modal-title"
      >
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-(--bg-surface) p-6 shadow-[0_24px_64px_rgba(0,0,0,0.6)]">
        <div className="mb-5 flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Flag className="h-4 w-4 text-(--severity-error)" aria-hidden="true" />
            <h2
              id="dispute-modal-title"
              className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-(--text-primary)"
            >
              Flag Dispute
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-(--text-tertiary) hover:text-(--text-primary)"
            aria-label="Close dispute dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4 rounded-xl border border-white/6 bg-(--bg-elevated) p-3 text-xs">
          <p className="font-mono font-semibold text-(--text-primary)">{match.id.toUpperCase()}</p>
          <p className="mt-0.5 text-(--text-tertiary)">
            {match.teamA.name} vs {match.teamB.name} · {match.tournament}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="dispute-reason"
              className="font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-(--text-tertiary)"
            >
              Reason
            </label>
            <select
              id="dispute-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value as DisputeReason)}
              className="w-full rounded-xl border border-white/10 bg-(--bg-deep) px-3 py-2.5 text-sm text-(--text-primary) focus:outline-none focus:ring-2 focus:ring-(--brand-accent)/40"
            >
              {DISPUTE_REASONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-white/10 bg-(--bg-elevated) px-4 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-(--text-secondary) transition-colors hover:border-white/20"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-(--severity-error)/15 px-4 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-(--severity-error) transition-colors hover:bg-(--severity-error)/25"
            >
              Submit Dispute
            </button>
          </div>
        </form>
      </div>
      </div>
    </div>
  );
}

interface ScoreFormProps {
  match: Match;
  onSubmit: (matchId: string, scoreA: number, scoreB: number, status: "live" | "completed") => void;
}

function ScoreInputForm({ match, onSubmit }: ScoreFormProps) {
  const [scoreA, setScoreA] = useState<string>(String(match.teamA.score));
  const [scoreB, setScoreB] = useState<string>(String(match.teamB.score));
  const [status, setStatus] = useState<"live" | "completed">("live");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(match.id, Number(scoreA), Number(scoreB), status);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 flex flex-wrap items-end gap-3 border-t border-white/6 pt-3"
      aria-label={`Score input for ${match.teamA.name} vs ${match.teamB.name}`}
    >
      <div className="flex items-center gap-2">
        <label className="font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-(--text-tertiary)">
          {match.teamA.tag}
          <input
            type="number"
            min={0}
            max={99}
            value={scoreA}
            onChange={(e) => setScoreA(e.target.value)}
            className="ml-2 w-14 rounded-lg border border-white/10 bg-(--bg-deep) px-2 py-1 font-mono text-sm font-bold text-(--text-primary) text-center focus:outline-none focus:ring-2 focus:ring-(--brand-accent)/40"
            aria-label={`${match.teamA.name} score`}
          />
        </label>
        <span className="font-display text-[10px] font-semibold text-(--text-tertiary)">vs</span>
        <label className="font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-(--text-tertiary)">
          {match.teamB.tag}
          <input
            type="number"
            min={0}
            max={99}
            value={scoreB}
            onChange={(e) => setScoreB(e.target.value)}
            className="ml-2 w-14 rounded-lg border border-white/10 bg-(--bg-deep) px-2 py-1 font-mono text-sm font-bold text-(--text-primary) text-center focus:outline-none focus:ring-2 focus:ring-(--brand-accent)/40"
            aria-label={`${match.teamB.name} score`}
          />
        </label>
      </div>

      <div className="flex items-center gap-2">
        <label
          htmlFor={`status-${match.id}`}
          className="font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-(--text-tertiary)"
        >
          Status
        </label>
        <select
          id={`status-${match.id}`}
          value={status}
          onChange={(e) => setStatus(e.target.value as "live" | "completed")}
          className="rounded-lg border border-white/10 bg-(--bg-deep) px-2 py-1 text-xs text-(--text-primary) focus:outline-none focus:ring-2 focus:ring-(--brand-accent)/40"
        >
          <option value="live">Live</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <button
        type="submit"
        className="inline-flex items-center gap-1.5 rounded-lg bg-(--brand-accent) px-3 py-1.5 font-display text-[10px] font-semibold uppercase tracking-[0.16em] text-(--bg-deep) transition-opacity hover:opacity-90"
      >
        Submit Score
      </button>
    </form>
  );
}

export default function MatchesPage() {
  const [tab, setTab] = useState<MatchStatus>("live");
  const [disputeMatch, setDisputeMatch] = useState<Match | null>(null);
  const [disputedIds, setDisputedIds] = useState<Set<string>>(new Set());
  const [scores, setScores] = useState<Record<string, { a: number; b: number; status: "live" | "completed" }>>({});

  const counts: Record<MatchStatus, number> = {
    live:      MATCHES.filter((m) => m.status === "live").length,
    upcoming:  MATCHES.filter((m) => m.status === "upcoming").length,
    completed: MATCHES.filter((m) => m.status === "completed").length,
  };
  const filtered = MATCHES.filter((m) => m.status === tab);

  function handleDisputeSubmit(matchId: string) {
    setDisputedIds((prev) => new Set([...prev, matchId]));
  }

  function handleScoreSubmit(matchId: string, scoreA: number, scoreB: number, status: "live" | "completed") {
    setScores((prev) => ({ ...prev, [matchId]: { a: scoreA, b: scoreB, status } }));
  }

  return (
    <>
      {disputeMatch && (
        <DisputeModal
          match={disputeMatch}
          onClose={() => setDisputeMatch(null)}
          onSubmit={handleDisputeSubmit}
        />
      )}

      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header>
          <p className="font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
            Matches
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-(--text-primary) md:text-3xl">
            Match tracker
          </h1>
          <p className="text-sm text-(--text-tertiary)">
            {`${counts.live} live now · ${counts.upcoming} upcoming · ${counts.completed} completed`}
          </p>
        </header>

        {/* Tabs */}
        <div className="flex items-center gap-1 border-b border-white/8">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`relative flex items-center gap-2 px-4 pb-3 font-display text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors ${
                  active ? "text-(--brand-accent)" : "text-(--text-tertiary) hover:text-(--text-primary)"
                }`}
                aria-pressed={active}
              >
                {t.id === "live" && (
                  <span
                    className="inline-block h-1.5 w-1.5 animate-pulse rounded-full"
                    style={{ background: active ? "var(--severity-success)" : "var(--text-tertiary)" }}
                    aria-hidden="true"
                  />
                )}
                {t.label}
                <span className="rounded bg-(--bg-deep) px-1.5 py-0.5 font-mono text-[10px]">
                  {counts[t.id]}
                </span>
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-px bg-(--brand-accent)" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {/* Match list */}
        <ul className="flex flex-col gap-3">
          {filtered.length === 0 && (
            <li className="rounded-2xl border border-white/8 bg-(--bg-surface) p-8 text-center text-sm text-(--text-tertiary)">
              No matches in this state.
            </li>
          )}
          {filtered.map((m, i) => (
            <MatchRow
              key={m.id}
              match={m}
              index={i}
              isDisputed={disputedIds.has(m.id)}
              overrideScore={scores[m.id]}
              overrideStatus={scores[m.id]?.status}
              onFlagDispute={() => setDisputeMatch(m)}
              onScoreSubmit={handleScoreSubmit}
            />
          ))}
        </ul>
      </div>
    </>
  );
}

function MatchRow({
  match: m,
  index,
  isDisputed,
  overrideScore,
  overrideStatus,
  onFlagDispute,
  onScoreSubmit,
}: {
  match: Match;
  index: number;
  isDisputed: boolean;
  overrideScore?: { a: number; b: number };
  overrideStatus?: "live" | "completed";
  onFlagDispute: () => void;
  onScoreSubmit: (matchId: string, scoreA: number, scoreB: number, status: "live" | "completed") => void;
}) {
  const a = m.teamA;
  const b = m.teamB;
  const scoreA = overrideScore?.a ?? a.score;
  const scoreB = overrideScore?.b ?? b.score;
  const effectiveStatus = overrideStatus ?? m.status;
  const aWins = effectiveStatus === "completed" && scoreA > scoreB;
  const bWins = effectiveStatus === "completed" && scoreB > scoreA;

  return (
    <li
      className="animate-fade-up flex flex-col rounded-2xl border border-white/8 bg-(--bg-surface) px-5 py-4 transition-colors hover:border-(--brand-accent)/40"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div className="flex flex-wrap items-center gap-4">
        {/* Status indicator */}
        <div className="flex w-24 shrink-0 items-center gap-2">
          {effectiveStatus === "live" && (
            <>
              <span
                className="inline-block h-1.5 w-1.5 animate-pulse rounded-full"
                style={{ background: "var(--severity-success)" }}
                aria-hidden="true"
              />
              <span className="font-display text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--severity-success)" }}>
                Live
              </span>
            </>
          )}
          {effectiveStatus === "upcoming" && (
            <>
              <Clock className="h-3 w-3 text-(--text-tertiary)" aria-hidden="true" />
              <span className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-(--text-tertiary)">
                Soon
              </span>
            </>
          )}
          {effectiveStatus === "completed" && (
            <>
              <Swords className="h-3 w-3 text-(--text-tertiary)" aria-hidden="true" />
              <span className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-(--text-tertiary)">
                Final
              </span>
            </>
          )}
        </div>

        {/* Team A */}
        <div className="flex min-w-0 flex-1 items-center justify-end gap-3">
          <div className="min-w-0 text-right">
            <p className={`truncate font-display text-sm font-semibold uppercase tracking-wider ${aWins ? "text-(--brand-accent)" : "text-(--text-primary)"}`}>
              {a.name}
            </p>
            <p className="text-[11px] text-(--text-tertiary)">{a.tag}</p>
          </div>
          <span
            className={`font-mono text-2xl font-bold tabular-nums ${aWins ? "text-(--brand-accent)" : effectiveStatus === "live" ? "text-(--text-primary)" : "text-(--text-secondary)"}`}
          >
            {effectiveStatus === "upcoming" ? "-" : scoreA}
          </span>
        </div>

        {/* VS */}
        <span className="font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--text-tertiary)">vs</span>

        {/* Team B */}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span
            className={`font-mono text-2xl font-bold tabular-nums ${bWins ? "text-(--brand-accent)" : effectiveStatus === "live" ? "text-(--text-primary)" : "text-(--text-secondary)"}`}
          >
            {effectiveStatus === "upcoming" ? "-" : scoreB}
          </span>
          <div className="min-w-0">
            <p className={`truncate font-display text-sm font-semibold uppercase tracking-wider ${bWins ? "text-(--brand-accent)" : "text-(--text-primary)"}`}>
              {b.name}
            </p>
            <p className="text-[11px] text-(--text-tertiary)">{b.tag}</p>
          </div>
        </div>

        {/* Time + meta + dispute + replay */}
        <div className="flex w-full shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/6 pt-3 text-xs text-(--text-tertiary) md:w-auto md:border-0 md:pt-0">
          <span className="font-mono">{m.time}</span>
          <span className="hidden md:inline">·</span>
          <span className="truncate">{m.tournament}</span>

          {isDisputed && (
            <span className="inline-flex items-center gap-1 rounded border border-(--severity-error)/30 bg-(--severity-error)/10 px-2 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-(--severity-error)">
              <AlertTriangle className="h-3 w-3" aria-hidden="true" /> Dispute pending
            </span>
          )}

          {!isDisputed && (effectiveStatus === "live" || effectiveStatus === "completed") && (
            <button
              type="button"
              onClick={onFlagDispute}
              className="inline-flex items-center gap-1 rounded border border-white/10 px-2 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-(--text-tertiary) transition-colors hover:border-(--severity-error)/40 hover:text-(--severity-error)"
              aria-label={`Flag dispute for ${a.name} vs ${b.name}`}
            >
              <Flag className="h-3 w-3" aria-hidden="true" /> Flag
            </button>
          )}

          {m.hasReplay && (
            <>
              <span className="hidden md:inline">·</span>
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded border border-(--brand-accent)/25 px-2 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.16em] text-(--brand-accent-text) hover:bg-(--brand-accent)/10"
              >
                <PlayCircle className="h-3 w-3" aria-hidden="true" /> Replay
              </button>
            </>
          )}
          {effectiveStatus === "live" && (
            <Activity className="h-3.5 w-3.5" style={{ color: "var(--severity-success)" }} aria-hidden="true" />
          )}
        </div>
      </div>

      {/* Score input form — live matches only */}
      {effectiveStatus === "live" && (
        <ScoreInputForm match={m} onSubmit={onScoreSubmit} />
      )}
    </li>
  );
}
