import { Activity, CreditCard, CheckCircle, Globe, BarChart3, Plug } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { FeatureGrid, type FeatureGridItem } from "@/components/ui/feature-grid";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const CARDS: FeatureGridItem[] = [
  {
    label: "Instant",
    title: "Real-time Ledger",
    description: "Every transaction posts instantly. No end-of-day batch. Your books are always current.",
    icon: Activity,
  },
  {
    label: "Control",
    title: "Virtual Cards",
    description: "Issue single-use or recurring virtual cards per team, vendor, or project in seconds.",
    icon: CreditCard,
  },
  {
    label: "Governance",
    title: "Expense Approvals",
    description: "Route spend requests through custom approval chains with full audit trails.",
    icon: CheckCircle,
  },
  {
    label: "Global",
    title: "Multi-currency",
    description: "Transact in 140+ currencies. FX rates are locked at the time of card issuance.",
    icon: Globe,
  },
  {
    label: "Visibility",
    title: "Spend Analytics",
    description: "Drill into spend by team, category, vendor, or card with interactive dashboards.",
    icon: BarChart3,
  },
  {
    label: "Connect",
    title: "Integrations",
    description: "Native sync with QuickBooks, Xero, NetSuite, and Slack. No manual exports needed.",
    icon: Plug,
  },
];

export function FeaturesSection() {
  return (
    <section className="cv-auto relative overflow-hidden" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      {/* WebGL ambient glow (dark) / CSS fallback (light) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="hidden dark:block h-full">
          <AmbientGlow centre={[0.4, 0.35]} radius={[0.7, 0.5]} intensity={0.12} />
        </div>
        <div className="dark:hidden">
          <div className="absolute top-1/4 left-1/3 h-[500px] w-[500px] rounded-full bg-primary/[0.04] blur-[100px]" />
          <div className="absolute bottom-1/4 right-1/4 h-[400px] w-[400px] rounded-full bg-primary/[0.03] blur-[80px]" />
        </div>
      </div>
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="fade-up" className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight lg:text-4xl">
            Everything your finance team needs
          </h2>
          <p className="mt-4 text-muted-foreground">
            One platform to issue, control, and reconcile every dollar your business spends.
          </p>
        </RevealOnScroll>

        <div style={{ marginTop: 'clamp(2rem, 4vh, 4rem)' }}>
          <FeatureGrid items={CARDS} />
        </div>
      </div>
    </section>
  );
}
