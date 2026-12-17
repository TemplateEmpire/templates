import type { Metadata } from "next";
import { OrgChart } from "@/components/dashboard/org-chart";

export const metadata: Metadata = { title: "Org Chart" };

export default function OrgChartPage() {
  return (
    <div className="p-6 max-w-6xl">
      <div className="mb-8">
        <h1
          className="font-bold text-(--text-primary)"
          style={{ fontSize: "var(--step-3)" }}
        >
          Organisation Chart
        </h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          Visual overview of your team structure and reporting lines.
        </p>
      </div>

      <OrgChart />

      <p className="mt-4 text-xs text-(--text-tertiary) text-center">
        Showing senior leadership · 9 roles displayed
      </p>
    </div>
  );
}
