'use client';

import { useId } from 'react';
import {
  AreaChart as RechartsArea,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface DataPoint {
  label: string;
  value: number;
}

interface AreaChartProps {
  data: DataPoint[];
  color?: string;
  height?: number;
}

export function AreaChart({ data, color = 'var(--chart-1)', height = 300 }: AreaChartProps) {
  const gradientId = useId();

  return (
    <ResponsiveContainer
      width="100%"
      height={height}
      minWidth={1}
      minHeight={1}
      initialDimension={{ width: 1, height }}
    >
      <RechartsArea data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.2} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="var(--rule)"
          strokeOpacity={0.5}
          vertical={false}
        />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
          axisLine={false}
          tickLine={false}
        />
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
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          fill={`url(#${gradientId})`}
          animationDuration={800}
          animationEasing="ease-out"
        />
      </RechartsArea>
    </ResponsiveContainer>
  );
}
