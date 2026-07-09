import { redirect } from "next/navigation";

import { Navbar } from "@/components/layout/Navbar";
import { IncompleteProfileBanner } from "@/components/dashboard/IncompleteProfileBanner";
import { StatsBar, type DashboardStat } from "@/components/dashboard/StatsBar";
import {
  RecentActivity,
  type ActivityItem,
} from "@/components/dashboard/RecentActivity";
import {
  CompanyResearchChart,
  type CompanyResearchPoint,
} from "@/components/dashboard/CompanyResearchChart";
import {
  JobsOverTimeChart,
  type JobsOverTimePoint,
} from "@/components/dashboard/JobsOverTimeChart";
import {
  MatchDistributionChart,
  type MatchDistributionPoint,
} from "@/components/dashboard/MatchDistributionChart";
import type { StatTrend } from "@/components/dashboard/StatCard";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { formatRelativeTime } from "@/lib/utils";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// Minimal shape we read per job to compute the stat cards.
type JobStatRow = {
  match_score: number | null;
  company_research: unknown;
  found_at: string | null;
};

// Week-over-week % change, or undefined when there's no prior-week baseline to
// compare against (avoids dividing by zero and showing a meaningless "+100%").
function weekTrend(current: number, previous: number): StatTrend | undefined {
  if (previous <= 0) return undefined;
  const delta = Math.round(((current - previous) / previous) * 100);
  return {
    value: `${delta >= 0 ? "+" : ""}${delta}%`,
    caption: "vs last week",
    direction: delta >= 0 ? "up" : "down",
  };
}

function average(scores: number[]): number {
  if (scores.length === 0) return 0;
  return Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length);
}

function buildStats(rows: JobStatRow[], now: number): DashboardStat[] {
  const scored = rows
    .map((r) => r.match_score)
    .filter((s): s is number => typeof s === "number");

  const isThisWeek = (r: JobStatRow): boolean =>
    r.found_at !== null && now - new Date(r.found_at).getTime() < WEEK_MS;
  const isLastWeek = (r: JobStatRow): boolean => {
    if (r.found_at === null) return false;
    const age = now - new Date(r.found_at).getTime();
    return age >= WEEK_MS && age < 2 * WEEK_MS;
  };

  const thisWeek = rows.filter(isThisWeek);
  const lastWeek = rows.filter(isLastWeek);

  const scoresIn = (subset: JobStatRow[]): number[] =>
    subset
      .map((r) => r.match_score)
      .filter((s): s is number => typeof s === "number");

  const researched = rows.filter(
    (r) => r.company_research !== null && r.company_research !== undefined,
  ).length;

  const totalTrend = weekTrend(thisWeek.length, lastWeek.length);
  const matchTrend = weekTrend(
    average(scoresIn(thisWeek)),
    average(scoresIn(lastWeek)),
  );

  return [
    {
      label: "Total Jobs Found",
      value: String(rows.length),
      trend: totalTrend,
      subtitle: totalTrend ? undefined : "All time",
    },
    {
      label: "Avg. Match Rate",
      value: `${average(scored)}%`,
      trend: matchTrend,
      subtitle: matchTrend ? undefined : "Across all jobs",
    },
    {
      label: "Companies Researched",
      value: String(researched),
      subtitle: "Total researched",
    },
    {
      label: "Jobs This Week",
      value: String(thisWeek.length),
      subtitle: "New this week",
    },
  ];
}

// Recent Activity merges two real sources with no shared timestamp column:
// completed search runs (agent_runs.completed_at) and researched jobs. jobs has
// no researched-at column, so found_at is the best available proxy for when a
// company was researched (research usually happens soon after a job is found).
type RunRow = {
  id: string;
  status: string;
  job_title_searched: string | null;
  jobs_found: number | null;
  completed_at: string | null;
  started_at: string | null;
};

type ResearchJobRow = {
  id: string;
  company: string | null;
  company_research: unknown;
  found_at: string | null;
};

function toMs(iso: string | null): number {
  if (!iso) return 0;
  const t = new Date(iso).getTime();
  return Number.isNaN(t) ? 0 : t;
}

function buildActivity(runs: RunRow[], jobs: ResearchJobRow[]): ActivityItem[] {
  const runItems = runs
    .filter((r) => r.status === "completed")
    .map((r) => {
      const ts = r.completed_at ?? r.started_at;
      return {
        id: `run-${r.id}`,
        title: `Found ${r.jobs_found ?? 0} jobs for ${
          r.job_title_searched ?? "your search"
        }`,
        timestamp: formatRelativeTime(ts),
        dot: "success" as const,
        sortKey: toMs(ts),
      };
    });

  const researchItems = jobs
    .filter(
      (j) => j.company_research !== null && j.company_research !== undefined,
    )
    .map((j) => ({
      id: `job-${j.id}`,
      title: `Researched ${j.company ?? "a company"}`,
      timestamp: formatRelativeTime(j.found_at),
      dot: "info" as const,
      sortKey: toMs(j.found_at),
    }));

  return [...runItems, ...researchItems]
    .sort((a, b) => b.sortKey - a.sortKey)
    .slice(0, 8)
    .map((i) => ({
      id: i.id,
      title: i.title,
      timestamp: i.timestamp,
      dot: i.dot,
    }));
}

// --- Feature 17: analytics charts derived from real per-user job rows ---
// PostHog querying is infeasible here (no personal API key, and job_found is
// never captured), so the three charts read from the DB like Features 15/16.

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Build the last 7 calendar days (oldest → newest) as day-start epochs plus a
// weekday label, so the two time-series charts always render a full Mon–Sun row.
function lastSevenDays(now: number): { label: string; start: number }[] {
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const todayStart = startOfToday.getTime();

  return Array.from({ length: 7 }, (_, i) => {
    const start = todayStart - (6 - i) * DAY_MS;
    return { label: WEEKDAY_LABELS[new Date(start).getDay()], start };
  });
}

// Count rows falling on each of the last 7 days by their `found_at` date.
function countByDay(
  rows: JobStatRow[],
  now: number,
  include: (r: JobStatRow) => boolean,
): { day: string; count: number }[] {
  const days = lastSevenDays(now);

  return days.map(({ label, start }) => {
    const end = start + DAY_MS;
    const count = rows.filter((r) => {
      if (!include(r) || r.found_at === null) return false;
      const t = new Date(r.found_at).getTime();
      return !Number.isNaN(t) && t >= start && t < end;
    }).length;
    return { day: label, count };
  });
}

function buildJobsOverTime(rows: JobStatRow[], now: number): JobsOverTimePoint[] {
  // Every job counts toward "jobs found", regardless of score/research state.
  return countByDay(rows, now, () => true).map(({ day, count }) => ({
    day,
    jobs: count,
  }));
}

function buildCompanyResearch(
  rows: JobStatRow[],
  now: number,
): CompanyResearchPoint[] {
  // Only rows with a saved dossier; `found_at` proxies research time (no
  // researched_at column — same proxy Feature 16 uses).
  return countByDay(
    rows,
    now,
    (r) => r.company_research !== null && r.company_research !== undefined,
  );
}

// Fixed 10-point buckets from the match threshold (50) up to 100. Scores below
// 50 are dropped (no bucket in the design); 100 folds into the top bucket.
const MATCH_BUCKETS: { range: string; min: number; max: number }[] = [
  { range: "50-60%", min: 50, max: 60 },
  { range: "60-70%", min: 60, max: 70 },
  { range: "70-80%", min: 70, max: 80 },
  { range: "80-90%", min: 80, max: 90 },
  { range: "90-100%", min: 90, max: 100 },
];

function buildMatchDistribution(rows: JobStatRow[]): MatchDistributionPoint[] {
  return MATCH_BUCKETS.map(({ range, min, max }) => {
    const count = rows.filter((r) => {
      const s = r.match_score;
      if (typeof s !== "number") return false;
      // Top bucket is inclusive of 100; the rest are [min, max).
      return max === 100 ? s >= min && s <= max : s >= min && s < max;
    }).length;
    return { range, count };
  });
}

export default async function DashboardPage() {
  const insforge = await createInsForgeServerClient();
  const {
    data: { user },
  } = await insforge.auth.getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await insforge.database
    .from("profiles")
    .select("is_complete")
    .eq("id", user.id)
    .maybeSingle();

  const profileComplete = profile?.is_complete === true;

  const { data: jobRows } = await insforge.database
    .from("jobs")
    .select("match_score, company_research, found_at")
    .eq("user_id", user.id);

  // The SDK types select() rows loosely; assert the narrow shape we selected.
  const jobs = (jobRows as JobStatRow[]) ?? [];
  const now = Date.now();

  const stats = buildStats(jobs, now);

  // Feature 17: the three analytics charts derive from the same job rows.
  const jobsOverTime = buildJobsOverTime(jobs, now);
  const matchDistribution = buildMatchDistribution(jobs);
  const companyResearch = buildCompanyResearch(jobs, now);

  const { data: runRows } = await insforge.database
    .from("agent_runs")
    .select("id, status, job_title_searched, jobs_found, completed_at, started_at")
    .eq("user_id", user.id);

  const { data: researchRows } = await insforge.database
    .from("jobs")
    .select("id, company, company_research, found_at")
    .eq("user_id", user.id);

  const activity = buildActivity(
    (runRows as RunRow[]) ?? [],
    (researchRows as ResearchJobRow[]) ?? [],
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-6 p-8">
        {!profileComplete && <IncompleteProfileBanner />}

        <StatsBar stats={stats} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <RecentActivity items={activity} />
          <CompanyResearchChart data={companyResearch} />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <JobsOverTimeChart data={jobsOverTime} />
          </div>
          <MatchDistributionChart data={matchDistribution} />
        </div>
      </main>
    </div>
  );
}
