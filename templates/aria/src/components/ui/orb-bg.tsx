/**
 * OrbBg renders warm ambient floating gradient orbs with SVG noise dithering.
 *
 * Three large blurred circles drift on alternating CSS keyframes.
 * An SVG feTurbulence noise filter is composited on top to break up
 * gradient banding. This is the same technique used in film grain overlays.
 *
 * Respects OS and in-kit reduced-motion preferences by disabling animation.
 *
 * Mobile-perf: the SVG feTurbulence filter is GPU-expensive and barely
 * visible at small viewport sizes, so it is hidden below 768px. Blur
 * radius is also halved on mobile to cut compositor cost.
 */

interface OrbBgProps {
  className?: string;
}

/* Static CSS: no user input, safe for dangerouslySetInnerHTML */
const ORB_KEYFRAMES = `
  @keyframes orb-drift-a {
    0%   { transform: translate(0, 0) scale(1); }
    50%  { transform: translate(60px, -40px) scale(1.08); }
    100% { transform: translate(0, 0) scale(1); }
  }
  @keyframes orb-drift-b {
    0%   { transform: translate(0, 0) scale(1); }
    50%  { transform: translate(-50px, 50px) scale(0.94); }
    100% { transform: translate(0, 0) scale(1); }
  }
  @keyframes orb-drift-c {
    0%   { transform: translate(0, 0) scale(1); }
    50%  { transform: translate(40px, 35px) scale(1.05); }
    100% { transform: translate(0, 0) scale(1); }
  }
  /* Mobile perf: SVG feTurbulence is heavy; the dither barely shows at
     phone dimensions anyway. Halved blur radius for the same reason. */
  @media (max-width: 767px) {
    .orb-drift {
      filter: blur(50px) !important;
    }
    .orb-dither-overlay { display: none !important; }
  }
  @media (prefers-reduced-motion: reduce) {
    .orb-drift { animation: none !important; }
    .orb-dither-overlay { display: none !important; }
  }
`;

export function OrbBg({ className = "" }: OrbBgProps) {
  return (
    <div
      className={`pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <style dangerouslySetInnerHTML={{ __html: ORB_KEYFRAMES }} />

      {/* SVG noise filter that eliminates gradient banding */}
      <svg className="absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id="orb-dither" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="1.2"
              numOctaves="4"
              seed="1"
              stitchTiles="stitch"
              result="noise"
            />
            <feColorMatrix
              type="saturate"
              values="0"
              in="noise"
              result="mono"
            />
            <feComponentTransfer in="mono" result="boosted">
              <feFuncA type="linear" slope="1.8" intercept="0" />
            </feComponentTransfer>
            <feBlend in="SourceGraphic" in2="boosted" mode="overlay" />
          </filter>
        </defs>
      </svg>

      {/* Orb 1: upper-left, warm amber, largest */}
      <div
        className="orb-drift absolute"
        style={{
          top: "-5%",
          left: "5%",
          width: 480,
          height: 480,
          borderRadius: "50%",
          // CUSTOMISE: semantic orb token; rebrand via globals.css --brand-orb-glow.
          background: "radial-gradient(circle, var(--brand-orb-glow) 0%, color-mix(in oklch, var(--brand-orb-glow) 0%, transparent) 70%)",
          opacity: 0.40,
          filter: "blur(100px)",
          animation: "orb-drift-a 36s ease-in-out infinite alternate",
          willChange: "transform",
          transform: "translateZ(0)",
        }}
      />

      {/* Orb 2: lower-right, warm amber */}
      <div
        className="orb-drift absolute"
        style={{
          bottom: "5%",
          right: "2%",
          width: 400,
          height: 400,
          borderRadius: "50%",
          // CUSTOMISE: semantic orb token; rebrand via globals.css --brand-orb-glow.
          background: "radial-gradient(circle, var(--brand-orb-glow) 0%, color-mix(in oklch, var(--brand-orb-glow) 0%, transparent) 70%)",
          opacity: 0.32,
          filter: "blur(100px)",
          animation: "orb-drift-b 32s ease-in-out infinite alternate",
          willChange: "transform",
          transform: "translateZ(0)",
        }}
      />

      {/* Orb 3: center, darker copper accent */}
      <div
        className="orb-drift absolute"
        style={{
          top: "35%",
          left: "40%",
          width: 340,
          height: 340,
          borderRadius: "50%",
          // CUSTOMISE: darker semantic orb token. This orb is composited under
          // blur(100px) and opacity 0.24 so the visual reads as a deeper tint
          // regardless of which hue you pick.
          background: "radial-gradient(circle, var(--brand-orb-glow) 0%, color-mix(in oklch, var(--brand-orb-glow) 0%, transparent) 70%)",
          opacity: 0.24,
          filter: "blur(100px)",
          animation: "orb-drift-c 40s ease-in-out infinite alternate",
          willChange: "transform",
          transform: "translateZ(0)",
        }}
      />

      {/* Static noise overlay: composited once, not per-frame */}
      <div
        className="orb-dither-overlay absolute inset-0"
        style={{
          filter: "url(#orb-dither)",
          opacity: 0.06,
          mixBlendMode: "soft-light",
          transform: "translateZ(0)",
        }}
      />
    </div>
  );
}
