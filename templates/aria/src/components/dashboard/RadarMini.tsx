"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from "recharts";
import { useMotionPreference } from "@/hooks/use-motion-preference";

const LABELS = ["Quality", "Coherence", "Creativity", "Accuracy"];

export function RadarMini({ scores, color }: { scores: number[]; color: string }) {
  const { motionEnabled } = useMotionPreference();
  // Recharts ResponsiveContainer measures via ResizeObserver which is unavailable during SSR,
  // producing a "width(-1) and height(-1)" warning on every build. Gate chart mount on client
  // hydration. setState-in-effect is intentional here: the mount flag can only flip once the
  // browser has a DOM to measure, so no cascading render risk exists.
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe hydration gate
  useEffect(() => setMounted(true), []);

  const data = scores.map((s, i) => ({
    subject: LABELS[i] ?? `D${i + 1}`,
    value: s,
    fullMark: 10,
  }));

  // WCAG 1.1.1: charts are non-text content. We summarise the four axes as an
  // accessible label so screen readers get numerical context even though the
  // SVG has no text alternative built in.
  const summary = data
    .map((d) => `${d.subject}: ${d.value} out of ${d.fullMark}`)
    .join(", ");

  return (
    <div
      className="opacity-80"
      style={{ width: 80, height: 80 }}
      role="img"
      aria-label={`Radar chart. ${summary}.`}
    >
      {mounted && (
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
            <PolarGrid stroke="var(--radar-grid)" strokeWidth={0.5} />
            <PolarAngleAxis dataKey="subject" tick={false} />
            <Radar
              dataKey="value"
              stroke={color}
              strokeWidth={1.5}
              fill={color}
              fillOpacity={0.15}
              dot={{ r: 2, fill: color, strokeWidth: 0 }}
              isAnimationActive={motionEnabled}
            />
          </RadarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
