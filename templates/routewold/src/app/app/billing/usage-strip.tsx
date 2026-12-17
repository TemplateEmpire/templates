"use client";

import { Package, TrendingUp, Users } from "lucide-react";
import { StatCard } from "@/components/ui/stat-card";

/*
 * Usage strip — client island so we can hand lucide icon components into
 * StatCard (which is itself a client component). Kept separate from the
 * server billing page so the metadata export + static prerender survive.
 */

export function UsageStrip() {
  return (
    <section
      aria-label="Usage this billing period"
      className="grid grid-cols-2 gap-4 lg:grid-cols-4"
    >
      <StatCard
        label="Vehicles billed"
        numericValue={122}
        displaySuffix=" / 150"
        icon={Users}
        accent="blue"
        sparkData={[98, 104, 112, 116, 118, 120, 122]}
        useLocale={false}
        delay={0}
      />
      <StatCard
        label="Route optimisations"
        numericValue={2480}
        icon={TrendingUp}
        accent="green"
        delta="+12%"
        deltaDir="up"
        deltaSemantic="up-good"
        sparkData={[1800, 1950, 2040, 2180, 2260, 2400, 2480]}
        delay={0.08}
      />
      <StatCard
        label="POD records"
        numericValue={18420}
        icon={Package}
        accent="blue"
        sparkData={[14000, 15400, 16200, 17100, 17800, 18100, 18420]}
        delay={0.16}
      />
      <StatCard
        label="API calls"
        numericValue={842000}
        displaySuffix=" / 1M"
        icon={TrendingUp}
        accent="orange"
        delta="84% used"
        sparkData={[420, 510, 580, 640, 720, 790, 842]}
        delay={0.24}
      />
    </section>
  );
}
