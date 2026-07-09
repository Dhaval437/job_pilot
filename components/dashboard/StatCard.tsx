import { Card } from "@/components/ui/card";

// A trend badge ("+12%") paired with a caption, or a plain muted subtitle —
// a stat card shows one or the other, never both. Direction colors the badge:
// up is green (positive), down is red (a real drop, so we never fake green).
export type StatTrend = {
  value: string;
  caption: string;
  direction: "up" | "down";
};

type StatCardProps = {
  label: string;
  value: string;
  trend?: StatTrend;
  subtitle?: string;
};

export function StatCard({ label, value, trend, subtitle }: StatCardProps) {
  const trendClass =
    trend?.direction === "down"
      ? "bg-error/10 text-error"
      : "bg-success-lightest text-success-darker";

  return (
    <Card className="flex flex-col gap-3">
      <span className="text-sm font-medium text-text-secondary">{label}</span>
      <span className="text-3xl font-semibold leading-9 text-text-primary">
        {value}
      </span>

      {trend ? (
        <div className="flex items-center gap-2">
          <span
            className={`rounded-sm px-2 py-0.5 text-xs font-medium ${trendClass}`}
          >
            {trend.value}
          </span>
          <span className="text-xs text-text-muted">{trend.caption}</span>
        </div>
      ) : (
        <span className="text-xs text-text-muted">{subtitle}</span>
      )}
    </Card>
  );
}
