import { ExternalLink } from "lucide-react";
import { integrationsDetailed } from "@/lib/mock-data-extended";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Badge } from "@/components/ui/badge";

const CATEGORY_COLORS: Record<string, string> = {
  "LLM Provider": "bg-purple-500",
  Framework: "bg-(--brand-violet)",
  "Vector DB": "bg-emerald-500",
  Database: "bg-amber-500",
  DevOps: "bg-sky-500",
  Communication: "bg-pink-500",
  Alerting: "bg-red-500",
  Observability: "bg-orange-500",
  "Project Management": "bg-indigo-500",
  Productivity: "bg-teal-500",
};

export function IntegrationsContent() {
  const categories = [...new Set(integrationsDetailed.map((i) => i.category))];

  return (
    <div className="py-[clamp(5rem,8vh,7rem)]">
      <div className="relative overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-[clamp(2rem,4vh,3.5rem)]">
          <div className="text-center mb-14 animate-fade-up">
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-3">
              Integrations
            </p>
            <h1 className="text-[clamp(2rem,4vw,3.2rem)] font-bold tracking-tight text-(--text-primary)">
              Connect your entire AI stack
            </h1>
            <p className="mt-4 text-lg text-(--text-secondary) max-w-2xl mx-auto">
              Cortex integrates with leading LLM providers, agent frameworks,
              databases, and DevOps tools out of the box.
            </p>
          </div>
        </div>
      </div>

      {categories.map((category, ci) => (
        <section
          key={category}
          className={`cv-auto py-[clamp(2.5rem,4vh,3.5rem)] ${ci % 2 === 1 ? "bg-(--bg-panel)" : ""}`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-6 animate-fade-up">
              {category}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {integrationsDetailed
                .filter((i) => i.category === category)
                .map(({ name, description, status }, fi) => (
                  <div
                    key={name}
                    className="animate-fade-up"
                    style={{ animationDelay: `${fi * 70}ms` }}
                  >
                    <SpotlightCard
                      spotlightColor="var(--glow-faint)"
                      className="panel p-5 h-full flex flex-col"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${CATEGORY_COLORS[category] ?? "bg-(--text-tertiary)"}`}
                          aria-hidden="true"
                        />
                        <h3 className="text-sm font-semibold text-(--text-primary) flex-1">{name}</h3>
                        {status === "coming-soon" && (
                          <Badge variant="idle">Coming soon</Badge>
                        )}
                        {status === "beta" && (
                          <Badge variant="running">Beta</Badge>
                        )}
                      </div>
                      <p className="text-xs text-(--text-secondary) leading-relaxed flex-1">{description}</p>
                      <div className="mt-3 pt-3 border-t border-(--border-default)">
                        <span className="text-xs text-(--brand-violet) flex items-center gap-1 cursor-pointer hover:underline">
                          View docs <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </span>
                      </div>
                    </SpotlightCard>
                  </div>
                ))}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
