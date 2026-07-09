import { ExternalLink } from "lucide-react";
import type { JobDetail } from "@/types";

// Primary call to action: apply to the job on the external site (new tab).
export function JobActions({ job }: { job: JobDetail }) {
  const applyUrl = job.external_apply_url || job.source_url;
  if (!applyUrl) return null;

  return (
    <div className="flex justify-end">
      <a
        href={applyUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 rounded-md px-6 py-3 text-sm font-medium bg-accent text-accent-foreground hover:bg-accent/90 transition-colors"
      >
        Apply Now
        <ExternalLink className="h-4 w-4" />
      </a>
    </div>
  );
}
