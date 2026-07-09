import Link from "next/link";
import { ArrowLeft, Building2, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { JobDetail } from "@/types";

// Job header: back link, company logo placeholder, title + company, match-score badge,
// and an external "View Job Post" link. Purely presentational (server-rendered).
export function JobDetailHeader({ job }: { job: JobDetail }) {
  const score = job.match_score ?? 0;
  // Prefer the direct apply link; fall back to the original source URL.
  const postUrl = job.external_apply_url || job.source_url;

  // Match-band badge variant, following ui-tokens match-score color ranges.
  const scoreVariant = score >= 80 ? "success" : score >= 60 ? "default" : "warning";

  return (
    <div className="space-y-4">
      <Link
        href="/find-jobs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Jobs
      </Link>

      <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-xl bg-surface-secondary border border-border flex items-center justify-center shrink-0">
            <Building2 className="h-6 w-6 text-text-secondary" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-text-primary leading-tight tracking-tight">
              {job.title ?? "Untitled Role"}
            </h1>
            <p className="text-sm text-text-secondary">{job.company ?? "Unknown company"}</p>
            <div className="pt-1">
              <Badge variant={scoreVariant}>{score}% Match</Badge>
            </div>
          </div>
        </div>

        {postUrl && (
          <a
            href={postUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium bg-surface border border-border text-text-primary hover:bg-surface-secondary transition-colors shrink-0"
          >
            <ExternalLink className="h-4 w-4" />
            View Job Post
          </a>
        )}
      </div>
    </div>
  );
}
