/* DEMO_CONTENT
 * Tournament management dashboard for Rift Gaming/Esports kit. Per
 * Rift spec: bracket tree visualisation with single/double-elim
 * toggle; round progression with match scores; seed editor with
 * drag-and-drop reordering; live score input; bracket share-link
 * action. Demo data only.
 */
"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { GripVertical, Trophy, Share2, Users, Plus, Search, Filter, X } from "lucide-react";
import { TOURNAMENTS } from "@/lib/dashboard-data";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";

type Format = "single" | "double";

const INITIAL_SEEDS = [
  { id: "APX", name: "Apex Riders",   seed: 1 },
  { id: "LNX", name: "Lynx Squadron", seed: 2 },
  { id: "VTX", name: "Vortex Gaming", seed: 3 },
  { id: "NVA", name: "Nova Esports",  seed: 4 },
];

type Seed = (typeof INITIAL_SEEDS)[number];

interface SeedEditorProps {
  onClose: () => void;
}

function SeedEditor({ onClose }: SeedEditorProps) {
  const [seeds, setSeeds] = useState<Seed[]>(INITIAL_SEEDS);
  const dragIndex = useRef<number | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Accessible modal wiring (mirrors the navbar / sidebar pattern): trap
  // Tab within the dialog and restore focus to the trigger on close, mark
  // the rest of the page inert, and close on Escape. The overlay ref wraps
  // BOTH the click-to-close backdrop and the dialog, so the backdrop stays
  // interactive under useInertBackground.
  useFocusTrap(dialogRef, true);
  useInertBackground(overlayRef, true);
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function handleDragStart(index: number) {
    dragIndex.current = index;
  }

  function handleDragOver(e: React.DragEvent, index: number) {
    e.preventDefault();
    const from = dragIndex.current;
    if (from === null || from === index) return;
    setSeeds((prev) => {
      const next = [...prev];
      const moved = next.splice(from, 1)[0];
      if (!moved) return prev;
      next.splice(index, 0, moved);
      dragIndex.current = index;
      return next.map((s, i) => ({ ...s, seed: i + 1 }));
    });
  }

  function handleDrop() {
    dragIndex.current = null;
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
        role="dialog"
        aria-modal="true"
        aria-labelledby="seed-editor-title"
        className="relative w-full max-w-sm"
      >
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-(--bg-surface) p-6 shadow-[0_24px_64px_rgba(0,0,0,0.6)]">
        <div className="mb-5 flex items-center justify-between">
          <h2
            id="seed-editor-title"
            className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-(--text-primary)"
          >
            Edit Seeds
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-(--text-tertiary) hover:text-(--text-primary)"
            aria-label="Close seed editor"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-4 text-xs text-(--text-tertiary)">
          Drag teams to reorder seeding. Changes apply to the bracket visualisation.
        </p>

        <ol className="flex flex-col gap-2">
          {seeds.map((team, i) => (
            <li
              key={team.id}
              draggable
              onDragStart={() => handleDragStart(i)}
              onDragOver={(e) => handleDragOver(e, i)}
              onDrop={handleDrop}
              className="flex cursor-grab items-center gap-3 rounded-xl border border-white/8 bg-(--bg-elevated) px-3 py-2.5 transition-colors hover:border-(--brand-accent)/30 active:cursor-grabbing"
              aria-label={`Seed ${team.seed}: ${team.name}. Drag to reorder.`}
            >
              <GripVertical className="h-4 w-4 shrink-0 text-(--text-tertiary)" aria-hidden="true" />
              <span className="w-5 font-mono text-sm font-bold text-(--brand-accent)">{team.seed}</span>
              <span className="flex-1 font-display text-sm font-semibold text-(--text-primary)">{team.name}</span>
              <span className="font-mono text-[10px] font-semibold text-(--text-tertiary)">{team.id}</span>
            </li>
          ))}
        </ol>

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-white/10 bg-(--bg-elevated) px-4 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-(--text-secondary) transition-colors hover:border-white/20"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl bg-(--brand-accent) px-4 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-(--bg-deep) transition-opacity hover:opacity-90"
          >
            Save Seeds
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}

export default function TournamentsPage() {
  const [format, setFormat] = useState<Format>("single");
  const [showSeedEditor, setShowSeedEditor] = useState(false);
  const liveTournaments = TOURNAMENTS.filter((t) => t.status === "live");
  const upcoming = TOURNAMENTS.filter((t) => t.status === "upcoming");
  const completed = TOURNAMENTS.filter((t) => t.status === "completed");

  return (
    <>
      {showSeedEditor && <SeedEditor onClose={() => setShowSeedEditor(false)} />}

      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        {/* Header */}
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
              Tournaments
            </p>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-(--text-primary) md:text-3xl">
              Brackets &amp; events
            </h1>
            <p className="text-sm text-(--text-tertiary)">
              Run brackets, edit seeds, input live scores. {`${liveTournaments.length} live`} · {`${upcoming.length} upcoming`} · {`${completed.length} completed`}.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-xl border border-(--brand-accent)/20 bg-(--bg-surface) px-4 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-(--text-primary) transition-colors hover:border-(--brand-accent)/40"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" /> Share bracket
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-xl bg-(--brand-accent) px-4 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-(--bg-deep) transition-opacity hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> New tournament
            </button>
          </div>
        </header>

        {/* Featured bracket — Spring Cup Open with single/double elim toggle */}
        <section
          className="animate-fade-up relative overflow-hidden rounded-2xl border border-(--brand-accent)/25 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) p-6 shadow-[0_0_50px_var(--brand-glow)]"
          style={{ animationDelay: "0.1s" }}
          aria-label="Active tournament bracket"
        >
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, transparent 0px, transparent 3px, color-mix(in oklch, var(--brand-accent) 3%, transparent) 3px, color-mix(in oklch, var(--brand-accent) 3%, transparent) 4px)",
            }}
            aria-hidden="true"
          />

          <div className="relative z-10">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-(--brand-accent)" aria-hidden="true" />
                  <span className="font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-(--text-primary)">
                    Spring Cup Open · Quarter Finals
                  </span>
                  <span className="ml-2 flex items-center gap-1.5">
                    <span
                      className="inline-block h-1.5 w-1.5 animate-pulse rounded-full"
                      style={{ background: "var(--severity-success)" }}
                    />
                    <span className="font-display text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--severity-success)" }}>
                      Live
                    </span>
                  </span>
                </div>
                <p className="text-xs text-(--text-tertiary)">
                  Crosshair Protocol &middot; 4 teams &middot; $48,000 prize pool
                </p>
              </div>

              {/* Single / Double elim toggle */}
              <div className="inline-flex items-center rounded-lg border border-white/8 bg-(--bg-deep) p-0.5">
                {(["single", "double"] as Format[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFormat(f)}
                    className={`px-3 py-1.5 font-display text-[10px] font-semibold uppercase tracking-[0.18em] rounded-md transition-colors ${
                      format === f
                        ? "bg-(--brand-accent) text-(--bg-deep)"
                        : "text-(--text-tertiary) hover:text-(--text-primary)"
                    }`}
                  >
                    {f === "single" ? "Single Elim" : "Double Elim"}
                  </button>
                ))}
              </div>
            </div>

            <BracketSVG format={format} />

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-xs text-(--text-tertiary)">
                <span className="flex items-center gap-1.5">
                  <Users className="h-3 w-3" aria-hidden="true" /> 4 of 4 teams
                </span>
                <span>·</span>
                <span>Best of 5</span>
                <span>·</span>
                <span>Started 2h ago</span>
              </div>
              <button
                type="button"
                onClick={() => setShowSeedEditor(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-(--brand-accent)/30 px-3 py-1.5 font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-(--brand-accent-text) hover:bg-(--brand-accent)/10"
              >
                Edit seeds
              </button>
            </div>
          </div>
        </section>

        {/* Search + filter row + tournament list */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" aria-hidden="true" />
              <input
                type="search"
                aria-label="Search tournaments"
                placeholder="Search tournaments..."
                className="w-full rounded-xl border border-white/10 bg-(--bg-surface) py-2.5 pl-10 pr-4 text-sm text-(--text-primary) placeholder:text-(--text-tertiary)"
              />
            </div>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-(--bg-surface) px-4 py-2.5 text-sm text-(--text-secondary) hover:border-white/20"
            >
              <Filter className="h-4 w-4" aria-hidden="true" /> Filter
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {TOURNAMENTS.map((t, i) => (
              <Link
                key={t.id}
                href="/dashboard/tournaments/"
                className="group animate-fade-up flex flex-col rounded-2xl border border-white/8 bg-(--bg-surface) p-5 transition-colors hover:border-(--brand-accent)/40"
                style={{ animationDelay: `${0.2 + i * 0.05}s` }}
              >
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex items-center gap-1.5">
                    {t.status === "live" && (
                      <>
                        <span
                          className="inline-block h-1.5 w-1.5 animate-pulse rounded-full"
                          style={{ background: "var(--severity-success)" }}
                        />
                        <span className="font-display text-[9px] font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--severity-success)" }}>
                          Live
                        </span>
                      </>
                    )}
                    {t.status === "upcoming" && (
                      <span className="font-display text-[9px] font-semibold uppercase tracking-[0.2em] text-(--brand-accent-text)">
                        Upcoming
                      </span>
                    )}
                    {t.status === "completed" && (
                      <span className="font-display text-[9px] font-semibold uppercase tracking-[0.2em] text-(--text-tertiary)">
                        Completed
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-xs font-bold text-(--brand-accent)">{t.prizePool}</span>
                </div>
                <h3 className="mb-1 font-display text-base font-semibold text-(--text-primary)">{t.name}</h3>
                <p className="mb-3 text-xs text-(--text-tertiary)">
                  {t.game} &middot; {t.format} &middot; {t.teamCount} teams
                </p>
                <p className="mt-auto text-xs text-(--text-secondary)">{t.detail}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

/* Bracket SVG — 4-team single-elim base, swap connectors for double-elim
 * (loser's bracket dotted) toggle is purely visual cue (no data shift). */
function BracketSVG({ format }: { format: Format }) {
  return (
    <svg
      viewBox="0 -20 700 280"
      className="block h-auto w-full"
      role="img"
      aria-label={`Bracket: ${format === "single" ? "single elimination" : "double elimination"}`}
    >
      <defs>
        <filter id="t-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" />
          <feFlood floodColor="var(--brand-accent)" floodOpacity="0.5" />
          <feComposite in2="SourceGraphic" operator="in" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Round labels */}
      <g fill="var(--text-tertiary)" fontSize="10" fontFamily="var(--font-display)" fontWeight="600" letterSpacing="2">
        <text x="20" y="-6">QUARTER FINALS</text>
        <text x="320" y="-6">FINAL</text>
        <text x="610" y="-6" textAnchor="middle">CHAMPION</text>
      </g>

      {/* Connectors */}
      <g fill="none" stroke="var(--brand-accent)" strokeWidth="2" strokeLinecap="round" opacity="0.85" filter="url(#t-glow)">
        <polyline points="240,50 280,50 280,130 320,130" />
        <polyline points="240,210 280,210 280,130" />
        <polyline points="560,130 610,130" />
      </g>

      {/* Loser's bracket connectors — visible only in double-elim */}
      {format === "double" && (
        <g fill="none" stroke="var(--text-tertiary)" strokeWidth="1.4" strokeDasharray="4,4" strokeLinecap="round" opacity="0.5">
          <polyline points="240,90 270,90 270,250 320,250" />
          <polyline points="240,170 270,170 270,250" />
        </g>
      )}

      {/* Match cards */}
      <BracketCard x={20} y={10}  apx="APX" apxName="Apex Riders"   apxScore={3} apxWin={true}
                                  nva="NVA" nvaName="Nova Esports"  nvaScore={2} nvaWin={false} />
      <BracketCard x={20} y={170} apx="VTX" apxName="Vortex Gaming" apxScore={0} apxWin={false}
                                  nva="LNX" nvaName="Lynx Squadron" nvaScore={3} nvaWin={true} />
      <BracketCard x={320} y={90} apx="APX" apxName="Apex Riders"   apxScore={1} apxWin={true}
                                  nva="LNX" nvaName="Lynx Squadron" nvaScore={0} nvaWin={false} highlight />

      {/* Champion glyph */}
      <g transform="translate(580, 95)">
        <rect x="0" y="0" width="60" height="70" rx="10" fill="color-mix(in oklch, var(--brand-accent) 18%, var(--bg-surface))" stroke="var(--brand-accent)" strokeWidth="1.6" />
        <path d="M 14 26 L 21 16 L 28 26 L 35 14 L 42 26 L 49 16 L 56 26 L 56 38 L 14 38 Z" fill="var(--brand-accent)" opacity="0.95" />
        <text x="30" y="56" textAnchor="middle" fontSize="13" fontFamily="var(--font-display)" fontWeight="700" fill="var(--brand-accent)" letterSpacing="1.5">
          TBD
        </text>
      </g>
    </svg>
  );
}

function BracketCard({
  x, y, apx, apxName, apxScore, apxWin, nva, nvaName, nvaScore, nvaWin, highlight = false,
}: {
  x: number; y: number;
  apx: string; apxName: string; apxScore: number; apxWin: boolean;
  nva: string; nvaName: string; nvaScore: number; nvaWin: boolean;
  highlight?: boolean;
}) {
  const stroke = highlight ? "var(--brand-accent)" : "var(--border-primary)";
  const fill = highlight
    ? "color-mix(in oklch, var(--brand-accent) 8%, var(--bg-surface))"
    : "var(--bg-surface)";
  return (
    <g transform={`translate(${x},${y})`}>
      <rect width="220" height="80" rx="8" fill={fill} stroke={stroke} strokeWidth={highlight ? 1.4 : 1} />
      <g transform="translate(0, 0)">
        <text x="14" y="25" fontSize="14" fontFamily="var(--font-display)" fontWeight="700" fill={apxWin ? "var(--brand-accent)" : "var(--text-tertiary)"} letterSpacing="1.5">{apx}</text>
        <text x="50" y="25" fontSize="13" fontFamily="var(--font-display)" fontWeight={apxWin ? "600" : "400"} fill={apxWin ? "var(--text-primary)" : "var(--text-secondary)"}>{apxName}</text>
        <text x="206" y="26" fontSize="18" fontFamily="var(--font-mono)" fontWeight="700" textAnchor="end" fill={apxWin ? "var(--brand-accent)" : "var(--text-tertiary)"}>{apxScore}</text>
        <line x1="0" y1="40" x2="220" y2="40" stroke="var(--border-subtle)" />
      </g>
      <g transform="translate(0, 40)">
        <text x="14" y="25" fontSize="14" fontFamily="var(--font-display)" fontWeight="700" fill={nvaWin ? "var(--brand-accent)" : "var(--text-tertiary)"} letterSpacing="1.5">{nva}</text>
        <text x="50" y="25" fontSize="13" fontFamily="var(--font-display)" fontWeight={nvaWin ? "600" : "400"} fill={nvaWin ? "var(--text-primary)" : "var(--text-secondary)"}>{nvaName}</text>
        <text x="206" y="26" fontSize="18" fontFamily="var(--font-mono)" fontWeight="700" textAnchor="end" fill={nvaWin ? "var(--brand-accent)" : "var(--text-tertiary)"}>{nvaScore}</text>
      </g>
    </g>
  );
}
