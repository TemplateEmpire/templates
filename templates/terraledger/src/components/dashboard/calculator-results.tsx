"use client";

import { Button } from "@/components/ui/button";
import { RotateCcw, Download, Save } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

const SCOPE_COLORS = [
  "var(--scope-1)",
  "var(--scope-2)",
  "var(--scope-3)",
] as const;

interface CalculatorResultsProps {
  s1: number;
  s2: number;
  s3: number;
  onRestart: () => void;
}

export function CalculatorResults({ s1, s2, s3, onRestart }: CalculatorResultsProps) {
  const total = s1 + s2 + s3;
  const data = [
    { name: "Scope 1", value: s1 },
    { name: "Scope 2", value: s2 },
    { name: "Scope 3", value: s3 },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-base font-semibold text-foreground">Your Estimated Footprint</h2>
      <div className="flex items-center gap-6">
        {/* Donut chart */}
        <div className="relative h-40 w-40 shrink-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={1} aria-label="Emissions breakdown by category">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={44}
                outerRadius={76}
                dataKey="value"
                startAngle={90}
                endAngle={-270}
                strokeWidth={0}
              >
                {data.map((_, i) => (
                  <Cell key={SCOPE_COLORS[i]} fill={SCOPE_COLORS[i]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          {/* Center total overlay */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[11px] text-muted-foreground">Total</span>
            <span className="text-[13px] font-bold text-foreground">
              {total.toFixed(0)}
            </span>
            <span className="text-[9px] text-muted-foreground">tCO&#x2082;e</span>
          </div>
        </div>

        <div className="flex-1 space-y-3">
          {([
            { label: "Scope 1", value: s1, color: "var(--scope-1)", desc: "Direct emissions" },
            { label: "Scope 2", value: s2, color: "var(--scope-2)", desc: "Grid electricity" },
            { label: "Scope 3", value: s3, color: "var(--scope-3)", desc: "Supply chain" },
          ] as const).map((item) => (
            <div key={item.label} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: item.color }} />
                <div>
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
              </div>
              <span className="font-mono text-sm text-foreground">{item.value.toFixed(1)} tCO&#x2082;e</span>
            </div>
          ))}
          <div className="border-t border-border pt-2 flex items-center justify-between">
            <span className="text-sm font-semibold text-foreground">Total</span>
            <span className="font-mono text-sm font-bold text-foreground">{total.toFixed(1)} tCO&#x2082;e</span>
          </div>
        </div>
      </div>
      {/* Visually-hidden accessible table — same data for screen readers (WCAG SC 1.1.1) */}
      <div className="sr-only"><table aria-label="Emissions breakdown by scope (tCO₂e)">
        <caption>Estimated carbon footprint by scope</caption>
        <thead>
          <tr>
            <th scope="col">Scope</th>
            <th scope="col">tCO₂e</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Scope 1: Direct emissions</td><td>{s1.toFixed(1)}</td></tr>
          <tr><td>Scope 2: Grid electricity</td><td>{s2.toFixed(1)}</td></tr>
          <tr><td>Scope 3: Supply chain</td><td>{s3.toFixed(1)}</td></tr>
          <tr><td>Total</td><td>{total.toFixed(1)}</td></tr>
        </tbody>
      </table></div>

      <div className="flex gap-2">
        <Button className="flex-1 gap-1.5 text-sm"><Save className="h-4 w-4" /> Save to dashboard</Button>
        <Button variant="outline" className="gap-1.5 text-sm"><Download className="h-4 w-4" /> Download PDF</Button>
      </div>
      <button onClick={onRestart} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-3 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors mx-auto">
        <RotateCcw className="h-3 w-3" /> Start over
      </button>
    </div>
  );
}
