/* DEMO_CONTENT */
"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { SYNTAX } from "@/lib/tokens";
import { SITE_CONFIG } from "@/lib/site-config";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const SDK_PACKAGE = SITE_CONFIG.api.sdkPackage;
const CLI_COMMAND = SITE_CONFIG.api.cliCommand;
const PYTHON_PACKAGE = SITE_CONFIG.api.pythonPackage;
const GO_PACKAGE = SITE_CONFIG.api.goPackage;
const RUST_CRATE = SITE_CONFIG.api.rustCrate;

type Lang = "typescript" | "python" | "go" | "rust";

const LANGUAGES: { id: Lang; label: string; ext: string }[] = [
  { id: "typescript", label: "TypeScript", ext: "webhook.ts" },
  { id: "python", label: "Python", ext: "webhook.py" },
  { id: "go", label: "Go", ext: "webhook.go" },
  { id: "rust", label: "Rust", ext: "webhook.rs" },
];

type Token = { text: string; color: string };
type Line = Token[];

const CODE: Record<Lang, Line[]> = {
  typescript: [
    [
      { text: "import", color: "var(--brand-accent)" },
      { text: ` { ${SITE_CONFIG.name} } `, color: "var(--text-secondary)" },
      { text: "from", color: "var(--brand-accent)" },
      { text: ` "${SDK_PACKAGE}"`, color: SYNTAX.string },
      { text: ";", color: "var(--text-secondary)" },
    ],
    [{ text: "", color: "" }],
    [
      { text: "const", color: "var(--brand-accent)" },
      { text: ` ${CLI_COMMAND} = `, color: "var(--text-secondary)" },
      { text: "new", color: "var(--brand-accent)" },
      { text: ` ${SITE_CONFIG.name}`, color: SYNTAX.func },
      { text: "({", color: "var(--text-secondary)" },
    ],
    [
      { text: "  apiKey: ", color: "var(--text-secondary)" },
      { text: '"fk_live_a3f8b2c1"', color: SYNTAX.string },
      { text: ",", color: "var(--text-secondary)" },
    ],
    [{ text: "});", color: "var(--text-secondary)" }],
    [{ text: "", color: "" }],
    [
      { text: "const", color: "var(--brand-accent)" },
      { text: " webhook = ", color: "var(--text-secondary)" },
      { text: "await", color: "var(--brand-accent)" },
      { text: ` ${CLI_COMMAND}.webhooks.`, color: "var(--text-secondary)" },
      { text: "create", color: SYNTAX.func },
      { text: "({", color: "var(--text-secondary)" },
    ],
    [
      { text: "  url: ", color: "var(--text-secondary)" },
      { text: '"https://api.example.com/hooks"', color: SYNTAX.string },
      { text: ",", color: "var(--text-secondary)" },
    ],
    [
      { text: "  events: [", color: "var(--text-secondary)" },
      { text: '"invoice.paid"', color: SYNTAX.string },
      { text: "],", color: "var(--text-secondary)" },
    ],
    [{ text: "});", color: "var(--text-secondary)" }],
  ],
  python: [
    [
      { text: "import", color: "var(--brand-accent)" },
      { text: " os", color: "var(--text-secondary)" },
    ],
    [
      { text: "from", color: "var(--brand-accent)" },
      { text: ` ${PYTHON_PACKAGE} `, color: "var(--text-secondary)" },
      { text: "import", color: "var(--brand-accent)" },
      { text: ` ${SITE_CONFIG.name}`, color: SYNTAX.func },
    ],
    [{ text: "", color: "" }],
    [
      { text: `${CLI_COMMAND} = `, color: "var(--text-secondary)" },
      { text: `${SITE_CONFIG.name}`, color: SYNTAX.func },
      { text: "(api_key=", color: "var(--text-secondary)" },
      { text: '"fk_live_a3f8b2c1"', color: SYNTAX.string },
      { text: ")", color: "var(--text-secondary)" },
    ],
    [{ text: "", color: "" }],
    [
      {
        text: `webhook = ${CLI_COMMAND}.webhooks.`,
        color: "var(--text-secondary)",
      },
      { text: "create", color: SYNTAX.func },
      { text: "(", color: "var(--text-secondary)" },
    ],
    [
      { text: "    url=", color: "var(--text-secondary)" },
      { text: '"https://api.example.com/hooks"', color: SYNTAX.string },
      { text: ",", color: "var(--text-secondary)" },
    ],
    [
      { text: "    events=[", color: "var(--text-secondary)" },
      { text: '"invoice.paid"', color: SYNTAX.string },
      { text: "],", color: "var(--text-secondary)" },
    ],
    [{ text: ")", color: "var(--text-secondary)" }],
  ],
  go: [
    [
      { text: "package", color: "var(--brand-accent)" },
      { text: " main", color: "var(--text-secondary)" },
    ],
    [{ text: "", color: "" }],
    [
      { text: "import", color: "var(--brand-accent)" },
      { text: " (", color: "var(--text-secondary)" },
    ],
    [{ text: '  "os"', color: SYNTAX.string }],
    [
      { text: "  ", color: "var(--text-secondary)" },
      { text: `"${GO_PACKAGE}"`, color: SYNTAX.string },
    ],
    [{ text: ")", color: "var(--text-secondary)" }],
    [{ text: "", color: "" }],
    [
      { text: `client := ${CLI_COMMAND}.`, color: "var(--text-secondary)" },
      { text: "NewClient", color: SYNTAX.func },
      { text: "(", color: "var(--text-secondary)" },
      { text: '"fk_live_a3f8b2c1"', color: SYNTAX.string },
      { text: ")", color: "var(--text-secondary)" },
    ],
    [{ text: "", color: "" }],
    [
      {
        text: "webhook, err := client.Webhooks.",
        color: "var(--text-secondary)",
      },
      { text: "Create", color: SYNTAX.func },
      { text: `(ctx, &${CLI_COMMAND}.`, color: "var(--text-secondary)" },
      { text: "WebhookParams", color: SYNTAX.func },
      { text: "{", color: "var(--text-secondary)" },
    ],
    [
      { text: "  URL:    ", color: "var(--text-secondary)" },
      { text: '"https://api.example.com/hooks"', color: SYNTAX.string },
      { text: ",", color: "var(--text-secondary)" },
    ],
    [
      { text: "  Events: []string{", color: "var(--text-secondary)" },
      { text: '"invoice.paid"', color: SYNTAX.string },
      { text: "},", color: "var(--text-secondary)" },
    ],
    [{ text: "})", color: "var(--text-secondary)" }],
  ],
  rust: [
    [
      { text: "use", color: "var(--brand-accent)" },
      {
        text: ` ${RUST_CRATE}::{Client, webhooks::CreateWebhook};`,
        color: "var(--text-secondary)",
      },
    ],
    [
      { text: "use", color: "var(--brand-accent)" },
      { text: " std::env;", color: "var(--text-secondary)" },
    ],
    [{ text: "", color: "" }],
    [{ text: "#[tokio::main]", color: "var(--text-tertiary)" }],
    [
      { text: "async", color: "var(--brand-accent)" },
      { text: " fn ", color: "var(--text-secondary)" },
      { text: "main", color: SYNTAX.func },
      {
        text: "() -> Result<(), Box<dyn Error>> {",
        color: "var(--text-secondary)",
      },
    ],
    [
      { text: "  let client = Client::", color: "var(--text-secondary)" },
      { text: "new", color: SYNTAX.func },
      { text: "(", color: "var(--text-secondary)" },
      { text: '"fk_live_a3f8b2c1"', color: SYNTAX.string },
      { text: ");", color: "var(--text-secondary)" },
    ],
    [{ text: "", color: "" }],
    [
      {
        text: "  let webhook = client.webhooks().",
        color: "var(--text-secondary)",
      },
      { text: "create", color: SYNTAX.func },
      { text: "(", color: "var(--text-secondary)" },
      { text: "CreateWebhook", color: SYNTAX.func },
      { text: " {", color: "var(--text-secondary)" },
    ],
    [
      {
        text: '    url: "https://api.example.com/hooks"',
        color: SYNTAX.string,
      },
      { text: ".into(),", color: "var(--text-secondary)" },
    ],
    [
      { text: "    events: vec![", color: "var(--text-secondary)" },
      { text: '"invoice.paid"', color: SYNTAX.string },
      { text: "],", color: "var(--text-secondary)" },
    ],
    [{ text: "  }).await?;", color: "var(--text-secondary)" }],
    [{ text: "  Ok(())", color: "var(--text-secondary)" }],
    [{ text: "}", color: "var(--text-secondary)" }],
  ],
};

const DX_FEATURES = [
  "Full type safety with IDE autocomplete",
  "Automatic retries with exponential back-off",
  "Built-in pagination helpers",
  "Idiomatic error types per language",
  "Zero-config authentication",
  "OpenAPI 3.1 and Postman friendly",
];

export function SdkLanguages() {
  const [active, setActive] = useState<Lang>("typescript");
  const lines = CODE[active];
  const lang = LANGUAGES.find((l) => l.id === active)!;

  return (
    <section
      className="section-offscreen mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      style={{
        paddingTop: "var(--space-section-y)",
        paddingBottom: "var(--space-section-y)",
      }}
    >
      <RevealOnScroll variant="fade-up" delayMs={100} className="text-center">
        <p className="text-sm font-medium text-[var(--brand-accent)]">Multi-language SDK</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Works with your <span className="text-[var(--brand-accent)]">entire stack</span>
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-[var(--text-secondary)]">
          First-class SDKs for every major language, idiomatic, type-safe, and production-ready from day one.
        </p>
      </RevealOnScroll>

      <RevealOnScroll variant="fade-up" delayMs={170} className="mt-12 grid gap-10 lg:grid-cols-2 lg:items-start">
        {/* Code panel */}
        <div className="min-w-0 overflow-hidden rounded-xl border border-[var(--border-primary)] bg-[var(--bg-surface)]">
          {/* Language tabs */}
          <div className="flex items-center gap-1 overflow-x-auto border-b border-[var(--border-primary)] bg-[var(--bg-elevated)] px-2 py-2 sm:px-4">
            {LANGUAGES.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setActive(l.id)}
                aria-pressed={active === l.id}
                className={`flex-none rounded-md px-3 py-1.5 font-mono text-xs font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)] ${
                  active === l.id
                    ? "bg-[var(--brand-accent)] text-[var(--bg-deep)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {l.label}
              </button>
            ))}
            <span className="ml-auto font-mono text-xs text-[var(--text-tertiary)]">{lang.ext}</span>
          </div>

          {/* Code */}
          <pre className="whitespace-pre-wrap break-all p-3 sm:p-5">
            <code className="font-mono text-[11px] leading-relaxed sm:text-[13px]">
              {lines.map((tokens, i) => (
                <span key={i} className="block">
                  <span aria-hidden="true" className="mr-2 inline-block w-4 select-none text-right text-[var(--text-tertiary)] sm:mr-4 sm:w-5">
                    {i + 1}
                  </span>
                  {tokens.map((t, j) =>
                    t.text === "" ? (
                      <span key={j}>&nbsp;</span>
                    ) : (
                      <span key={j} style={{ color: t.color }}>
                        {t.text}
                      </span>
                    ),
                  )}
                </span>
              ))}
            </code>
          </pre>
        </div>

        {/* DX feature list */}
        <div className="flex flex-col justify-center gap-6">
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">Developer experience, not an afterthought</h3>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Every SDK is hand-crafted to feel native to its language. No copy-paste wrappers. No inconsistent naming. Just clean,
            predictable APIs that do what you expect.
          </p>
          <ul className="space-y-3">
            {DX_FEATURES.map((feat) => (
              <li key={feat} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--border-glow)] bg-[var(--brand-accent)]/10">
                  <Check className="h-3 w-3 text-[var(--brand-accent)]" />
                </span>
                <span className="text-sm text-[var(--text-secondary)]">{feat}</span>
              </li>
            ))}
          </ul>

          {/* Language badges */}
          <div className="flex flex-wrap gap-2 pt-2">
            {["TypeScript", "Python", "Go", "Rust"].map((lang) => (
              <span
                key={lang}
                className="rounded-md border border-[var(--border-primary)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-xs text-[var(--text-tertiary)]"
              >
                {lang}
              </span>
            ))}
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
}
