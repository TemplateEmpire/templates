/* Pure declarative fade-in on the logo marquee row. Previously
   `MotionDiv` with `smoothFade` variants; converted to CSS keyframe
   `animate-fade-in`. The actual marquee scroll is driven by Tailwind's
   `animate-marquee` utility on the inner row, so this component no
   longer has any runtime-state animation and can be a Server Component. */

/* DEMO_CONTENT - fictional partner brands. Replace with real customer or
 * partner wordmarks (with permission) before publishing. */
const LOGOS = [
  {
    name: "Meridian",
    wordmark: (
      <>
        <text
          x="8"
          y="21"
          stroke="none"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fontSize="14"
          fontWeight="700"
          letterSpacing="1.8"
        >
          MERIDIAN
        </text>
        <path d="M6 26h92" fill="none" stroke="currentColor" opacity="0.28" />
      </>
    ),
  },
  {
    name: "Helio",
    wordmark: (
      <>
        <circle cx="15" cy="16" r="7" opacity="0.22" />
        <circle cx="15" cy="16" r="3" opacity="0.42" />
        <text x="29" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="17" fontWeight="650">
          helio
        </text>
      </>
    ),
  },
  {
    name: "Gravity",
    wordmark: (
      <>
        <path d="M8 24 18 7l10 17H8Z" opacity="0.22" />
        <text x="36" y="21" stroke="none" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="15" fontWeight="700">
          GRAVITY
        </text>
      </>
    ),
  },
  {
    name: "Junipr",
    wordmark: (
      <>
        <text x="8" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="18" fontWeight="700">
          junipr
        </text>
        <circle cx="74" cy="9" r="2.5" opacity="0.45" />
      </>
    ),
  },
  {
    name: "Beacon",
    wordmark: (
      <>
        <path d="M10 23V9M16 23V5M22 23V12" fill="none" stroke="currentColor" opacity="0.38" />
        <text x="35" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="16" fontWeight="760" letterSpacing="0.5">
          Beacon
        </text>
      </>
    ),
  },
  {
    name: "Anvil",
    wordmark: (
      <>
        <path d="M8 9h22M13 9v14h12V9" fill="none" stroke="currentColor" opacity="0.28" />
        <text x="40" y="21" stroke="none" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="17" fontWeight="800">
          ANVIL
        </text>
      </>
    ),
  },
  {
    name: "Kestrel",
    wordmark: (
      <>
        <path d="M8 23 28 8M10 8l18 15" fill="none" stroke="currentColor" opacity="0.32" />
        <text x="39" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="17" fontStyle="italic" fontWeight="650">
          Kestrel
        </text>
      </>
    ),
  },
  {
    name: "Folio",
    wordmark: (
      <>
        <path d="M16 6 24 16l-8 10-8-10 8-10Z" opacity="0.24" />
        <text x="34" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="18" fontWeight="600">
          Folio
        </text>
      </>
    ),
  },
  {
    name: "Gridline",
    wordmark: (
      <>
        <path d="M9 9h18v14H9zM15 9v14M21 9v14M9 16h18" fill="none" stroke="currentColor" opacity="0.28" />
        <text x="38" y="21" stroke="none" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="15" fontWeight="700">
          GRIDLINE
        </text>
      </>
    ),
  },
  {
    name: "Pulse",
    wordmark: (
      <>
        <path d="M8 17h10l4-8 6 15 4-7h10" fill="none" stroke="currentColor" opacity="0.42" />
        <text x="50" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="17" fontWeight="700">
          Pulse
        </text>
      </>
    ),
  },
] as const;

function LogoItem({ logo }: { logo: (typeof LOGOS)[number] }) {
  return (
    <div className="group flex shrink-0 items-center opacity-40 transition-opacity duration-300 hover:opacity-75">
      <svg
        viewBox="0 0 120 32"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
        className="h-8 w-auto text-[var(--text-primary)]"
        role="img"
        aria-label={logo.name}
      >
        <title>{logo.name}</title>
        {logo.wordmark}
      </svg>
    </div>
  );
}

export function IntegrationLogos() {
  return (
    <div className="animate-fade-in">
      {/* Seamless marquee on desktop; static on mobile to avoid constant small-screen motion. */}
      <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <div className="flex w-max items-center md:animate-marquee">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className={`shrink-0 items-center gap-8 px-4 md:flex md:gap-10 md:px-5 ${copy === 1 ? "hidden" : "flex"}`}
              aria-hidden={copy === 1 ? "true" : undefined}
            >
              {LOGOS.map((logo) => (
                <LogoItem key={`${logo.name}-${copy}`} logo={logo} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
