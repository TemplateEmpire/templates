import { cn } from "@/lib/utils";

const FADE = "radial-gradient(closest-side, #000 25%, transparent)";

/**
 * Radar dish drawn with CSS gradients: fixed range rings and a beam that turns
 * once every eight seconds. It stands still for reduced motion. Decorative only.
 */
export function RadarSweep({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("relative aspect-square rounded-full text-[var(--brand-accent)]", className)}
      style={{ maskImage: FADE }}
    >
      <div
        className="absolute inset-0 rounded-full"
        style={{
          backgroundImage:
            "repeating-radial-gradient(circle closest-side, transparent 0 calc(12.5% - 1px), currentColor calc(12.5% - 1px) 12.5%)",
        }}
      />
      <div
        className="absolute inset-0 animate-spin rounded-full [animation-duration:8s] motion-reduce:animate-none"
        style={{ backgroundImage: "conic-gradient(transparent 72%, currentColor)" }}
      />
    </div>
  );
}
