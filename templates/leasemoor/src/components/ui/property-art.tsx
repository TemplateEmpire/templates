import { cn } from "@/lib/utils";

/**
 * Line-and-shape building illustrations that stand in for listing photos.
 * Colours come from the `--art-*` tokens in globals.css, so they follow the
 * theme. Swap the component for `next/image` once you have real photography.
 */

const ROOMS = ["living", "kitchen", "bedroom", "garden"] as const;

type Building = "tower" | "loft" | "townhouse" | "house" | "villa" | "terrace";
type Room = (typeof ROOMS)[number];
export type PropertyArtVariant = Building | Room;

const isRoom = (variant: PropertyArtVariant): variant is Room =>
  (ROOMS as readonly string[]).includes(variant);

interface WindowGridProps {
  x: number;
  y: number;
  cols: number;
  rows: number;
  w: number;
  h: number;
  gapX: number;
  gapY: number;
  /** Every nth window is lit. */
  lit?: number;
}

function WindowGrid({ x, y, cols, rows, w, h, gapX, gapY, lit = 3 }: WindowGridProps) {
  return (
    <>
      {Array.from({ length: cols * rows }, (_, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        return (
          <rect
            key={i}
            x={x + col * (w + gapX)}
            y={y + row * (h + gapY)}
            width={w}
            height={h}
            rx={1}
            fill={(i * 7 + row) % lit === 0 ? "var(--art-lit)" : "var(--art-glass)"}
          />
        );
      })}
    </>
  );
}

function Tree({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <>
      <rect x={x - 1.5} y={y} width={3} height={180 - y - 18} fill="var(--art-wall-dark)" />
      <circle cx={x} cy={y} r={r} fill="var(--art-green)" />
    </>
  );
}

const SCENES: Record<PropertyArtVariant, React.ReactNode> = {
  tower: (
    <>
      <rect x={40} y={86} width={58} height={76} fill="var(--art-far)" />
      <rect x={226} y={70} width={54} height={92} fill="var(--art-far)" />
      <rect x={112} y={34} width={96} height={128} fill="var(--art-wall)" />
      <rect x={176} y={34} width={32} height={128} fill="var(--art-wall-dark)" />
      <rect x={124} y={20} width={60} height={14} fill="var(--art-roof)" />
      <WindowGrid x={121} y={44} cols={3} rows={7} w={13} h={10} gapX={4} gapY={6} />
      <WindowGrid x={182} y={44} cols={1} rows={7} w={20} h={10} gapX={0} gapY={6} lit={4} />
      <Tree x={92} y={140} r={13} />
      <Tree x={232} y={144} r={10} />
    </>
  ),
  loft: (
    <>
      <rect x={36} y={96} width={62} height={66} fill="var(--art-far)" />
      <path d="M78 162 V78 L112 56 V78 L146 56 V78 L180 56 V78 L214 56 V78 L246 60 V162 Z" fill="var(--art-wall)" />
      <path d="M78 78 L112 56 V78 Z M112 78 L146 56 V78 Z M146 78 L180 56 V78 Z M180 78 L214 56 V78 Z M214 78 L246 60 V78 Z" fill="var(--art-roof)" />
      <WindowGrid x={90} y={90} cols={4} rows={1} w={30} h={32} gapX={8} gapY={0} lit={2} />
      <WindowGrid x={90} y={132} cols={4} rows={1} w={30} h={18} gapX={8} gapY={0} />
      <rect x={196} y={128} width={18} height={34} fill="var(--art-door)" />
      <Tree x={266} y={136} r={14} />
    </>
  ),
  townhouse: (
    <>
      <rect x={58} y={64} width={64} height={98} fill="var(--art-wall-dark)" />
      <rect x={122} y={54} width={76} height={108} fill="var(--art-wall)" />
      <rect x={198} y={64} width={64} height={98} fill="var(--art-wall-dark)" />
      <path d="M52 64 L90 42 L128 64 Z M192 64 L230 42 L268 64 Z" fill="var(--art-roof)" />
      <path d="M116 54 L160 26 L204 54 Z" fill="var(--art-roof)" />
      <WindowGrid x={72} y={76} cols={2} rows={3} w={13} h={16} gapX={10} gapY={10} />
      <WindowGrid x={134} y={66} cols={3} rows={2} w={12} h={18} gapX={8} gapY={10} lit={2} />
      <WindowGrid x={212} y={76} cols={2} rows={3} w={13} h={16} gapX={10} gapY={10} lit={4} />
      <rect x={150} y={126} width={20} height={36} rx={1} fill="var(--art-door)" />
      <path d="M144 162 h32 v-4 h-32 Z" fill="var(--art-far)" />
    </>
  ),
  house: (
    <>
      <path d="M-600 140 L0 132 Q80 104 170 128 T320 118 L920 134 V162 H-600 Z" fill="var(--art-far)" />
      <rect x={96} y={86} width={132} height={76} fill="var(--art-wall)" />
      <path d="M84 88 L162 40 L240 88 Z" fill="var(--art-roof)" />
      <rect x={200} y={46} width={12} height={26} fill="var(--art-wall-dark)" />
      <WindowGrid x={108} y={98} cols={2} rows={1} w={24} h={22} gapX={6} gapY={0} lit={2} />
      <WindowGrid x={192} y={98} cols={1} rows={1} w={24} h={22} gapX={0} gapY={0} lit={1} />
      <circle cx={162} cy={70} r={7} fill="var(--art-lit)" />
      <rect x={168} y={122} width={20} height={40} rx={1} fill="var(--art-door)" />
      <Tree x={66} y={128} r={18} />
      <Tree x={260} y={136} r={13} />
    </>
  ),
  villa: (
    <>
      <path d="M-600 140 L0 124 Q90 88 190 118 T320 104 L920 130 V162 H-600 Z" fill="var(--art-far)" />
      <rect x={60} y={104} width={196} height={58} fill="var(--art-wall)" />
      <rect x={48} y={96} width={220} height={8} fill="var(--art-roof)" />
      <rect x={130} y={58} width={112} height={38} fill="var(--art-wall-dark)" />
      <rect x={120} y={50} width={134} height={8} fill="var(--art-roof)" />
      <WindowGrid x={140} y={66} cols={3} rows={1} w={26} h={24} gapX={7} gapY={0} lit={2} />
      <WindowGrid x={72} y={114} cols={3} rows={1} w={32} h={38} gapX={4} gapY={0} lit={3} />
      <rect x={192} y={118} width={18} height={44} fill="var(--art-door)" />
      <rect x={222} y={152} width={78} height={8} rx={4} fill="var(--art-glass)" />
      <Tree x={34} y={126} r={14} />
    </>
  ),
  terrace: (
    <>
      <rect x={28} y={66} width={66} height={96} fill="var(--art-wall)" />
      <rect x={94} y={66} width={66} height={96} fill="var(--art-wall-dark)" />
      <rect x={160} y={66} width={66} height={96} fill="var(--art-wall)" />
      <rect x={226} y={66} width={66} height={96} fill="var(--art-wall-dark)" />
      <path d="M28 66 L42 46 H278 L292 66 Z" fill="var(--art-roof)" />
      <path d="M86 50 h16 v-16 h-16 Z M152 50 h16 v-16 h-16 Z M218 50 h16 v-16 h-16 Z" fill="var(--art-wall-dark)" />
      <WindowGrid x={40} y={78} cols={8} rows={1} w={15} h={22} gapX={18} gapY={0} lit={3} />
      <WindowGrid x={40} y={118} cols={4} rows={1} w={20} h={26} gapX={46} gapY={0} lit={2} />
      <path d="M70 120 h14 v42 h-14 Z M136 120 h14 v42 h-14 Z M202 120 h14 v42 h-14 Z M268 120 h14 v42 h-14 Z" fill="var(--art-door)" />
    </>
  ),
  living: (
    <>
      <rect x={128} y={22} width={150} height={84} fill="var(--art-sky)" />
      <circle cx={244} cy={46} r={10} fill="var(--art-sun)" />
      <path d="M128 106 V92 Q170 72 210 88 T278 80 V106 Z" fill="var(--art-green)" />
      <path d="M176 22 h3 v84 h-3 Z M227 22 h3 v84 h-3 Z" fill="var(--art-wall)" />
      <rect x={-600} y={132} width={1520} height={48} fill="var(--art-wall-dark)" />
      <rect x={40} y={104} width={128} height={26} rx={6} fill="var(--art-door)" />
      <rect x={32} y={118} width={144} height={30} rx={6} fill="var(--art-door)" />
      <path d="M44 148 h4 v10 h-4 Z M160 148 h4 v10 h-4 Z" fill="var(--art-roof)" />
      <rect x={204} y={138} width={62} height={5} rx={2} fill="var(--art-roof)" />
      <path d="M212 143 h3 v18 h-3 Z M255 143 h3 v18 h-3 Z" fill="var(--art-roof)" />
      <path d="M26 60 h2 v92 h-2 Z" fill="var(--art-roof)" />
      <path d="M14 60 L20 40 H34 L40 60 Z" fill="var(--art-lit)" />
    </>
  ),
  kitchen: (
    <>
      <rect x={-600} y={136} width={1520} height={44} fill="var(--art-wall-dark)" />
      <path d="M24 22 h74 v34 h-74 Z M222 22 h74 v34 h-74 Z" fill="var(--art-wall)" />
      <path d="M140 22 h40 l10 34 h-60 Z" fill="var(--art-roof)" />
      <rect x={24} y={92} width={272} height={6} fill="var(--art-lit)" />
      <path d="M24 98 h64 v46 h-64 Z M92 98 h40 v46 h-40 Z M188 98 h40 v46 h-40 Z M232 98 h64 v46 h-64 Z" fill="var(--art-wall)" />
      <rect x={136} y={98} width={48} height={46} fill="var(--art-roof)" />
      <rect x={142} y={110} width={36} height={22} rx={2} fill="var(--art-glass)" />
      <rect x={244} y={76} width={10} height={16} rx={2} fill="var(--art-door)" />
      <circle cx={268} cy={84} r={8} fill="var(--art-green)" />
    </>
  ),
  bedroom: (
    <>
      <rect x={-600} y={134} width={1520} height={46} fill="var(--art-wall-dark)" />
      <rect x={96} y={66} width={128} height={46} rx={6} fill="var(--art-roof)" />
      <rect x={88} y={102} width={144} height={44} rx={6} fill="var(--art-wall)" />
      <path d="M108 92 h44 v16 h-44 Z M168 92 h44 v16 h-44 Z" fill="var(--art-lit)" />
      <rect x={88} y={122} width={144} height={26} rx={5} fill="var(--art-door)" />
      <path d="M50 116 h30 v30 h-30 Z M240 116 h30 v30 h-30 Z" fill="var(--art-roof)" />
      <path d="M56 98 l5 -14 h8 l5 14 Z M246 98 l5 -14 h8 l5 14 Z" fill="var(--art-sun)" />
      <path d="M64 98 h2 v18 h-2 Z M254 98 h2 v18 h-2 Z" fill="var(--art-wall)" />
      <rect x={128} y={20} width={64} height={32} fill="var(--art-glass)" />
    </>
  ),
  garden: (
    <>
      <circle cx={252} cy={40} r={14} fill="var(--art-sun)" />
      <path d="M-600 104 H920 V140 H-600 Z" fill="var(--art-wall-dark)" />
      <path d="M-600 136 H920 V180 H-600 Z" fill="var(--art-green)" />
      <path d="M20 150 L150 150 L170 176 L0 176 Z" fill="var(--art-door)" />
      <Tree x={206} y={88} r={26} />
      <Tree x={286} y={102} r={18} />
      <path d="M54 128 h62 v6 h-62 Z M60 134 h4 v18 h-4 Z M106 134 h4 v18 h-4 Z" fill="var(--art-roof)" />
      <path d="M40 84 Q85 60 130 84 Z" fill="var(--art-lit)" />
      <path d="M84 72 h2 v58 h-2 Z" fill="var(--art-roof)" />
    </>
  ),
};

interface PropertyArtProps {
  variant: PropertyArtVariant;
  className?: string;
}

export function PropertyArt({ variant, className }: PropertyArtProps) {
  return (
    <svg
      viewBox="0 0 320 180"
      preserveAspectRatio="xMidYMax meet"
      className={cn("block h-full w-full", className)}
      aria-hidden="true"
    >
      {/* Backgrounds run past the viewBox so wide and tall frames fill without cropping */}
      <rect
        x={-600}
        y={-600}
        width={1520}
        height={780}
        fill={isRoom(variant) && variant !== "garden" ? "var(--art-far)" : "var(--art-sky)"}
      />
      {!isRoom(variant) && <circle cx={264} cy={36} r={13} fill="var(--art-sun)" />}
      {SCENES[variant]}
      {!isRoom(variant) && <rect x={-600} y={162} width={1520} height={18} fill="var(--art-ground)" />}
    </svg>
  );
}
