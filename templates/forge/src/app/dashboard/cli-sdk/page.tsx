"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MotionDiv } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { Check, Copy } from "lucide-react";
import { LANG_COLORS } from "@/lib/tokens";
import { resolveLanguage, tokenise } from "@/lib/syntax";
import { SITE_CONFIG } from "@/lib/site-config";

const TOKEN_CLASS: Record<string, string> = {
  keyword: "text-[var(--code-keyword)]",
  string: "text-[var(--code-string)]",
  number: "text-[var(--code-number)]",
  comment: "text-[var(--code-comment)] italic",
  func: "text-[var(--code-fn)]",
  property: "text-[var(--text-primary)]",
  operator: "text-[var(--text-secondary)]",
  punctuation: "text-[var(--text-tertiary)]",
  plain: "text-[var(--text-secondary)]",
};

const SDK_PACKAGE = SITE_CONFIG.api.sdkPackage;
const CLI_COMMAND = SITE_CONFIG.api.cliCommand;
const PYTHON_PACKAGE = SITE_CONFIG.api.pythonPackage;
const GO_PACKAGE = SITE_CONFIG.api.goPackage;
const RUST_CRATE = SITE_CONFIG.api.rustCrate;
const CLIENT_NAME = SITE_CONFIG.api.cliCommand;
/* DEMO_CONTENT */

const INSTALL_TABS = [
  { label: "npm", cmd: `npm install ${SDK_PACKAGE}` },
  { label: "pnpm", cmd: `pnpm add ${SDK_PACKAGE}` },
  { label: "yarn", cmd: `yarn add ${SDK_PACKAGE}` },
] as const;

const SDK_EXAMPLES = [
  {
    lang: "TypeScript",
    color: LANG_COLORS.typescript,
    code: `import { ${SITE_CONFIG.name} } from "${SDK_PACKAGE}";

const ${CLIENT_NAME} = new ${SITE_CONFIG.name}({
  apiKey: "fk_live_a3f8b2c1",
});

// Create a webhook endpoint
const webhook = await ${CLIENT_NAME}.webhooks.create({
  url: "https://example.com/hook",
  events: ["user.created", "invoice.paid"],
});

logger.info(webhook.id); // whk_a1b2c3`,
  },
  {
    lang: "Python",
    color: LANG_COLORS.python,
    code: `from ${PYTHON_PACKAGE} import ${SITE_CONFIG.name}
import os

${CLIENT_NAME} = ${SITE_CONFIG.name}(api_key="fk_live_a3f8b2c1")

# Create a webhook endpoint
webhook = ${CLIENT_NAME}.webhooks.create(
    url="https://example.com/hook",
    events=["user.created", "invoice.paid"],
)

print(webhook.id)  # whk_a1b2c3`,
  },
  {
    lang: "Go",
    color: LANG_COLORS.go,
    code: `package main

import (
    "fmt"
    "os"

    "${GO_PACKAGE}"
)

func main() {
    client := ${CLIENT_NAME}.New("fk_live_a3f8b2c1")

    webhook, _ := client.Webhooks.Create(&${CLIENT_NAME}.WebhookParams{
        URL:    "https://example.com/hook",
        Events: []string{"user.created", "invoice.paid"},
    })

    fmt.Println(webhook.ID) // whk_a1b2c3
}`,
  },
  {
    lang: "Rust",
    color: LANG_COLORS.rust,
    code: `use ${RUST_CRATE}::${SITE_CONFIG.name};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let client = ${SITE_CONFIG.name}::new("fk_live_a3f8b2c1");

    let webhook = client
        .webhooks()
        .create("https://example.com/hook")
        .events(&["user.created", "invoice.paid"])
        .send()
        .await?;

    println!("{}", webhook.id); // whk_a1b2c3
    Ok(())
}`,
  },
] as const;

const CLI_COMMANDS = [
  { cmd: `${CLI_COMMAND} init my-project`, desc: "Scaffold a new project" },
  { cmd: `${CLI_COMMAND} deploy`, desc: "Deploy to production" },
  { cmd: `${CLI_COMMAND} logs --follow`, desc: "Stream real-time logs" },
  {
    cmd: `${CLI_COMMAND} keys create --scope read,write`,
    desc: "Create an API key",
  },
  { cmd: `${CLI_COMMAND} webhooks list`, desc: "List webhook endpoints" },
  { cmd: `${CLI_COMMAND} status`, desc: "Check platform status" },
] as const;

const LANG_TO_SYNTAX: Record<string, string> = {
  TypeScript: "typescript",
  Python: "python",
  Go: "go",
  Rust: "rust",
};

export default function CliSdkPage() {
  const [activeLang, setActiveLang] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const example = SDK_EXAMPLES[activeLang] ?? SDK_EXAMPLES[0]!;
  const tokens = useMemo(
    () => tokenise(example.code, resolveLanguage(LANG_TO_SYNTAX[example.lang] ?? "typescript")),
    [example.code, example.lang],
  );

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  async function copy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      setCopiedKey(key);
      copyTimerRef.current = window.setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 1800);
    } catch {
      // Clipboard API may be blocked on non-HTTPS or iframed contexts.
      // Silent failure is acceptable for a demo — the text is still visible.
    }
  }

  return (
    <MotionDiv variants={smoothStagger} initial="hidden" animate="visible" className="space-y-4">
      {/* Header */}
      <MotionDiv variants={smoothFadeUp}>
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">CLI &amp; SDK</h1>
        <p className="mt-1 text-sm text-[var(--text-tertiary)]">Install the SDK, explore code examples, and use the CLI.</p>
      </MotionDiv>

      {/* Two-column layout */}
      <MotionDiv variants={smoothFadeUp} className="grid gap-6 md:grid-cols-[1fr_1.4fr]">
        {/* LEFT — Installation + CLI reference */}
        <div className="min-w-0 space-y-6">
          {/* Install */}
          <div>
            <h2 className="mb-3 text-sm font-medium text-[var(--text-primary)]">Installation</h2>
            <div className="space-y-2">
              {INSTALL_TABS.map(({ label, cmd }) => {
                const key = `install-${label}`;
                const isCopied = copiedKey === key;
                return (
                  <div
                    key={label}
                    className="flex items-center justify-between rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] px-4 py-2.5"
                  >
                    <span className="w-10 shrink-0 text-xs font-medium text-[var(--text-tertiary)]">{label}</span>
                    <code className="min-w-0 flex-1 truncate px-2 font-mono text-xs text-[var(--text-secondary)]">{cmd}</code>
                    <button
                      type="button"
                      onClick={() => copy(cmd, key)}
                      aria-label={isCopied ? `Copied ${label} install command` : `Copy ${label} install command`}
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded text-[var(--text-tertiary)] transition-colors hover:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
                    >
                      {isCopied ? (
                        <Check aria-hidden="true" className="h-3.5 w-3.5 text-[var(--status-success)]" />
                      ) : (
                        <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CLI Quick Reference */}
          <div>
            <h2 className="mb-3 text-sm font-medium text-[var(--text-primary)]">CLI Quick Reference</h2>
            <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)]">
              {CLI_COMMANDS.map(({ cmd, desc }, i) => (
                <div
                  key={cmd}
                  className={`flex flex-col gap-0.5 px-4 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4 ${
                    i < CLI_COMMANDS.length - 1 ? "border-b border-[var(--border-primary)]" : ""
                  }`}
                >
                  <code className="font-mono text-xs text-[var(--brand-accent)] break-all">{cmd}</code>
                  <span className="text-xs text-[var(--text-tertiary)] sm:shrink-0 sm:text-right">{desc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Env var hint */}
          <div className="rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] p-4">
            <p className="text-xs font-medium text-[var(--text-secondary)]">Your API key</p>
            <code className="mt-1 block font-mono text-xs text-[var(--brand-accent)]">FORGE_API_KEY=fk_live_a3f8b2c1</code>
            <p className="mt-2 text-xs text-[var(--text-tertiary)]">Set as an environment variable. Never commit to source control.</p>
          </div>
        </div>

        {/* RIGHT — SDK code examples */}
        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-medium text-[var(--text-primary)]">SDK Examples</h2>
            <button
              type="button"
              onClick={() => copy(example.code, `sdk-${example.lang}`)}
              aria-label={copiedKey === `sdk-${example.lang}` ? `Copied ${example.lang} example` : `Copy ${example.lang} example`}
              className="inline-flex h-8 items-center gap-1.5 rounded border border-[var(--border-primary)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
            >
              {copiedKey === `sdk-${example.lang}` ? (
                <>
                  <Check aria-hidden="true" className="h-3 w-3 text-[var(--status-success)]" /> Copied
                </>
              ) : (
                <>
                  <Copy aria-hidden="true" className="h-3 w-3" /> Copy
                </>
              )}
            </button>
          </div>
          <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)]">
            {/* Language tabs */}
            <div
              aria-label="SDK language"
              className="flex overflow-x-auto border-b border-[var(--border-primary)] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {SDK_EXAMPLES.map((ex, i) => (
                <button
                  key={ex.lang}
                  type="button"
                  aria-pressed={activeLang === i}
                  onClick={() => setActiveLang(i)}
                  className={`min-h-11 shrink-0 px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-accent)] ${
                    activeLang === i
                      ? "border-b-2 text-[var(--text-primary)]"
                      : "text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
                  }`}
                  style={activeLang === i ? { borderBottomColor: ex.color } : undefined}
                >
                  <span style={activeLang === i ? { color: ex.color } : undefined}>{ex.lang}</span>
                </button>
              ))}
            </div>
            {/* Code — syntax-highlighted via shared src/lib/syntax tokeniser */}
            <pre className="overflow-x-auto p-3 sm:p-5 font-mono text-[11px] sm:text-xs leading-relaxed">
              <code>
                {tokens.map((tok, i) => (
                  <span key={i} className={TOKEN_CLASS[tok.kind] ?? TOKEN_CLASS.plain}>
                    {tok.text}
                  </span>
                ))}
              </code>
            </pre>
          </div>
        </div>
      </MotionDiv>
    </MotionDiv>
  );
}
