"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardTitle } from "@/components/ui/card";

export type MatchDistributionPoint = {
  range: string;
  count: number;
};

type MatchDistributionChartProps = {
  data: MatchDistributionPoint[];
};

const axisTick = { fill: "var(--color-text-muted)", fontSize: 12 };

export function MatchDistributionChart({ data }: MatchDistributionChartProps) {
  // No data until at least one scored job lands in a bucket.
  const isEmpty = data.every((d) => d.count === 0);

  return (
    <Card>
      <CardTitle className="mb-6">Match Score Distribution</CardTitle>
      <div className="flex h-[280px] w-full items-center justify-center">
        {isEmpty ? (
          <p className="text-sm text-text-muted">No scored jobs yet.</p>
        ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid
              vertical={false}
              strokeDasharray="4 4"
              stroke="var(--color-border)"
            />
            <XAxis
              dataKey="range"
              tick={axisTick}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={axisTick}
              tickLine={false}
              axisLine={false}
              // Auto-scale to real counts (small per-user volumes); whole numbers only.
              domain={[0, "auto"]}
              allowDecimals={false}
            />
            <Tooltip
              cursor={{ fill: "var(--color-surface-secondary)" }}
              contentStyle={{
                borderRadius: 8,
                border: "1px solid var(--color-border)",
                backgroundColor: "var(--color-surface)",
                color: "var(--color-text-primary)",
                fontSize: 12,
              }}
              labelStyle={{ color: "var(--color-text-secondary)" }}
              itemStyle={{ color: "var(--color-text-primary)" }}
            />
            <Bar
              dataKey="count"
              name="Jobs"
              fill="var(--color-success)"
              radius={[4, 4, 0, 0]}
              maxBarSize={48}
            />
          </BarChart>
        </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
