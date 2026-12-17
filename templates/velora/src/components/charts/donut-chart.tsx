'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface DonutSegment {
  name: string;
  value: number;
}

interface DonutChartProps {
  data: DonutSegment[];
  height?: number;
}

const COLORS = [
  'var(--vermillion)',
  'var(--forest)',
  'var(--ink-soft)',
  'var(--muted-foreground)',
  'var(--secondary)',
];

export function DonutChart({ data, height = 260 }: DonutChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={80}
          paddingAngle={2}
          dataKey="value"
          stroke="none"
        >
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: 'var(--card)',
            border: '1px solid var(--rule)',
            borderRadius: 8,
            fontSize: 13,
            color: 'var(--ink)',
          }}
          itemStyle={{ color: 'var(--ink)' }}
          labelStyle={{ color: 'var(--ink)' }}
        />
        <Legend
          verticalAlign="bottom"
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 12, color: 'var(--muted-foreground)' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
