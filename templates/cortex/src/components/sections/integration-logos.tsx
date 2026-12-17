import { integrations } from "@/lib/mock-data";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

/**
 * Tiny SVG glyph per category — geometric marks (triangle / diamond /
 * hexagon / dotted ring etc.) using existing OKLCH tokens. Replaces the
 * previous coloured-dot pattern so the trust bar reads like a designed
 * row of partner marks rather than category stubs.
 */
/**
 * Categories with a custom geometric glyph. Developers can add new category
 * strings to `mock-data.ts` — unknown values fall through to the generic
 * `default` glyph, so the type is intentionally `string` rather than a
 * union (keeps the data layer flexible).
 *
 * Listed here as documentation: the supported categories are LLM,
 * Vector DB, Database, Framework, Observability, Eventing, Workflow,
 * Knowledge, Identity, Comms.
 */
function Glyph({ category }: { category: string }) {
  const stroke = "currentColor";
  const common = {
    width: 14,
    height: 14,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke,
    strokeWidth: 1.4,
    strokeLinejoin: "round" as const,
    strokeLinecap: "round" as const,
    "aria-hidden": true,
    focusable: false as const,
  };

  switch (category) {
    case "LLM":
      // Diamond — routing / decision node
      return (
        <svg {...common}>
          <path d="M8 1.5 14.5 8 8 14.5 1.5 8Z" />
        </svg>
      );
    case "Vector DB":
      // Triangle — directional vector
      return (
        <svg {...common}>
          <path d="M8 2 14 13H2Z" />
        </svg>
      );
    case "Database":
      // Stacked plates
      return (
        <svg {...common}>
          <ellipse cx="8" cy="4" rx="5.5" ry="1.8" />
          <path d="M2.5 4v4c0 1 2.5 1.8 5.5 1.8s5.5-.8 5.5-1.8V4" />
          <path d="M2.5 8v4c0 1 2.5 1.8 5.5 1.8s5.5-.8 5.5-1.8V8" />
        </svg>
      );
    case "Framework":
      // Hexagon — composable
      return (
        <svg {...common}>
          <path d="M8 1.5 13.5 5v6L8 14.5 2.5 11V5Z" />
        </svg>
      );
    case "Observability":
      // Dotted concentric ring — telemetry
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="6" strokeDasharray="2 1.4" />
          <circle cx="8" cy="8" r="2" fill={stroke} stroke="none" />
        </svg>
      );
    case "Eventing":
      // Wave / pulse
      return (
        <svg {...common}>
          <path d="M1.5 8h2.4l1.7-4 2.4 8 2.4-6 1.6 2h2.5" />
        </svg>
      );
    case "Workflow":
      // Two linked nodes
      return (
        <svg {...common}>
          <circle cx="4" cy="8" r="2.4" />
          <circle cx="12" cy="8" r="2.4" />
          <path d="M6.4 8h3.2" />
        </svg>
      );
    case "Knowledge":
      // Open book
      return (
        <svg {...common}>
          <path d="M2 3.5h4.6c.9 0 1.4.5 1.4 1.4v8.6c0-.9-.5-1.4-1.4-1.4H2Z" />
          <path d="M14 3.5H9.4c-.9 0-1.4.5-1.4 1.4v8.6c0-.9.5-1.4 1.4-1.4H14Z" />
        </svg>
      );
    case "Identity":
      // Shield
      return (
        <svg {...common}>
          <path d="M8 1.5 13.5 4v4.2c0 3.4-2.4 5.5-5.5 6.3-3.1-.8-5.5-2.9-5.5-6.3V4Z" />
        </svg>
      );
    case "Comms":
      // Chat bubble
      return (
        <svg {...common}>
          <path d="M2.5 3.5h11v7H6L3 13.5v-3H2.5Z" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="3.5" />
        </svg>
      );
  }
}

export function IntegrationLogos() {
  return (
    <section className="cv-auto py-12 border-y border-(--border-default)">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="fade-up" className="mb-8">
          <p className="text-center text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--text-tertiary)">
            Integrates with the tools your team already uses
          </p>
        </RevealOnScroll>
        <RevealOnScroll
          variant="scale-in"
          delayMs={100}
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4"
        >
          {integrations.map(({ name, category }) => (
            <div
              key={name}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-(--border-default) bg-(--bg-elevated) text-(--brand-violet) hover:border-(--border-hover) hover:-translate-y-[3px] hover:scale-105 transition-all duration-200 cursor-default"
            >
              <Glyph category={category} />
              <span className="text-sm font-semibold text-(--text-secondary)">{name}</span>
              <span className="text-[10px] font-mono text-(--text-tertiary)">{category}</span>
            </div>
          ))}
        </RevealOnScroll>
      </div>
    </section>
  );
}
