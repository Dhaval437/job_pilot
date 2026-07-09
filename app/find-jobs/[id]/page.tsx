import { Navbar } from "@/components/layout/Navbar";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { JobDetailHeader } from "@/components/job-details/JobDetailHeader";
import { JobInfoCards } from "@/components/job-details/JobInfoCards";
import { MatchReasoning } from "@/components/job-details/MatchReasoning";
import { SkillsComparison } from "@/components/job-details/SkillsComparison";
import { JobDescription } from "@/components/job-details/JobDescription";
import { CompanyResearchCard } from "@/components/job-details/CompanyResearchCard";
import { JobActions } from "@/components/job-details/JobActions";
import type { JobDetail } from "@/types";
import { notFound, redirect } from "next/navigation";

// Server component: authenticate the user, load one saved job by id (scoped to the
// current user), and render its full detail view. Job data was already stored during
// Phase 3 discovery, so all sections render real data — only company research is empty
// until the Feature 13 agent fills it.
export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const insforge = await createInsForgeServerClient();
  const {
    data: { user },
  } = await insforge.auth.getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch the single job. RLS scopes rows to the current user; we also filter by
  // user_id explicitly so another user's id resolves to not-found rather than an error.
  const { data: job } = await insforge.database
    .from("jobs")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!job) {
    notFound();
  }

  const detail = job as JobDetail;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 w-full max-w-[1024px] mx-auto p-8 space-y-6">
        <JobDetailHeader job={detail} />
        <JobInfoCards job={detail} />
        <MatchReasoning job={detail} />
        <SkillsComparison job={detail} />
        <JobDescription job={detail} />
        <CompanyResearchCard job={detail} />
        <JobActions job={detail} />
      </main>
    </div>
  );
}
