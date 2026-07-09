import { StatCard, type StatTrend } from "@/components/dashboard/StatCard";

export type DashboardStat = {
  label: string;
  value: string;
  trend?: StatTrend;
  subtitle?: string;
};

type StatsBarProps = {
  stats: DashboardStat[];
};

export function StatsBar({ stats }: StatsBarProps) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <StatCard key={stat.label} {...stat} />
      ))}
    </div>
  );
}
