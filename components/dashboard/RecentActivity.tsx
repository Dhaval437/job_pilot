import { Card, CardTitle } from "@/components/ui/card";

// Dot color maps to activity type (see ui-tokens.md "Activity Dots"):
// job found → green, company researched → blue, tailored → purple.
type ActivityDot = "accent" | "info" | "success";

export type ActivityItem = {
  id: string;
  title: string;
  timestamp: string;
  dot: ActivityDot;
};

type RecentActivityProps = {
  items: ActivityItem[];
};

const dotStyles: Record<ActivityDot, { ring: string; core: string }> = {
  accent: { ring: "bg-accent-light", core: "bg-accent" },
  info: { ring: "bg-info-light", core: "bg-info" },
  success: { ring: "bg-success-light", core: "bg-success-alt" },
};

export function RecentActivity({ items }: RecentActivityProps) {
  return (
    <Card>
      <CardTitle className="mb-6">Recent Activity</CardTitle>

      {items.length === 0 ? (
        <p className="text-sm text-text-muted">No activity yet.</p>
      ) : (
        <ul>
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            const style = dotStyles[item.dot];

            return (
              <li key={item.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full ${style.ring}`}
                  >
                    <span className={`h-2 w-2 rounded-full ${style.core}`} />
                  </span>
                  {!isLast && <span className="mt-1 w-px flex-1 bg-border" />}
                </div>

                <div className={isLast ? "" : "pb-6"}>
                  <p className="text-sm font-medium text-text-primary">
                    {item.title}
                  </p>
                  <p className="text-xs text-text-muted">{item.timestamp}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
