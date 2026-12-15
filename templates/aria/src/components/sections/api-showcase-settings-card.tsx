/* DEMO_CONTENT */
/*
 * API showcase settings, token limits, active webhook state, and endpoint copy
 * are demo placeholders. Replace with your product's real settings before
 * publishing.
 */
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { SITE_HOST, OUTPUT_FORMATS, VOICE_TONES } from "./api-showcase-constants";

export function ApiShowcaseSettingsCard() {
  return (
    <SpotlightCard spotlightColor="var(--brand-glow)" className="rounded-2xl">
      <div className="overflow-hidden rounded-2xl border border-(--glass-10) bg-(--bg-surface) shadow-2xl shadow-black/40">
        <div className="flex items-center gap-2 border-b border-(--glass-8) px-4 py-3">
          <div className="h-3 w-3 rounded-full bg-severity-error/70" />
          <div className="h-3 w-3 rounded-full bg-severity-warning/70" />
          <div className="h-3 w-3 rounded-full bg-severity-success/70" />
          <span className="ml-3 text-xs text-(--text-tertiary)">
            {SITE_HOST} - settings
          </span>
        </div>

        <div className="space-y-5 p-6">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-(--text-tertiary)">
              Voice & Tone
            </p>
            <div className="flex flex-wrap gap-2">
              {VOICE_TONES.map((tone) => (
                <span
                  key={tone}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    tone === "Professional"
                      ? "border border-(--brand-accent)/40 bg-(--brand-accent)/15 text-(--brand-accent-text)"
                      : "border border-(--glass-8) bg-(--glass-5) text-(--text-secondary)"
                  }`}
                >
                  {tone}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-(--text-tertiary)">
              Output Format
            </p>
            <div className="flex flex-wrap gap-2">
              {OUTPUT_FORMATS.map((format) => (
                <span
                  key={format}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    format === "Markdown"
                      ? "border border-(--brand-accent)/40 bg-(--brand-accent)/15 text-(--brand-accent-text)"
                      : "border border-(--glass-8) bg-(--glass-5) text-(--text-secondary)"
                  }`}
                >
                  {format}
                </span>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-(--text-tertiary)">
                Max Length
              </p>
              <span className="font-mono text-xs text-(--brand-accent-text)">
                2,048 tokens
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-(--glass-8)">
              <div
                className="h-1.5 rounded-full"
                style={{
                  width: "65%",
                  background:
                    "linear-gradient(90deg, var(--brand-accent), var(--brand-accent-secondary))",
                }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-(--brand-accent)/20 bg-(--brand-accent)/5 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-severity-success/80 animate-pulse" />
              <span className="text-xs text-(--text-secondary)">
                Webhook active -{" "}
                <span className="font-mono text-(--brand-accent-text)">
                  POST /api/v1/generate
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </SpotlightCard>
  );
}
