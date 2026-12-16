/* Server Component — composes the client <RevealOnScroll> wrapper for
   adaptive scroll-triggered entrance animations without itself needing
   client state. Desktop gets motion.div whileInView; mobile keeps CSS
   `animate-*` utilities to preserve Lighthouse mobile Perf ≥ 90.
   useMotionSafe gating is unnecessary because the global
   `prefers-reduced-motion: reduce` rule (globals.css) zeroes the CSS
   animation duration, and <RevealOnScroll>'s desktop branch uses motion's
   useReducedMotion() short-circuit. */

import Link from "next/link";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const GROWTH_FEATURES = [
  "Up to 50 virtual cards",
  "Real-time expense tracking",
  "Automated approval workflows",
  "Multi-currency support",
  "CSV & PDF exports",
];

const ENTERPRISE_FEATURES = [
  "Unlimited virtual cards",
  "Custom ERP integrations",
  "Dedicated account manager",
  "Custom approval workflows",
  "Advanced analytics & reporting",
];

function FeatureList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2 text-sm">
          <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--credit)]" />
          <span className="text-muted-foreground">{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function PricingPreviewSection() {
  return (
    <section className="cv-auto" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="fade-up" className="mx-auto max-w-2xl text-center">
          <h2 className="font-sans text-3xl font-bold tracking-tight lg:text-4xl">
            Simple, usage-based pricing
          </h2>
          <p className="mt-4 text-muted-foreground">
            No per-seat fees. No hidden charges. Pay only for what you use.
          </p>
        </RevealOnScroll>

        <div className="mx-auto grid max-w-3xl gap-8 sm:grid-cols-2" style={{ marginTop: 'clamp(2rem, 4vh, 4rem)' }}>
          <RevealOnScroll variant="fade-up" className="relative">
            <div className="absolute -top-3.5 left-1/2 z-10 -translate-x-1/2">
              <Badge className="bg-foreground text-background">Most popular</Badge>
            </div>
            <Card className="h-full border-primary/40">
              <CardHeader className="pb-4">
                <CardTitle>Growth</CardTitle>
                <CardDescription>Perfect for growing finance teams</CardDescription>
                <div className="mt-3">
                  <span className="num text-4xl font-bold text-foreground">$149</span>
                  <span className="ml-1 text-muted-foreground">/mo</span>
                </div>
              </CardHeader>
              <CardContent><FeatureList items={GROWTH_FEATURES} /></CardContent>
              <CardFooter>
                <Link href="/register/" className="w-full">
                  <Button className="w-full">Start free trial</Button>
                </Link>
              </CardFooter>
            </Card>
          </RevealOnScroll>

          <RevealOnScroll variant="fade-up" delayMs={100}>
            <Card className="h-full">
              <CardHeader className="pb-4">
                <CardTitle>Enterprise</CardTitle>
                <CardDescription>For large, complex organizations</CardDescription>
                <div className="mt-3">
                  <span className="text-4xl font-bold text-foreground">Custom</span>
                </div>
              </CardHeader>
              <CardContent><FeatureList items={ENTERPRISE_FEATURES} /></CardContent>
              <CardFooter>
                <Link href="/contact/" className="w-full">
                  <Button variant="outline" className="w-full">Contact sales</Button>
                </Link>
              </CardFooter>
            </Card>
          </RevealOnScroll>
        </div>

        <p className="mt-10 text-center text-sm text-muted-foreground">
          <Link href="/pricing/" className="font-medium text-primary underline">
            See full pricing →
          </Link>
        </p>
      </div>
    </section>
  );
}
