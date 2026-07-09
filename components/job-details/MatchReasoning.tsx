import { Sparkles } from "lucide-react";
import type { JobDetail } from "@/types";

// AI Match Reasoning: the GPT/Gemini explanation of why this job fits the user.
export function MatchReasoning({ job }: { job: JobDetail }) {
  return (
    <section className="bg-surface border border-border rounded-2xl p-6 shadow-sm space-y-3">
      <div className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-lg bg-accent-muted flex items-center justify-center">
          <Sparkles className="h-4 w-4 text-accent" />
        </div>
        <h2 className="text-base font-semibold text-text-primary">AI Match Reasoning</h2>
      </div>
      {job.match_reason ? (
        <p className="text-sm text-text-secondary leading-relaxed">{job.match_reason}</p>
      ) : (
        <p className="text-sm text-text-muted italic">
          No match reasoning was recorded for this job.
        </p>
      )}
    </section>
  );
}
