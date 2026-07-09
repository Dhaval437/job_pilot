"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { usePostHog } from "posthog-js/react";
import { Search, Building2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { JobDetail, CompanyResearch } from "@/types";

// A labeled tag list for dossier fields like tech stack.
function TagList({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <span
          key={i}
          className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium bg-surface-secondary text-text-secondary"
        >
          {item}
        </span>
      ))}
    </div>
  );
}

// A labeled bullet list for dossier fields like culture, edge, questions.
function DossierList({ title, items }: { title: string; items: string[] }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
      <ul className="space-y-1.5">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm text-text-secondary leading-relaxed">
            <span className="mt-2 h-1 w-1 rounded-full bg-text-muted shrink-0" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Company Research card. In Feature 12 the research agent does not exist yet, so the
// button is present but inert — Feature 13 wires it to /api/agent/research. If a dossier
// already exists on the job, it is rendered defensively so no work is lost.
export function CompanyResearchCard({ job }: { job: JobDetail }) {
  const dossier = job.company_research as CompanyResearch | null;
  const [isResearching, setIsResearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const router = useRouter();
  const posthog = usePostHog();

  const handleResearch = async (): Promise<void> => {
    setIsResearching(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/agent/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: job.id }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to research this company.");
      }
      posthog?.capture("company_researched", {
        jobId: job.id,
        company: job.company,
      });
      // Re-run the server component so the freshly-saved dossier renders.
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsResearching(false);
    }
  };

  return (
    <section className="bg-surface border border-border rounded-2xl p-6 shadow-sm space-y-4">
      <div className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-lg bg-info-lightest flex items-center justify-center">
          <Building2 className="h-4 w-4 text-info-foreground" />
        </div>
        <h2 className="text-base font-semibold text-text-primary">Company Research</h2>
      </div>

      {dossier ? (
        <div className="space-y-5">
          {dossier.companyOverview && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-text-primary">Company Overview</h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                {dossier.companyOverview}
              </p>
            </div>
          )}
          {dossier.techStack?.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-text-primary">Tech Stack</h3>
              <TagList items={dossier.techStack} />
            </div>
          )}
          <DossierList title="Culture" items={dossier.culture} />
          {dossier.whyThisRole && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-text-primary">Why This Role</h3>
              <p className="text-sm text-text-secondary leading-relaxed">{dossier.whyThisRole}</p>
            </div>
          )}
          <DossierList title="Your Edge" items={dossier.yourEdge} />
          <DossierList title="Gaps to Address" items={dossier.gapsToAddress} />
          <DossierList title="Smart Questions" items={dossier.smartQuestions} />
          <DossierList title="Interview Prep" items={dossier.interviewPrep} />
          {dossier.sources?.length > 0 && (
            <p className="text-xs text-text-muted">Sources: {dossier.sources.join(", ")}</p>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center text-center gap-3 py-8">
          <div className="h-12 w-12 rounded-full bg-surface-secondary flex items-center justify-center">
            <Search className="h-5 w-5 text-text-muted" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-text-primary">
              {isResearching ? "Researching the company..." : "No research yet"}
            </p>
            <p className="text-xs text-text-secondary max-w-sm">
              {isResearching
                ? "Browsing the company's website and building your tailored dossier. This can take up to a minute."
                : "Run the research agent to build a company dossier — overview, tech stack, culture, and tailored interview prep for this role."}
            </p>
          </div>
          <Button variant="primary" onClick={handleResearch} disabled={isResearching}>
            {isResearching ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Researching...
              </>
            ) : (
              <>
                <Search className="h-4 w-4 mr-2" />
                Research Company
              </>
            )}
          </Button>
          {errorMsg && (
            <p className="text-xs text-error font-medium max-w-sm">{errorMsg}</p>
          )}
        </div>
      )}
    </section>
  );
}
