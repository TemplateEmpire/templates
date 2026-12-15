/* DEMO_CONTENT */
"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { MotionDiv, MotionSection } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { NumberTicker } from "@/components/ui/number-ticker";
import { SITE_CONFIG } from "@/lib/site-config";

const SDK_PACKAGE = SITE_CONFIG.api.sdkPackage;
const CLIENT_NAME = SITE_CONFIG.api.cliCommand;

/* Pre-tokenised lines for syntax colouring */
type Token = {
  text: string;
  type: "keyword" | "string" | "comment" | "fn" | "plain" | "number";
};
type CodeLine = readonly Token[];

const LINES: readonly CodeLine[] = [
  [
    { text: "import", type: "keyword" },
    { text: ` { ${SITE_CONFIG.name} } `, type: "plain" },
    { text: "from", type: "keyword" },
    { text: ` "${SDK_PACKAGE}"`, type: "string" },
    { text: ";", type: "plain" },
  ],
  [{ text: "", type: "plain" }],
  [
    { text: "const", type: "keyword" },
    { text: ` ${CLIENT_NAME} = `, type: "plain" },
    { text: "new", type: "keyword" },
    { text: ` ${SITE_CONFIG.name}`, type: "fn" },
    { text: "({", type: "plain" },
  ],
  [
    { text: "  apiKey: ", type: "plain" },
    { text: '"fk_live_a3f8b2c1"', type: "string" },
    { text: ",", type: "plain" },
  ],
  [{ text: "});", type: "plain" }],
  [{ text: "", type: "plain" }],
  [{ text: "// Create a webhook endpoint", type: "comment" }],
  [
    { text: "const", type: "keyword" },
    { text: " webhook = ", type: "plain" },
    { text: "await", type: "keyword" },
    { text: ` ${CLIENT_NAME}.webhooks.`, type: "plain" },
    { text: "create", type: "fn" },
    { text: "({", type: "plain" },
  ],
  [
    { text: "  url: ", type: "plain" },
    { text: '"https://api.example.com/webhooks"', type: "string" },
    { text: ",", type: "plain" },
  ],
  [
    { text: "  events: [", type: "plain" },
    { text: '"invoice.paid"', type: "string" },
    { text: ", ", type: "plain" },
    { text: '"user.created"', type: "string" },
    { text: "],", type: "plain" },
  ],
  [{ text: "});", type: "plain" }],
  [{ text: "", type: "plain" }],
  [{ text: "// Send an event", type: "comment" }],
  [
    { text: "await", type: "keyword" },
    { text: ` ${CLIENT_NAME}.events.`, type: "plain" },
    { text: "emit", type: "fn" },
    { text: "(", type: "plain" },
    { text: '"invoice.paid"', type: "string" },
    { text: ", {", type: "plain" },
  ],
  [
    { text: "  invoiceId: ", type: "plain" },
    { text: '"inv_2gF8k3m"', type: "string" },
    { text: ",", type: "plain" },
  ],
  [
    { text: "  amount: ", type: "plain" },
    { text: "4999", type: "number" },
    { text: ",", type: "plain" },
  ],
  [
    { text: "  currency: ", type: "plain" },
    { text: '"usd"', type: "string" },
    { text: ",", type: "plain" },
  ],
  [{ text: "});", type: "plain" }],
];

const TOKEN_COLORS: Record<Token["type"], string> = {
  keyword: "var(--code-keyword)",
  string: "var(--code-string)",
  comment: "var(--code-comment)",
  fn: "var(--code-fn)",
  number: "var(--code-number)",
  plain: "var(--text-secondary)",
};

function CodeBlock() {
  return (
    <div className="overflow-hidden rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)]">
      {/* Window chrome */}
      <div className="flex items-center gap-2 border-b border-[var(--border-primary)] px-4 py-2.5">
        <span className="h-3 w-3 rounded-full bg-[var(--status-error)]/60" />
        <span className="h-3 w-3 rounded-full bg-[var(--status-warning)]/60" />
        <span className="h-3 w-3 rounded-full bg-[var(--status-success)]/60" />
        <span className="ml-2 font-mono text-xs text-[var(--text-tertiary)]">sdk-example.ts</span>
      </div>

      {/* Code lines */}
      <pre className="whitespace-pre-wrap break-all p-3 sm:p-4">
        <code className="font-mono text-[11px] leading-relaxed sm:text-[13px]">
          {LINES.map((tokens, i) => (
            <span key={`line-${String(i)}`} className="code-line block">
              <span className="mr-2 inline-block w-4 select-none text-right text-[var(--text-tertiary)] sm:mr-4 sm:w-5">{i + 1}</span>
              {tokens.map((token, j) => (
                <span key={`t-${String(i)}-${String(j)}`} style={{ color: TOKEN_COLORS[token.type] }}>
                  {token.text}
                </span>
              ))}
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

export function CodeShowcase() {
  const containerRef = useRef<HTMLElement>(null);

  /* Fire-and-forget code-line reveal — plays once when the section enters
   * the viewport and stays in the revealed state. Previously used a
   * scroll-scrubbed timeline tied to "top 80%" → "bottom 30%", but on
   * fast scrolls the lines never reached opacity: 1 (the end position is
   * only met *after* the section has left the viewport, which is why the
   * preview rendered blank until you'd already scrolled past it). */
  useGSAP(
    () => {
      const el = containerRef.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (window.innerWidth < 768) return;

      const lines = el.querySelectorAll(".code-line");
      if (!lines.length) return;

      gsap.fromTo(
        lines,
        { opacity: 0, x: -12 },
        {
          opacity: 1,
          x: 0,
          stagger: 0.05,
          ease: "power2.out",
          duration: 0.45,
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            // play on enter, no reverse on leave/leaveBack — once revealed
            // the lines stay revealed regardless of scroll direction
            toggleActions: "play none none none",
          },
        },
      );
    },
    { scope: containerRef as React.RefObject<HTMLElement>, dependencies: [] },
  );

  return (
    <section ref={containerRef}>
      <MotionSection
        variants={smoothStagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        style={{
          paddingTop: "var(--space-section-y)",
          paddingBottom: "var(--space-section-y)",
        }}
      >
        <div className="grid min-w-0 items-center gap-12 lg:grid-cols-2">
          {/* Text */}
          <MotionDiv variants={smoothFadeUp}>
            <p className="text-sm font-medium text-[var(--brand-accent)]">Developer Experience</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Ship in <span className="text-[var(--brand-accent)]">minutes</span>,<br />
              not weeks
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
              Our SDK handles auth, retries, rate limiting, and type safety. Focus on your product: we handle the infrastructure.
            </p>
            <div className="mt-8 flex flex-wrap gap-8">
              {/* DEMO_CONTENT */}
              {[
                {
                  value: 99.97,
                  decimals: 2,
                  prefix: "",
                  suffix: "%",
                  label: "Uptime",
                },
                {
                  value: 142,
                  decimals: 0,
                  prefix: "",
                  suffix: "ms",
                  label: "P99 latency",
                },
                {
                  value: 18,
                  decimals: 0,
                  prefix: "",
                  suffix: "",
                  label: "Edge regions",
                },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-3xl font-bold text-[var(--text-primary)]">
                    <NumberTicker
                      value={stat.value}
                      prefix={stat.prefix}
                      suffix={stat.suffix}
                      decimals={stat.decimals}
                      duration={2}
                      className="text-[var(--text-primary)]"
                    />
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-tertiary)]">{stat.label}</p>
                </div>
              ))}
            </div>
          </MotionDiv>

          {/* Code block — scroll-scrubbed line reveal via useScrubTimeline */}
          <MotionDiv variants={smoothFadeUp} className="min-w-0">
            <CodeBlock />
          </MotionDiv>
        </div>
      </MotionSection>
    </section>
  );
}
