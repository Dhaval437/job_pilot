# Memory — Phase 5 Dashboard (Features 14–16)

Last updated: 2026-07-09

## What was built

**Feature 14 — Dashboard Page (Full UI), Feature 15 — Stats Bar (Real Data), Feature 16 — Recent Activity (Real Data).** All in Phase 5.

- **`app/dashboard/page.tsx`** — rewritten from the placeholder into the full dashboard. Server component: auth-guards, queries `profiles.is_complete` (banner), queries the user's `jobs` for stats, queries `agent_runs` + `jobs` for the activity feed. Layout: incomplete-profile banner (conditional) → 4 stat cards → row of `RecentActivity` + `CompanyResearchChart` (`lg:grid-cols-2`) → row of `JobsOverTimeChart` (`lg:col-span-2`) + `MatchDistributionChart` (`lg:grid-cols-3`, 2:1). `max-w-[1440px] p-8 space-y-6`.
- **`components/dashboard/`** (all new): `StatCard.tsx`, `StatsBar.tsx`, `RecentActivity.tsx`, `IncompleteProfileBanner.tsx`, and three recharts client charts — `CompanyResearchChart.tsx` (blue bars), `JobsOverTimeChart.tsx` (purple monotone area + gradient), `MatchDistributionChart.tsx` (green bars).
- **Feature 15 logic** — pure `buildStats(rows, now)` in the page computes: Total Jobs Found (row count), Avg. Match Rate (rounded mean of non-null `match_score`), Companies Researched (rows with non-null `company_research`), Jobs This Week (`found_at` within 7 days). `weekTrend()` gives honest week-over-week % or `undefined` (→ subtitle fallback). `StatCard` gained a trend `direction` (up=green, down=red).
- **Feature 16 logic** — pure `buildActivity(runs, jobs)` in the page: completed `agent_runs` → "Found X jobs for [title]" (green dot), jobs with non-null `company_research` → "Researched [company]" (blue dot); merged, sorted desc by epoch ms, sliced to 8, labeled via `formatRelativeTime()`.
- Installed **recharts 3.9.2** and added it to `context/code-standards.md` approved deps.
- Updated `context/progress-tracker.md` and `context/ui-registry.md` after each feature.

## Decisions made

- **Design is source of truth over stale build-plan prose.** The build plan's Feature 14 text says "Cover Letters Generated" stat and "Resume Tailoring Activity" chart; the delivered design (`context/designs/dashboard.png`) and project scope show **Companies Researched / Jobs This Week / Company Research Activity**. Cover letters + resume tailoring are explicitly OUT of scope. Built to the design.
- **Split charts into 3 per-chart client components** instead of architecture.md's single `AnalyticsCharts.tsx` — the design interleaves Recent Activity with the research chart in one row and the bottom two sit in a 2:1 grid, so one monolith couldn't span the layout.
- **recharts colors use CSS-variable tokens** (`var(--color-info/success/accent/border/text-muted)`) passed to `fill`/`stroke`/grid — never raw hex, so it stays ui-tokens compliant.
- **Components are purely presentational; the page owns all data** (mock or real). Features 15/16 swapped the data source without touching components. Feature 17 will do the same for the charts.
- **Stats/activity computed in JS from one `.select().eq()` query each**, not multiple PostgREST `count`/operator queries — per-user volumes are small and it avoids relying on SDK filter operators (`gte`/`is`/`not`) I didn't verify. Only `.select().eq()` (+ `.order()`, `.maybeSingle()`) are confirmed working in this SDK.
- **Trend badges kept honest**: real week-over-week deltas; when no prior-week baseline exists the badge is dropped for a plain subtitle ("All time" / "Across all jobs") rather than a fake "+100%".

## Problems solved

- **Build plan vs real DB schema mismatch (Feature 16).** `agent_runs` has NO `created_at` (only `started_at`/`completed_at`); `jobs` has NO researched-at column (only `found_at`). Verified against `types/insforge.ts`. Used `completed_at ?? started_at` for runs and `found_at` as the research-time proxy.
- The real dashboard page and Navbar use `createInsForgeServerClient()` from `@/lib/insforge/server` and `insforge.auth.getCurrentUser()` / `insforge.database.from(...)` — NOT the `@insforge/ssr` + Supabase-style pattern documented in architecture.md. Follow the actual code, not the doc.

## Current state

- Features 14, 15, 16 complete. Typecheck clean except one pre-existing error: `test-unpdf.ts` (stray scratch file at repo root — see open questions). Dev server runs on **http://localhost:3000**; `/dashboard` returns 307 → `/login` unauthenticated (compiles + runs, no 500).
- **NOT visually verified while authenticated** — OAuth login can't be automated in this non-interactive session. Stats/activity render real data; charts still show mock data until Feature 17.
- Phases 1–4 done (Features 01–13). Phase 5: 14–16 done, **17 is the last remaining feature in the whole plan**.

## Next session starts with

- **Feature 17 — Analytics Charts (PostHog Data).** Wire the 3 charts to real PostHog event data for the current user: Jobs Found Over Time (`job_found` events, last 30 days, group by day), Match Score Distribution (`job_found` events, bucket `matchScore` into 50-60/60-70/70-80/80-90/90-100), Company Research Activity (`company_researched` events, last 7 days, group by day). Empty state per chart when no data. Needs a PostHog server/query client — check `lib/posthog-*` and whether server-side PostHog querying is wired (memory from Feature 13 said server-side PostHog was NOT wired; `company_researched` is fired client-side). May need the PostHog Query API + `NEXT_PUBLIC_POSTHOG_KEY`/personal API key.
- Then have the user do an authenticated pass on `/dashboard` to visually confirm 14–16 against the design.

## Open questions

- **Add `researched_at timestamptz` to `jobs`?** Feature 16 currently orders "Researched [company]" entries by `found_at` (proxy) — inaccurate if a user researches an older job. Accurate ordering needs the column + a Feature 13 research-route change to set it. Deferred; user not yet asked.
- **`test-unpdf.ts` at repo root still breaks `next build`** (`Cannot find module 'unpdf'`) — pre-existing, flagged repeatedly, not deleted. Blocks production builds. User hasn't decided.
- **Pre-existing bug:** `app/(auth)/login/page.tsx` reads `searchParams.error` synchronously; Next 16 wants `await searchParams`. Logs an error each load (page still 200). Not yet approved to fix.
- Remove now-unused `openai` package? Still installed from Feature 13.
- Feature 17 open: is server-side PostHog event querying feasible with current keys, or should charts derive from DB (`jobs.match_score`, `found_at`, `company_research`) instead? DB-derived would be simpler and consistent with 15/16 — decide before building.
