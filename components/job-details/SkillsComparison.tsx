import { Check, Plus } from "lucide-react";
import type { JobDetail } from "@/types";

// Required Skills vs Your Profile: matched skills (green) and missing skills (accent),
// using the Skills Badges tokens from ui-tokens.md.
export function SkillsComparison({ job }: { job: JobDetail }) {
  const matched = job.matched_skills ?? [];
  const missing = job.missing_skills ?? [];

  // Nothing to compare — hide the section entirely rather than show two empty columns.
  if (matched.length === 0 && missing.length === 0) return null;

  return (
    <section className="bg-surface border border-border rounded-2xl p-6 shadow-sm space-y-4">
      <h2 className="text-base font-semibold text-text-primary">Required Skills vs Your Profile</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-text-secondary">
            Skills You Have ({matched.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {matched.length > 0 ? (
              matched.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium bg-success-lightest text-success-foreground"
                >
                  <Check className="h-3 w-3" />
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-sm text-text-muted italic">None matched</span>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-text-secondary">
            Skills to Develop ({missing.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {missing.length > 0 ? (
              missing.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium bg-accent-muted text-accent"
                >
                  <Plus className="h-3 w-3" />
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-sm text-text-muted italic">No gaps identified</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
