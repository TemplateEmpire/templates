import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useCases } from "@/lib/mock-data-extended";
import { SpotlightCard } from "@/components/ui/spotlight-card";

export function UseCasesContent() {
  return (
    <div className="py-[clamp(5rem,8vh,7rem)]">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-[clamp(3rem,6vh,5rem)]">
          <div className="text-center mb-14 animate-fade-up">
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-3">
              Use Cases
            </p>
            <h1 className="text-[clamp(2rem,4vw,3.2rem)] font-bold tracking-tight text-(--text-primary)">
              How teams use Cortex
            </h1>
            <p className="mt-4 text-lg text-(--text-secondary) max-w-2xl mx-auto">
              From customer support automation to financial document processing,
              see how production teams deploy AI agents with Cortex.
            </p>
          </div>
        </div>
      </div>

      {/* Use Case Cards */}
      <section className="cv-auto py-[clamp(2rem,4vh,3.5rem)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {useCases.map(({ id, title, category, description, agents, gate, output }, i) => (
              <div
                key={id}
                className="animate-fade-up"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <SpotlightCard
                  spotlightColor="var(--glow-faint)"
                  className="panel p-6 h-full flex flex-col"
                >
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-(--brand-violet) mb-2">
                    {category}
                  </span>
                  <h3 className="text-base font-semibold text-(--text-primary) mb-2">{title}</h3>
                  <p className="text-sm text-(--text-secondary) leading-relaxed flex-1 mb-4">{description}</p>
                  <div className="grid grid-cols-3 gap-3 pt-4 border-t border-(--border-default)">
                    <div>
                      <p className="text-sm font-semibold text-(--text-primary)">{agents}</p>
                      <p className="text-[10px] text-(--text-tertiary)">Agents</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-(--text-primary)">{gate}</p>
                      <p className="text-[10px] text-(--text-tertiary)">Needs approval</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-(--text-primary)">{output}</p>
                      <p className="text-[10px] text-(--text-tertiary)">Produces</p>
                    </div>
                  </div>
                </SpotlightCard>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cv-auto py-[clamp(3rem,5vh,4.5rem)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-fade-up">
            <p className="text-lg text-(--text-secondary) mb-6">
              Have a use case in mind? We can help you scope it.
            </p>
            <Link
              href="/contact/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-(--brand-violet) text-(--bg-deep) text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              Talk to us <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
