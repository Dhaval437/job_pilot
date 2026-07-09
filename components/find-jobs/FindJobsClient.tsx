"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, ChevronLeft, ChevronRight, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

// Shape of a job row loaded from the database (subset selected in page.tsx).
export type JobRow = {
  id: string;
  title: string | null;
  company: string | null;
  location: string | null;
  salary: string | null;
  job_type: string | null;
  source: string;
  match_score: number | null;
  external_apply_url: string | null;
  source_url: string | null;
  found_at: string | null;
};

// Convert an ISO timestamp into a compact "x ago" label for the Date Found column.
function formatRelativeTime(iso: string | null): string {
  if (!iso) return "—";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "—";
  const diffMs = Date.now() - then;
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export function FindJobsClient({ initialJobs }: { initialJobs: JobRow[] }) {
  const [isSearching, setIsSearching] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [matchFilter, setMatchFilter] = useState<"all" | "high" | "low">("all");
  const [sortBy, setSortBy] = useState<"score_desc" | "newest" | "oldest">("score_desc");
  const router = useRouter();

  // Filter (by text + match band) then sort the real jobs entirely client-side.
  const filteredJobs = initialJobs
    .filter((job) => {
      const q = searchQuery.toLowerCase();
      const matchesText =
        (job.company ?? "").toLowerCase().includes(q) ||
        (job.title ?? "").toLowerCase().includes(q);
      const score = job.match_score ?? 0;
      const matchesBand =
        matchFilter === "all" ||
        (matchFilter === "high" && score >= 80) ||
        (matchFilter === "low" && score < 80);
      return matchesText && matchesBand;
    })
    .sort((a, b) => {
      if (sortBy === "score_desc") return (b.match_score ?? 0) - (a.match_score ?? 0);
      const aTime = a.found_at ? new Date(a.found_at).getTime() : 0;
      const bTime = b.found_at ? new Date(b.found_at).getTime() : 0;
      return sortBy === "newest" ? bTime - aTime : aTime - bTime;
    });

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearching(true);
    setShowSuccess(false);
    setErrorMsg("");
    
    try {
      const res = await fetch("/api/agent/find", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobTitle, location })
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Failed to search for jobs");
      }
      
      // Prefer the server's message (it notes when AI scoring was skipped); fall back
      // to a generic line if none was provided.
      setSuccessMsg(
        data.message ||
          `Found ${data.count} jobs and analyzed them against your profile.`
      );
      setShowSuccess(true);
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsSearching(false);
    }
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return "bg-success"; // Green
    if (score >= 60) return "bg-info"; // Blue
    return "bg-warning"; // Orange
  };

  return (
    <div className="space-y-6">
      {/* Search Controls Card */}
      <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
        <h2 className="text-base font-semibold text-text-primary mb-4">Find Jobs</h2>
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1 space-y-2 w-full">
            <Label htmlFor="job-title">Job Title</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
              <Input
                id="job-title"
                placeholder="Frontend Engineer"
                className="pl-9 w-full"
                required
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
              />
            </div>
          </div>
          <div className="flex-1 space-y-2 w-full">
            <Label htmlFor="location">Location</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
              <Input
                id="location"
                placeholder="Remote, New York..."
                className="pl-9 w-full"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>
          <Button
            type="submit"
            disabled={isSearching}
            className="w-full sm:w-auto bg-accent text-accent-foreground hover:bg-accent/90 shrink-0"
          >
            {isSearching ? (
              <span className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Searching...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                Find Jobs
              </span>
            )}
          </Button>
        </form>

        {errorMsg && (
          <div className="mt-6 p-4 bg-error/10 border border-error/20 rounded-md flex items-center text-sm text-error font-medium">
            {errorMsg}
          </div>
        )}

        {showSuccess && (
          <div className="mt-6 p-4 bg-success-lightest border border-success/20 rounded-md flex items-center text-sm text-success-foreground font-medium">
            {successMsg} Refreshing data...
          </div>
        )}
      </div>

      {/* Job List Section */}
      <div className="space-y-4">
        {/* Filter Bar */}
        <div className="bg-surface border border-border rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
            <Input
              placeholder="Filter by company or role..."
              className="pl-9 bg-surface w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            {/* Using native select with similar styling to match rules */}
            <select
              value={matchFilter}
              onChange={(e) => setMatchFilter(e.target.value as "all" | "high" | "low")}
              className="h-10 px-3 py-2 bg-surface border border-border rounded-md text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent w-full sm:w-auto appearance-none cursor-pointer"
            >
              <option value="all">All Matches</option>
              <option value="high">High Match (80%+)</option>
              <option value="low">Low Match (&lt;80%)</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "score_desc" | "newest" | "oldest")}
              className="h-10 px-3 py-2 bg-surface border border-border rounded-md text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent w-full sm:w-auto appearance-none cursor-pointer"
            >
              <option value="score_desc">Match Score (High-Low)</option>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        {/* Jobs Table Wrapper */}
        <div className="bg-surface border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col">
          <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-surface-secondary">
                <th className="px-6 py-4 text-xs font-medium uppercase text-text-secondary whitespace-nowrap">
                  Company
                </th>
                <th className="px-6 py-4 text-xs font-medium uppercase text-text-secondary whitespace-nowrap">
                  Role
                </th>
                <th className="px-6 py-4 text-xs font-medium uppercase text-text-secondary whitespace-nowrap">
                  Match Score
                </th>
                <th className="px-6 py-4 text-xs font-medium uppercase text-text-secondary whitespace-nowrap">
                  Salary Est.
                </th>
                <th className="px-6 py-4 text-xs font-medium uppercase text-text-secondary whitespace-nowrap">
                  Source
                </th>
                <th className="px-6 py-4 text-xs font-medium uppercase text-text-secondary whitespace-nowrap">
                  Date Found
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredJobs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Briefcase className="h-8 w-8 text-text-muted" />
                      <p className="text-sm font-medium text-text-primary">
                        {initialJobs.length === 0 ? "No jobs yet" : "No jobs match your filters"}
                      </p>
                      <p className="text-xs text-text-secondary max-w-sm">
                        {initialJobs.length === 0
                          ? "Run a search above to find real jobs matched against your profile."
                          : "Try clearing the filter or search text to see more results."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredJobs.map((job) => {
                  const score = job.match_score ?? 0;
                  return (
                    <tr
                      key={job.id}
                      onClick={() => router.push(`/find-jobs/${job.id}`)}
                      className="hover:bg-surface-secondary transition-colors group cursor-pointer"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-md bg-surface-secondary border border-border flex items-center justify-center shrink-0">
                            <Briefcase className="h-4 w-4 text-text-secondary" />
                          </div>
                          <span className="text-sm font-medium text-text-primary">{job.company ?? "—"}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-text-primary whitespace-nowrap">
                        {job.title ?? "—"}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-text-primary w-9">{score}%</span>
                          <div className="w-24 h-1.5 rounded-full bg-border overflow-hidden">
                            <div
                              className={`h-full rounded-full ${getMatchScoreColor(score)}`}
                              style={{ width: `${score}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-text-secondary whitespace-nowrap">
                        {job.salary ?? "—"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={job.source === "search" ? "success" : "default"}>
                          {job.source === "search" ? "Search" : "URL"}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-text-secondary whitespace-nowrap">
                        {formatRelativeTime(job.found_at)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Result count footer. All matching jobs render on one page for now,
            so pagination controls are disabled until server-side paging exists. */}
        <div className="p-4 border-t border-border flex items-center justify-between">
          <p className="text-xs text-text-secondary">
            Showing <span className="font-medium text-text-primary">{filteredJobs.length}</span> of{" "}
            <span className="font-medium text-text-primary">{initialJobs.length}</span> results
          </p>
          <div className="flex items-center gap-1">
            <Button variant="ghost" className="h-8 px-2 text-text-secondary" disabled>
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            <Button variant="ghost" className="h-8 w-8 p-0 bg-surface-secondary text-text-primary font-medium" disabled>1</Button>
            <Button variant="ghost" className="h-8 px-2 text-text-secondary" disabled>
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
