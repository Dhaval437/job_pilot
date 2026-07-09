"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardTitle } from "@/components/ui/card";

export type JobsOverTimePoint = {
  day: string;
  jobs: number;
};

type JobsOverTimeChartProps = {
  data: JobsOverTimePoint[];
};

const axisTick = { fill: "var(--color-text-muted)", fontSize: 12 };

export function JobsOverTimeChart({ data }: JobsOverTimeChartProps) {
  // No data until at least one job has been found in the window.
  const isEmpty = data.every((d) => d.jobs === 0);

  return (
    <Card>
      <CardTitle className="mb-6">Jobs Found Over Time</CardTitle>
      <div className="flex h-[280px] w-full items-center justify-center">
        {isEmpty ? (
          <p className="text-sm text-text-muted">No jobs found yet.</p>
        ) : (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <defs>
              {/* Soft purple fill fading to transparent under the line. */}
              <linearGradient id="jobsOverTimeFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-accent)" stopOpacity={0.25} />
                <stop offset="100%" stopColor="var(--color-accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              strokeDasharray="4 4"
              stroke="var(--color-border)"
            />
            <XAxis
              dataKey="day"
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
              cursor={{ stroke: "var(--color-border)", strokeWidth: 1 }}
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
            <Area
              type="monotone"
              dataKey="jobs"
              name="Jobs"
              stroke="var(--color-accent)"
              strokeWidth={3}
              fill="url(#jobsOverTimeFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
