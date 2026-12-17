import { cn } from "@/lib/utils";
import { Garment, type GarmentKind } from "@/components/visual/garment";

type StageTone = "champagne" | "ivory" | "rose" | "obsidian";

/** Garment drawn for each tone unless the caller picks one. */
const GARMENT: Record<StageTone, GarmentKind> = {
  obsidian: "coat",
  champagne: "dress",
  ivory: "suit",
  rose: "bag",
};

interface AtelierStageProps {
  tone?: StageTone;
  garment?: GarmentKind;
  /** Small caption, top left. */
  label?: string;
  /** Larger caption, top right. Leave both out when text sits over the picture. */
  title?: string;
  className?: string;
  compact?: boolean;
}

/** Drawn product picture. Swap it for `next/image` once you have photography. */
export function AtelierStage({
  tone = "champagne",
  garment = GARMENT[tone],
  label,
  title,
  className,
  compact = false,
}: AtelierStageProps) {
  return (
    <div
      className={cn("atelier-stage", compact && "atelier-stage--compact", className)}
      data-tone={tone}
      data-captioned={label || title ? "" : undefined}
    >
      <div className="atelier-stage__wash" />
      <div className="atelier-stage__frame" />
      <div className="atelier-stage__grid" />
      <div className="atelier-stage__spot" />
      <div className="atelier-stage__shadow" />
      <Garment kind={garment} />
      <div className="atelier-stage__rail" />
      {label || title ? (
        <div className="atelier-stage__copy">
          {label ? <p className="atelier-stage__label">{label}</p> : null}
          {title ? <p className="atelier-stage__title">{title}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
