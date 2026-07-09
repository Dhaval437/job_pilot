# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** Phase 5 — Dashboard
**Last completed:** 17 Analytics Charts — Real Data (DB-derived)
**Next:** — All features complete. Remaining: authenticated visual pass on `/dashboard`; open items in memory.md (test-unpdf.ts, researched_at column, login searchParams await).

---

## Progress

### Phase 1 — Foundation

- [x] 01 Homepage
- [x] 02 Auth
- [x] 03 PostHog Initialization
- [x] 04 Database Schema

### Phase 2 — Profile Page

- [x] 05 Profile Page — Full UI
- [x] 06 Profile Save Logic
- [x] 07 AI Profile Extraction from Resume
- [x] 08 Resume PDF Generation from Profile

### Phase 3 — Find Jobs Page

- [x] 09 Find Jobs Page — Full UI
- [x] 10 JSearch Job Discovery
- [x] 11 Filter + Sort + Pagination

### Phase 4 — Job Details Page

- [x] 12 Job Details Page — Full UI
- [x] 13 Company Research Agent

### Phase 5 — Dashboard

- [x] 14 Dashboard Page — Full UI
- [x] 15 Stats Bar — Real Data
- [x] 16 Recent Activity — Real Data
- [x] 17 Analytics Charts — Real Data (DB-derived, not PostHog — see decision below)

---

## Decisions Made During Build

- **Feature 07:** Used Gemini 2.5 Flash with inline PDF (base64) + structured JSON response schema instead of pdf-parse + GPT-4o. Gemini natively reads PDFs — no text extraction step needed.
- **Feature 07:** Build plan said pdf-parse for text extraction — replaced with Gemini's native PDF understanding via inlineData. Simpler, more accurate.
- **Feature 07:** ProfileForm rewritten to be fully controlled (all `value` + `onChange`, no `defaultValue`) so AI extraction updates every field instantly.
- **Feature 07:** Upload action deletes existing file before re-upload since InsForge SDK `.upload()` doesn't support upsert.
- **Feature 07:** Both `data.url` and `data.key` saved from upload response per InsForge SDK docs. Download uses stored key.
- **Feature 07:** Auto-extraction triggers immediately after successful upload — user doesn't need to click "Extract from Resume" manually.
- **Feature 07:** Free tier Gemini quota is tight (20 req/day for 2.5-flash, 0 for 2.0-flash). May need paid key for production.
- **Feature 08:** Generated PDFs dynamically on the server using `@react-pdf/renderer`.
- **Feature 08:** Resolved Supabase Storage upload "Size is required" errors by wrapping Node `Buffer` objects in Web API `File` objects before calling `.upload()`.
- **Feature 08:** Kept the `resumes` storage bucket private for security. Instead of exposing `getPublicUrl()`, implemented a secure server-side download API route (`/api/resume/download`) that streams the file to the client with `Content-Disposition: attachment`.
- **Feature 08:** Fixed profile completion percentage bugs by robustly checking if default array rows (like empty Work Experience fields) actually contain valid text before counting them as filled.
- **Feature 09:** Built the Find Jobs page UI using mock data. Separated the filter bar into its own dedicated card above the jobs table to match the design cleanly.
- **Feature 09:** Implemented basic client-side filtering for the mock jobs list so the search input is interactive even before Phase 10 API integration.
- **Feature 10:** RapidAPI retired JSearch's `/search` endpoint (gateway returns 404 "Endpoint '/search' does not exist"). Switched to `/search-v2`; response now nests listings under `data.jobs` instead of a flat `data` array.
- **Feature 10:** Replaced the mock jobs table with real data — `find-jobs/page.tsx` (server) fetches the user's jobs from the DB and passes them to `FindJobsClient`; `router.refresh()` after a search reloads them.
- **Feature 10:** AI scoring is best-effort. A missing `GEMINI_API_KEY` or a quota/rate-limit (429 `RESOURCE_EXHAUSTED`) no longer fails the whole search — jobs are saved with a neutral fallback score (50) and the UI shows an honest "AI scoring skipped" message instead of the raw Google error blob.
- **Feature 10:** Bug fix — `jobs.match_score` is `INTEGER` but Gemini sometimes returns a float (e.g. `85.5`), which Postgres rejects and fails the entire batch insert ("Failed to save jobs to database"). Now `match_score` is rounded + clamped to 0–100 and skills coerced to string arrays before insert. Insert errors now surface the real Postgres message.
- **Feature 11:** Wired the match-band filter (All / High 80%+ / Low <80%) and sort (Match Score / Newest / Oldest) dropdowns to real client-side state over the DB jobs; added a proper empty state. Pagination is display-only for now (all results render on one page) — real server-side paging deferred.
- **Feature 12:** Built the Job Details page at `app/find-jobs/[id]/page.tsx` as a server component that loads one job by id (scoped to `user_id`, `notFound()` on miss) and renders presentational sections in `components/job-details/` (`JobDetailHeader`, `JobInfoCards`, `MatchReasoning`, `SkillsComparison`, `JobDescription`, `JobActions`). Only `CompanyResearchCard` is a `"use client"` island.
- **Feature 12:** Job Description renders the structured fields we already store (`about_role` + `responsibilities`/`requirements`/`nice_to_have`/`benefits` + `about_company`) — there is no single raw description column.
- **Feature 12:** Company Research card is empty-state only per build plan; the *Research Company* button is present but disabled (agent lands in Feature 13). The card renders the full 9-field dossier defensively if `company_research` is already non-null.
- **Feature 12:** Skill badges follow ui-tokens (matched = `bg-success-lightest`/`text-success-foreground`, missing = `bg-accent-muted`/`text-accent`), overriding the build plan's "red/orange" wording so the design system stays consistent.
- **Feature 12:** Find Jobs table rows now navigate to `/find-jobs/[id]` on click (was: open external apply link). The external apply link moved to the detail page's *View Job Post* / *Apply Now* buttons.
- **Feature 12:** Extracted the shared `formatRelativeTime` helper into `lib/utils.ts` (also added `matchScoreBarClass`); added `types/index.ts` with `JobDetail` and the `CompanyResearch` dossier type.
- **Feature 13:** Built the Company Research Agent as `POST /api/agent/research` (logic inline in the route, matching how `find/route.ts` is structured — no `agent/` folder). Takes `{ jobId }`, loads the job + profile, runs a Browserbase + Stagehand crawl, synthesizes a 9-field dossier with GPT-4o, saves it to `jobs.company_research`, returns it. `lib/stagehand.ts` holds the session init helper.
- **Feature 13:** Installed `@browserbasehq/stagehand@3.6.0` (bundles `@browserbasehq/sdk`) + `openai`. **Stagehand v3 has a different API** from the v2 snippets in architecture.md / library-docs.md: constructor uses `model: { modelName: "gpt-4o", apiKey }` + `browserbaseSessionCreateParams`, navigation is `stagehand.context.newPage(url)` / `page.goto(url, { timeoutMs })` / `page.waitForLoadState(state, timeoutMs)`, and `extract(instruction, zodSchema)` returns the inferred type. Verified against installed `.d.ts` files, not training data.
- **Feature 13:** Set `maxDuration = 300` on the route — the doc claims Browserbase runs independently, but the route awaits the crawl synchronously, so the serverless function must stay alive. Noted that Vercel Hobby caps at 60s → crawl times out → graceful fallback.
- **Feature 13:** Graceful degradation per the invariant "always return a dossier": missing Browserbase keys or any crawl failure → synthesize from job + profile alone (research passed as null). Missing `GEMINI_API_KEY` is the one hard failure (can't synthesize) → returns 500. A Gemini quota/429 during synthesis returns an actionable 429 message, not a generic 500. Homepage URL derived by following the apply-link redirect and stripping to root domain, with a job-board denylist + company-name fallback.
- **Feature 13 (revised):** Switched the research agent OFF OpenAI/GPT-4o and onto **Gemini** — the funded OpenAI account returned 429 (no quota), while the rest of the app already runs on the funded `GEMINI_API_KEY`. Stagehand extraction now uses `google/gemini-2.5-flash` (apiKey passed via model config → AI SDK Google provider); synthesis uses `@google/genai` `gemini-2.5-flash` with a `responseSchema` (mirrors the find route). `openai` package is now unused but left installed. Browserbase is still the browser.
- **Feature 13:** Wired the previously-disabled *Research Company* button in `CompanyResearchCard.tsx` — POSTs to the route, shows a loading state, `router.refresh()` on success to render the saved dossier, error message on failure, and fires the `company_researched` PostHog event **client-side** (via `usePostHog`) since server-side PostHog isn't wired.
- **Feature 14:** Built the full dashboard UI on mock data in `app/dashboard/page.tsx` (server component). Components in `components/dashboard/`: `StatCard` + `StatsBar` (4 stat cards), `RecentActivity` (timeline with colored dots), and three recharts client charts — `CompanyResearchChart` (blue bars), `JobsOverTimeChart` (purple monotone area with gradient fill), `MatchDistributionChart` (green bars). `IncompleteProfileBanner` renders only when `profiles.is_complete` is false (real query), so it's hidden in the design's complete-profile state.
- **Feature 14:** Followed the delivered design (`context/designs/dashboard.png`) as the source of truth over the build-plan prose, which was stale: the design's four stats are **Total Jobs Found / Avg. Match Rate / Companies Researched / Jobs This Week** (build plan said "Cover Letters Generated"), and the top-right chart is **Company Research Activity** (build plan said "Resume Tailoring Activity"). Cover letters / resume tailoring are explicitly out of scope per project-overview.
- **Feature 15:** Wired the four stat cards to real per-user DB data in `app/dashboard/page.tsx`. One `.select("match_score, company_research, found_at").eq("user_id", …)` query loads the user's jobs and a pure `buildStats()` computes all four in JS (per-user volumes are small; avoids multiple count round-trips and unverified PostgREST operators): Total Jobs Found = row count, Avg. Match Rate = rounded mean of non-null `match_score`, Companies Researched = rows where `company_research` is non-null, Jobs This Week = rows with `found_at` in the last 7 days.
- **Feature 16:** Wired Recent Activity to real data in `app/dashboard/page.tsx`. Two `.eq("user_id", …)` queries (all `agent_runs`, and `jobs` with `id, company, company_research, found_at`), merged by a pure `buildActivity()`: completed runs → "Found X jobs for [title]" (green/`success` dot, timestamp `completed_at ?? started_at`); jobs with non-null `company_research` → "Researched [company]" (blue/`info` dot). Combined, sorted by epoch ms desc, sliced to 8; `formatRelativeTime()` renders the "x ago" label; empty feed already handled by `RecentActivity`'s "No activity yet." state. No component change needed — the Feature 14 component was already prop-driven.
- **Feature 16 — schema limitation flagged:** `agent_runs` has **no `created_at`** (build plan said sort by created_at) — used `completed_at ?? started_at`. `jobs` has **no researched-at column**, so research entries are timestamped/ordered by `found_at` as a proxy. This conflates "found" and "researched" times; if a user researches an older job it will sort too far back. Accurate ordering needs a `researched_at timestamptz` column on `jobs` set by the Feature 13 research route (deferred — DB migration + route change, out of Feature 16 scope).
- **Dark mode (post-Feature-17):** Added app-wide light+dark theming, defaulting to dark, via **token-value overrides** in `app/globals.css` (`:root.dark` redefines every `--color-*`) — no per-component dark classes, since the whole library already uses semantic tokens. No-flash inline script in `layout.tsx` (`<head>`, reads `localStorage.theme`, default dark, `suppressHydrationWarning`), and `components/layout/ThemeToggle.tsx` (Sun/Moon, in Navbar) flips the `dark` class + localStorage. Fixed light-mode-assuming usages: Navbar "Start for free" `text-surface`→`text-accent-foreground`; `FindJobsClient.tsx` raw hex (`bg-[#10B981]`/`#61A8FF`/`#FF8904`/`#F9FAFB`/`#E7EAF3`/`text-[#6A7282]`) → tokens (`bg-success`/`bg-info`/`bg-warning`/`bg-surface-secondary`/`bg-border`/`text-text-secondary`) — also cleared long-standing ui-tokens violations. recharts tooltips made theme-aware (surface bg + text tokens). Resume PDF intentionally stays light. **Not visually verified while authenticated** (dashboard/find-jobs need login); public routes (`/`, `/login`) confirmed 200 with theme script inlined.
- **Feature 17 — DB-derived, not PostHog (intentional deviation):** The build plan titled this "Analytics Charts — PostHog Data" and specified querying `job_found`/`company_researched` events. That path is infeasible in this project: PostHog init (item 03) was never wired server-side (no `lib/posthog-server.ts`), `job_found` is captured **nowhere** in the app, and `.env.local` holds only the client *write* key (no personal API key → the PostHog Query API can't be called). So all three charts derive from the same per-user `jobs` rows already loaded for the stat cards — consistent with Features 15/16. Pure builders in `app/dashboard/page.tsx`: `buildJobsOverTime` (last 7 days by `found_at`, weekday labels), `buildCompanyResearch` (last 7 days, rows with non-null `company_research`, `found_at` proxy), `buildMatchDistribution` (fixed buckets 50-60…90-100 from `match_score`; <50 dropped, 100 in top bucket). Mock consts removed.
- **Feature 17 — window & axes:** Both time-series charts use **last 7 days (Mon–Sun weekday labels)** matching the delivered design mock, over the build plan's "30 days" prose for Jobs Over Time. Chart Y-axes switched from hardcoded `domain={[0,100]}`/`[0,12]` + fixed ticks (mock-sized) to `domain={[0,"auto"]}` + `allowDecimals={false}` so small real counts scale correctly. Each chart renders a token-styled centered empty state (`text-text-muted`) when its data is all-zero — no page branching.
- **Feature 15:** Kept the design's trend badges honest — `weekTrend()` computes a real week-over-week % (this-week vs previous-week job count for Total; this-week vs last-week average score for Match Rate) and returns `undefined` when there's no prior-week baseline, in which case the card falls back to a plain subtitle ("All time" / "Across all jobs") instead of a fake "+100%". Extended `StatCard` with a trend `direction`: up = green (`bg-success-lightest`), down = red (`bg-error/10 text-error`) so a real drop never renders green. Empty account → `0`/`0%`, no NaN. — mandated by the build plan for charts but missing from the approved-deps list; added it to code-standards.md. Architecture listed one `AnalyticsCharts.tsx`; split into three per-chart client components instead because the design interleaves Recent Activity and the research chart in one row, and the two bottom charts sit in a 2:1 grid — a single monolith couldn't span the layout. Chart colors/grid/axis all use CSS-variable tokens (`var(--color-*)`), never raw hex, so recharts stays token-compliant.

---

## Notes

- `resume_pdf_key` column added to `profiles` table (not in original schema) to support InsForge SDK download-by-key pattern.
- All test scratch files (`test-extract.ts`, `test-unpdf.ts`, `test-gemini.ts`, `test-extraction.ts`) were cleaned up — they were failing the TypeScript build.
- ProfileAttentionBanner was rendering twice (once in server page.tsx, once in client wrapper) — removed the server-side duplicate.
