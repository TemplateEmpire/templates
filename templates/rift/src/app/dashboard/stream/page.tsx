/* DEMO_CONTENT
 * Stream hub dashboard for Rift. Per Rift spec: active stream embed
 * cards with live viewer count badge and pulsing indicator; upcoming
 * stream schedule list with game, organiser, and countdown; VOD
 * archive grid with thumbnail, title, game tag, and view count.
 */
"use client";

import { Radio, Clock, Play, PlayCircle, Eye, Calendar, Tv2 } from "lucide-react";

const LIVE_STREAMS = [
  { caster: "RiftBroadcast", title: "Spring Cup Open · Quarter Finals · APX vs NVA", game: "Crosshair Protocol", viewers: 12453, durationMin: 47 },
  { caster: "AetherCast",    title: "Aether Major · Upper Bracket R2 · ZNL vs ARC",   game: "Aether Ascendant",   viewers: 8721,  durationMin: 23 },
  { caster: "VectorOps",     title: "Vector Clash · Group A · PHX vs MTH",            game: "Vector Arena",       viewers: 4128,  durationMin: 31 },
];

const UPCOMING_STREAMS = [
  { caster: "ApexCommentary", title: "Spring Cup Open · Semi Finals", game: "Crosshair Protocol", inHours: 4 },
  { caster: "ZenithCircuit",  title: "Aether Major · Loser's Bracket", game: "Aether Ascendant",   inHours: 6 },
  { caster: "FractureLive",   title: "Fracture Circuit Q2 · Round 5",  game: "Fracture Royale",    inHours: 18 },
  { caster: "OpenInvitational",title: "Open Invitational · Quarter Finals", game: "Aether Ascendant", inHours: 30 },
];

const VOD_ARCHIVE = [
  { caster: "RiftBroadcast", title: "Apex Riders 3-2 Nova Esports · Round 1",   game: "Crosshair Protocol", views: 28412, durationMin: 89 },
  { caster: "RiftBroadcast", title: "Lynx Squadron 3-0 Mythos Crew · Round 1",  game: "Crosshair Protocol", views: 19287, durationMin: 67 },
  { caster: "AetherCast",    title: "Zenith League 3-2 Arcane Circuit · Final",  game: "Aether Ascendant",   views: 41098, durationMin: 124 },
  { caster: "VectorOps",     title: "Phoenix Strike 1-3 Vortex Gaming · Group A",game: "Vector Arena",       views: 8721,  durationMin: 56 },
  { caster: "VectorOps",     title: "Mythos Crew 2-1 Phoenix Strike · Group A", game: "Vector Arena",       views: 6432,  durationMin: 51 },
  { caster: "FractureLive",  title: "Fracture Circuit Q1 · Highlights",         game: "Fracture Royale",    views: 22154, durationMin: 38 },
];

export default function StreamPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <header>
        <p className="font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
          Stream
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-(--text-primary) md:text-3xl">
          Stream hub
        </h1>
        <p className="text-sm text-(--text-tertiary)">
          {`${LIVE_STREAMS.length} live now · ${UPCOMING_STREAMS.length} upcoming · ${VOD_ARCHIVE.length} archived VODs`}
        </p>
      </header>

      {/* Live streams */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 animate-pulse rounded-full"
            style={{ background: "var(--severity-success)" }}
            aria-hidden="true"
          />
          <h2 className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-(--text-primary)">
            Live now
          </h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {LIVE_STREAMS.map((s, i) => (
            <article
              key={s.title}
              className="animate-fade-up overflow-hidden rounded-2xl border border-(--brand-accent)/15 bg-(--bg-surface) transition-colors hover:border-(--brand-accent)/40"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              {/* Stream embed — first card uses YouTube live fixture; others show player chrome */}
              <div className="relative aspect-video overflow-hidden bg-black">
                {i === 0 ? (
                  <iframe
                    src="https://www.youtube.com/embed/live_stream?channel=UCDemo&autoplay=0&mute=1"
                    title={`Live stream: ${s.title}`}
                    className="absolute inset-0 h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  /* Player chrome placeholder for pending embeds */
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-black/90 via-(--bg-deep)/95 to-black/90"
                    role="img"
                    aria-label={`Live stream placeholder: ${s.title}`}
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-(--brand-accent)/30 bg-(--brand-accent)/10">
                      <Play className="h-6 w-6 translate-x-0.5 text-(--brand-accent)" aria-hidden="true" />
                    </div>
                    <div className="flex items-center gap-1.5 rounded-md bg-(--brand-accent)/10 px-3 py-1">
                      <Tv2 className="h-3 w-3 text-(--brand-accent)" aria-hidden="true" />
                      <span className="font-display text-[9px] font-semibold uppercase tracking-[0.2em] text-(--brand-accent)">
                        Stream pending
                      </span>
                    </div>
                  </div>
                )}
                <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-md bg-black/70 px-2 py-1 backdrop-blur-md">
                  <span
                    className="inline-block h-1.5 w-1.5 animate-pulse rounded-full"
                    style={{ background: "var(--severity-success)" }}
                    aria-hidden="true"
                  />
                  <span className="font-display text-[9px] font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--severity-success)" }}>
                    Live
                  </span>
                </div>
                <div className="absolute right-3 top-3 flex items-center gap-1 rounded-md bg-black/70 px-2 py-1 backdrop-blur-md">
                  <Eye className="h-3 w-3 text-white" aria-hidden="true" />
                  <span className="font-mono text-[10px] font-semibold text-white">
                    {s.viewers.toLocaleString("en-US")}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 rounded-md bg-black/70 px-2 py-1 backdrop-blur-md">
                  <span className="font-mono text-[10px] font-semibold text-white">{s.durationMin}m elapsed</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="mb-1 line-clamp-2 font-display text-sm font-semibold text-(--text-primary)">
                  {s.title}
                </h3>
                <p className="text-[11px] text-(--text-tertiary)">{s.caster} &middot; {s.game}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Upcoming + VOD archive — 2 col on lg */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Upcoming schedule */}
        <section className="rounded-2xl border border-white/8 bg-(--bg-surface) p-5">
          <div className="mb-3 flex items-center gap-2">
            <Calendar className="h-4 w-4 text-(--brand-accent)" aria-hidden="true" />
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-(--text-primary)">
              Upcoming
            </h2>
          </div>
          <ul className="flex flex-col gap-2">
            {UPCOMING_STREAMS.map((s, i) => (
              <li
                key={s.title}
                className="animate-fade-up rounded-lg border border-white/6 bg-(--bg-deep) p-3"
                style={{ animationDelay: `${0.2 + i * 0.04}s` }}
              >
                <div className="mb-1 flex items-center gap-1.5 text-[10px]">
                  <Clock className="h-3 w-3 text-(--text-tertiary)" aria-hidden="true" />
                  <span className="font-display font-semibold uppercase tracking-[0.18em] text-(--text-tertiary)">
                    in {s.inHours}h
                  </span>
                </div>
                <h3 className="font-display text-sm font-semibold text-(--text-primary)">{s.title}</h3>
                <p className="text-[11px] text-(--text-tertiary)">{s.caster} &middot; {s.game}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* VOD archive */}
        <section className="lg:col-span-2 rounded-2xl border border-white/8 bg-(--bg-surface) p-5">
          <div className="mb-3 flex items-center gap-2">
            <Radio className="h-4 w-4 text-(--brand-accent)" aria-hidden="true" />
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-(--text-primary)">
              VOD archive
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {VOD_ARCHIVE.map((v, i) => (
              <article
                key={v.title}
                className="animate-fade-up flex gap-3 rounded-lg border border-white/6 bg-(--bg-deep) p-2.5 transition-colors hover:border-(--brand-accent)/40"
                style={{ animationDelay: `${0.25 + i * 0.04}s` }}
              >
                <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-md bg-gradient-to-br from-(--brand-accent)/30 via-(--bg-elevated) to-(--bg-deep)">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <PlayCircle className="h-8 w-8 text-(--text-primary)/70" aria-hidden="true" />
                  </div>
                  <div className="absolute right-1.5 bottom-1.5 rounded bg-black/70 px-1 py-0.5 backdrop-blur-md">
                    <span className="font-mono text-[9px] font-semibold text-white">{v.durationMin}m</span>
                  </div>
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <h3 className="line-clamp-2 font-display text-xs font-semibold text-(--text-primary)">
                    {v.title}
                  </h3>
                  <p className="mt-0.5 text-[10px] text-(--text-tertiary)">{v.caster}</p>
                  <div className="mt-auto flex items-center gap-1 text-[10px] text-(--text-tertiary)">
                    <Eye className="h-3 w-3" aria-hidden="true" />
                    <span className="font-mono">{v.views.toLocaleString("en-US")}</span>
                    <span>·</span>
                    <span className="truncate">{v.game}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
