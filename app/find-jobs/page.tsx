import { Navbar } from "@/components/layout/Navbar";
import { FindJobsClient } from "@/components/find-jobs/FindJobsClient";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { redirect } from "next/navigation";

// Server component: authenticate the user and load their real, previously-found jobs
// so the client renders live data instead of placeholder rows. router.refresh() on the
// client re-runs this after a new search, pulling in the freshly-inserted jobs.
export default async function FindJobsPage() {
  const insforge = await createInsForgeServerClient();
  const { data: { user } } = await insforge.auth.getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch this user's jobs, best matches first. RLS scopes rows to the current user,
  // but we filter by user_id explicitly for clarity/safety.
  const { data: jobs } = await insforge.database
    .from("jobs")
    .select(
      "id, title, company, location, salary, job_type, source, match_score, external_apply_url, source_url, found_at"
    )
    .eq("user_id", user.id)
    .order("match_score", { ascending: false });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 w-full max-w-[1440px] mx-auto p-8">
        <FindJobsClient initialJobs={jobs ?? []} />
      </main>
    </div>
  );
}
