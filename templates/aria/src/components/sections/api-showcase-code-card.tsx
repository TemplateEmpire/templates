/* DEMO_CONTENT */
/*
 * API showcase code, generated output text, response-time metric, and model
 * label are illustrative placeholders. Replace with verified API examples and
 * measured performance before publishing.
 */
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { TextScramble } from "@/components/ui/text-scramble";
import { SITE_CONFIG } from "@/lib/site-config";
import { SITE_HOST } from "./api-showcase-constants";

export function ApiShowcaseCodeCard() {
  return (
    <SpotlightCard spotlightColor="var(--brand-glow)" className="rounded-2xl">
      <div className="overflow-hidden rounded-2xl border border-(--glass-10) bg-(--bg-surface) shadow-2xl shadow-black/40">
        <div className="flex items-center gap-2 border-b border-(--glass-8) px-4 py-3">
          <div className="h-3 w-3 rounded-full bg-severity-error/70" />
          <div className="h-3 w-3 rounded-full bg-severity-warning/70" />
          <div className="h-3 w-3 rounded-full bg-severity-success/70" />
          <span className="ml-3 text-xs text-(--text-tertiary)">
            {SITE_HOST} - workspace
          </span>
        </div>

        <div className="p-6 font-mono text-sm leading-relaxed">
          <p className="mb-2 text-xs text-(--text-tertiary)">
            {"// AI-generated product description"}
          </p>

          <p className="text-(--brand-accent-text)">const</p>
          <div className="pl-4 text-(--text-primary)/80">
            <span className="text-[var(--model-violet)]">description</span>
            <span className="text-(--text-secondary)"> = await </span>
            <span className="text-(--brand-accent-text)">{SITE_CONFIG.slug}</span>
            <span className="text-(--text-secondary)">.generate</span>
            <span className="text-(--text-tertiary)">{"({"}</span>
          </div>
          <div className="pl-8 text-severity-success/80">
            {"prompt: "}
            <span className="text-[var(--model-amber)]/80">
              &quot;Write a compelling product description for {SITE_CONFIG.name}
              AI...&quot;
            </span>
          </div>
          <div className="pl-8 text-(--text-secondary)">
            {"tone: "}
            <span className="text-[var(--model-amber)]/80">
              &quot;professional&quot;
            </span>
            {","}
          </div>
          <div className="pl-8 text-(--text-secondary)">
            {"length: "}
            <span className="text-[var(--model-blue)]">
              &quot;medium&quot;
            </span>
          </div>
          <div className="pl-4 text-(--text-tertiary)">{"}"}</div>

          <div className="mt-5 flex items-start gap-3 rounded-xl border border-(--brand-accent)/20 bg-(--brand-accent)/5 px-4 py-3">
            <span className="mt-0.5 text-(--brand-accent-text)">&gt;</span>
            <span className="text-(--text-secondary) text-xs leading-relaxed">
              <TextScramble charset="hex" speed={25} className="text-(--text-secondary)">
                The AI assistant built for teams that move fast...
              </TextScramble>
              <span className="ml-0.5 inline-block h-3.5 w-[2px] bg-(--brand-accent) align-middle animate-pulse" />
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-(--glass-8) px-4 py-3">
          <span className="inline-block h-2 w-2 rounded-full bg-severity-success/80 animate-pulse" />
          <span className="text-xs text-(--text-tertiary)">
            Response time: 0.4s - Model: {SITE_CONFIG.slug}-large-v2
          </span>
        </div>
      </div>
    </SpotlightCard>
  );
}
