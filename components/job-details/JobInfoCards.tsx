import { DollarSign, MapPin, Briefcase, Calendar } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";
import type { JobDetail } from "@/types";

// Row of four compact info cards summarising key job facts.
export function JobInfoCards({ job }: { job: JobDetail }) {
  const cards: { icon: LucideIcon; label: string; value: string }[] = [
    { icon: DollarSign, label: "Salary Est.", value: job.salary || "Not listed" },
    { icon: MapPin, label: "Location", value: job.location || "Not listed" },
    { icon: Briefcase, label: "Job Type", value: job.job_type || "Not listed" },
    { icon: Calendar, label: "Date Found", value: formatRelativeTime(job.found_at) },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(({ icon: Icon, label, value }) => (
        <div key={label} className="bg-surface border border-border rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-2 text-text-secondary mb-2">
            <Icon className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
          </div>
          <p className="text-sm font-medium text-text-primary truncate" title={value}>
            {value}
          </p>
        </div>
      ))}
    </div>
  );
}
