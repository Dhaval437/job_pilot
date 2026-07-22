# JobPilot 🚀

**An AI-powered job hunting assistant.** Set up your profile once, and JobPilot discovers relevant jobs, scores each one against your actual skills, researches companies for you, and gets you to every application fully prepared — you just decide which ones to apply to.

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-149eca?logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/InsForge-BaaS-7c5cfc" alt="InsForge" />
</p>

<p align="center">
  <img src="context/designs/dashboard.png" alt="JobPilot dashboard" width="100%" />
</p>

---

## The Problem

Job hunting is repetitive and time-consuming: reading dozens of descriptions, judging fit, and researching each company from scratch — all before you even click *Apply*.

JobPilot removes the preparation work. The agent finds the jobs, scores them intelligently against your real skills, and builds a company dossier for each one. You review and apply.

---

## Features

- 🔐 **Auth** — Google & GitHub OAuth via InsForge (secure SSR session handling).
- 👤 **Profile & resume** — Fill a standard profile, upload a resume PDF, and optionally auto-fill your profile from it with AI. Generate a clean professional resume PDF from your profile.
- 🔎 **Job discovery** — Search by title and location; jobs are pulled from the **JSearch API** (RapidAPI).
- 🎯 **AI matching** — Each job is scored **0–100** against your profile with **Google Gemini**, returning a match reason plus matched / missing skills.
- 🏢 **Company research agent** — On demand, a **Browserbase + Stagehand** session browses the company's public pages and Gemini synthesizes a structured dossier (overview, tech stack, culture, why the role exists, interview prep). Falls back gracefully when a company has little web presence.
- 📊 **Dashboard** — Stat cards, a recent-activity feed, and analytics charts (jobs over time, match-score distribution, company-research activity), all derived from your own data.
- 🌗 **Light & dark mode** — App-wide theming with a navbar toggle (defaults to dark), built entirely on design tokens.
- 📈 **Product analytics** — PostHog event tracking throughout.

---

## Screenshots

### Find Jobs — AI-scored results
Search by title and location; every job is scored against your profile.

<p align="center">
  <img src="context/designs/find-jobs.png" alt="Find Jobs page with AI-scored results" width="100%" />
</p>

### Job Details — match reasoning & company research
Full structured job info, skills gap analysis, and an on-demand company dossier.

<p align="center">
  <img src="context/designs/job-details.png" alt="Job details page with AI match reasoning and company research" width="100%" />
</p>

### Profile & Landing

<table>
  <tr>
    <td width="50%"><img src="context/designs/profile.png" alt="Profile page" /></td>
    <td width="50%"><img src="context/designs/landing-page.png" alt="Landing page" /></td>
  </tr>
</table>

> Screenshots reflect the product design. The app also ships a dark theme (toggle in the navbar, dark by default).

---

## Tech Stack

| Layer | Technology |
| ----- | ---------- |
| Framework | [Next.js 16](https://nextjs.org/) (App Router) + React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS v4 (design-token driven, `@theme` in `app/globals.css`) |
| Backend (BaaS) | [InsForge](https://insforge.dev) — Postgres, Auth/OAuth, Storage — via `@insforge/sdk` |
| AI | [Google Gemini](https://ai.google.dev/) (`@google/genai`) — matching, research synthesis, resume/profile extraction |
| Job data | [JSearch API](https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch) (RapidAPI) |
| Company research | [Browserbase](https://browserbase.com) + [Stagehand](https://stagehand.dev) |
| PDF | `@react-pdf/renderer`, `pdf-lib` |
| Charts | `recharts` |
| Analytics | `posthog-js` |
| Icons | `lucide-react` |

---

## Getting Started

### Prerequisites

- **Node.js** 20+
- An **InsForge** project (database, auth, storage)
- API keys: **RapidAPI** (JSearch), **Google Gemini**, **Browserbase**, and **PostHog** (optional for analytics)

### 1. Install

```bash
git clone <your-repo-url>
cd Ai_job_resume_maker
npm install
```

### 2. Configure environment

Create a `.env.local` file in the project root and ensure you add your own API keys for the respective services:

```bash
# InsForge (backend)
NEXT_PUBLIC_INSFORGE_URL=https://your-project.region.insforge.app
NEXT_PUBLIC_INSFORGE_ANON_KEY=your-anon-key

# App origin (used for OAuth redirects)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Job discovery — JSearch on RapidAPI
RAPIDAPI_KEY=your-rapidapi-key

# AI — Google Gemini
GEMINI_API_KEY=your-gemini-key

# Company research — Browserbase
BROWSERBASE_API_KEY=your-browserbase-key
BROWSERBASE_PROJECT_ID=your-browserbase-project-id

# Analytics — PostHog (optional)
NEXT_PUBLIC_POSTHOG_KEY=your-posthog-project-key
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

> ⚠️ Never commit `.env.local`. Keep credentials out of version control.

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | Description |
| ------- | ----------- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

---

## Pages

```
/                  → Homepage
/login             → Auth (Google + GitHub OAuth)
/dashboard         → Overview, recent activity, analytics
/find-jobs         → Search controls + jobs list
/find-jobs/[id]    → Job details + company research
/profile           → Profile form & resume management
```

---

## Project Structure

```
app/
  api/
    agent/find/        → JSearch discovery + Gemini scoring
    agent/research/    → Browserbase + Stagehand + Gemini dossier
    auth/callback/     → OAuth code exchange
    auth/refresh/      → SSR session refresh route
  dashboard/           → Dashboard (server component, DB-derived data)
  find-jobs/           → Job search & details
  profile/             → Profile & resume
  globals.css          → Design tokens (@theme) + dark-theme overrides
  layout.tsx           → Root layout + no-flash theme script
components/
  dashboard/           → Stat cards, activity feed, recharts charts
  find-jobs/           → Search UI + jobs table
  job-details/         → Job detail sections + company research card
  layout/              → Navbar, Footer, Logo, ThemeToggle
  ui/                  → Shared primitives (Card, Button, Input, Badge…)
lib/
  insforge/            → Browser & server SDK clients
  stagehand.ts         → Browserbase session helper
proxy.ts               → Next.js proxy (SSR session refresh + route guard)
```

---

## Architecture Notes

- **SSR auth** uses `@insforge/sdk/ssr`. `proxy.ts` refreshes the access-token cookie before Server Components render; OAuth is exchanged server-side so the refresh token stays httpOnly.
- **Profile data** (`profiles` table) is the single source of truth for matching and is only changed by the user — never mutated by an agent.
- **Company research** is stored per job in `jobs.company_research` (JSONB) and never affects the match score.
- **Theming** is done by overriding design-token values under `:root.dark` — no per-component dark classes — so every component (and every future one) themes automatically.

---

## License

Private project. All rights reserved.
