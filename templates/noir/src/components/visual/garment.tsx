import { useId, type ReactNode } from "react";

export type GarmentKind = "coat" | "dress" | "suit" | "bag";

/* Line work shared by every drawing: a light edge that reads on dark cloth. */
const SEAM = { fill: "none", stroke: "var(--product-edge)", strokeWidth: 1.2, strokeOpacity: 0.5 } as const;
const HOOK = { fill: "none", stroke: "var(--stage-ink)", strokeWidth: 2, strokeOpacity: 0.45, strokeLinecap: "round" } as const;

const hanger = <path d="M120 34v-8c0-5 8-5 8-12a8 8 0 0 0-16 0M66 56l54-22 54 22" {...HOOK} />;

const DRAWINGS: Record<GarmentKind, (cloth: string) => ReactNode> = {
  coat: (cloth) => (
    <>
      {hanger}
      <path d="M88 46c-16 6-30 12-37 24-8 14-17 78-22 124-1 6 25 10 27 4l14-70-8 172c0 4 112 4 112 0l-8-172 14 70c2 6 28 2 27-4-5-46-14-110-22-124-7-12-21-18-37-24l-32 12z" fill={cloth} />
      <path d="M88 46l-10 20 16 12-12 12 38 62 38-62-12-12 16-12-10-20-32 12z" fill="var(--product-top)" />
      <path d="M88 46l-10 20 16 12-12 12 38 62 38-62-12-12 16-12-10-20M120 152v150M70 128l-3 60M170 128l3 60M78 206h28M134 206h28" {...SEAM} />
      <g fill="var(--product-edge)" fillOpacity="0.75">
        <circle cx="110" cy="170" r="2.6" />
        <circle cx="130" cy="170" r="2.6" />
        <circle cx="110" cy="196" r="2.6" />
        <circle cx="130" cy="196" r="2.6" />
      </g>
    </>
  ),
  dress: (cloth) => (
    <>
      {hanger}
      <path d="M94 46l-6 34M146 46l6 34" stroke="var(--product-bottom)" strokeWidth="3" strokeLinecap="round" />
      <path d="M88 78c10 12 22 16 32 8 10 8 22 4 32-8 4 20 4 38-4 56 10 40 26 100 32 164-30 8-90 8-120 0 6-64 22-124 32-164-8-18-8-36-4-56z" fill={cloth} />
      <path d="M92 134c18 8 38 8 56 0M104 140c-4 50-12 106-20 160M120 142c0 54 2 108 4 162M134 140c8 48 18 104 28 158M88 78c8 24 20 30 32 30s24-6 32-30" {...SEAM} />
    </>
  ),
  suit: (cloth) => (
    <>
      {hanger}
      <path d="M86 186l-8 118c12 4 26 4 36 0l6-84 6 84c10 4 24 4 36 0l-8-118z" fill="var(--product-bottom)" />
      <path d="M98 194l-2 110M142 194l2 110" {...SEAM} />
      <path d="M90 46c-14 5-26 10-32 20-7 12-15 60-19 104 0 5 22 8 24 3l11-56-5 78c0 7 102 7 102 0l-5-78 11 56c2 5 24 2 24-3-4-44-12-92-19-104-6-10-18-15-32-20l-30 12z" fill={cloth} />
      <path d="M90 46l-8 18 14 8-8 10 32 48 32-48-8-10 14-8-8-18-30 12z" fill="var(--product-top)" />
      <path d="M90 46l-8 18 14 8-8 10 32 48 32-48-8-10 14-8-8-18M120 130v68M84 158h22M134 158h22M138 106l12-2" {...SEAM} />
      <g fill="var(--product-edge)" fillOpacity="0.85">
        <circle cx="120" cy="142" r="2.8" />
        <circle cx="120" cy="164" r="2.8" />
      </g>
    </>
  ),
  bag: (cloth) => (
    <>
      <path d="M82 150c0-84 76-84 76 0" fill="none" stroke="var(--product-bottom)" strokeWidth="9" strokeLinecap="round" />
      <path d="M82 150c0-84 76-84 76 0" fill="none" stroke="var(--product-edge)" strokeOpacity="0.35" strokeWidth="1.2" />
      <path d="M52 146c0-6 5-10 10-10h116c5 0 10 4 10 10l10 96c1 14-8 22-20 22H62c-12 0-21-8-20-22z" fill={cloth} />
      <path d="M52 146c0-6 5-10 10-10h116c5 0 10 4 10 10l3 28c-18 34-124 34-142 0z" fill="var(--product-top)" />
      <path d="M49 174c18 34 124 34 142 0M50 240c30 8 110 8 140 0M62 146h116" {...SEAM} strokeDasharray="4 3" />
      <rect x="108" y="186" width="24" height="20" rx="4" fill="var(--product-edge)" fillOpacity="0.9" />
      <rect x="116" y="192" width="8" height="8" rx="2" fill="var(--product-bottom)" />
      <g fill="var(--product-edge)" fillOpacity="0.9">
        <circle cx="82" cy="148" r="5" />
        <circle cx="158" cy="148" r="5" />
      </g>
    </>
  ),
};

/** Drawn garment, coloured by the tone of the stage around it. */
export function Garment({ kind }: { kind: GarmentKind }) {
  const id = useId();
  return (
    <svg viewBox="0 0 240 320" className="atelier-stage__garment" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="var(--product-top)" />
          <stop offset="1" stopColor="var(--product-bottom)" />
        </linearGradient>
      </defs>
      {DRAWINGS[kind](`url(#${id})`)}
    </svg>
  );
}
