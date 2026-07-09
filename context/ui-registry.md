# UI Registry

Living document. Updated after every component is built. Read this before building any new component — match existing patterns exactly before inventing new ones.

---

## How to Use

Before building any component:

1. Check if a similar component already exists here
2. If yes — match its exact classes
3. If no — build it following ui-rules.md and ui-tokens.md, then add it here

After building any component — update this file with the component name, file path, and exact classes used.

---

## Components

### Buttons
Files: `Hero.tsx`, `BottomCTA.tsx`, `components/ui/button.tsx`
Last updated: 2026-07-07

| Property         | Class           |
| ---------------- | --------------- |
| Primary dark     | `bg-text-primary text-surface shadow-sm` |
| Secondary light  | `bg-surface/50 text-text-primary border border-border shadow-sm backdrop-blur-sm` |
| Primary Action   | `bg-accent text-accent-foreground hover:bg-accent/90` |
| Secondary Form   | `bg-surface border border-border text-text-primary hover:bg-surface-secondary` |
| Ghost            | `bg-transparent text-text-secondary hover:bg-surface-secondary` |
| Base Form Button | `inline-flex items-center justify-center rounded-md px-4 py-2 font-medium focus:ring-2 focus:ring-accent` |
| Hover state      | Primary: `hover:opacity-90`, Secondary: `hover:bg-surface` |
| Border radius    | `rounded-lg` (8px) for hero, `rounded-md` (6px) for form |
| Padding          | `px-6 py-3` for hero, `px-4 py-2` for form |
| Text             | `text-sm font-medium` |

**Pattern notes:**
The dark button is used as the primary CTA on light, gradient backgrounds. The secondary button uses a glassmorphism effect (`backdrop-blur-sm`, `bg-surface/50`). For standard application forms (like the Profile page), use the `components/ui/button.tsx` variants (Primary Action, Secondary Form, Ghost) with a smaller `rounded-md` radius and accent focus rings.

### Cards & Panels
Files: `DashboardPreview.tsx`, `Features.tsx`, `components/ui/card.tsx`
Last updated: 2026-07-07

| Property         | Class           |
| ---------------- | --------------- |
| Background       | `bg-surface` |
| Border           | `border border-border` |
| Border radius    | `rounded-2xl` (16px) |
| Padding          | `p-6` |
| Shadow           | `shadow-sm` or `shadow-lg` (Preview) |
| Overflow         | `overflow-hidden` |

**Pattern notes:**
Images or content blocks inside these panels should have `w-full h-auto` to fill the rounded container nicely without overflowing. Standard cards use `rounded-2xl` and `p-6`.

### Form Inputs (Input, Textarea, Select)
Files: `components/ui/input.tsx`, `components/ui/textarea.tsx`, `components/ui/select.tsx`
Last updated: 2026-07-07

| Property         | Class           |
| ---------------- | --------------- |
| Background       | `bg-surface` |
| Border           | `border border-border` |
| Border radius    | `rounded-md` (6px) |
| Text primary     | `text-sm text-text-primary` |
| Placeholder      | `placeholder:text-text-muted` |
| Padding          | `px-3 py-2` (h-10 for inputs/select) |
| Focus state      | `focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent` |
| Disabled state   | `disabled:cursor-not-allowed disabled:opacity-50` |

**Pattern notes:**
Use these shared components for all form fields. Standard height is 40px (`h-10`). Focus states always use the brand `accent` color with a 1px ring.

### Labels
Files: `components/ui/label.tsx`
Last updated: 2026-07-07

| Property         | Class           |
| ---------------- | --------------- |
| Text             | `text-xs font-medium uppercase text-text-secondary tracking-wider` |

**Pattern notes:**
Labels are small, uppercase, and slightly spaced out to create a clean, modern form layout.

### Badges
Files: `components/ui/badge.tsx`
Last updated: 2026-07-07

| Property         | Class           |
| ---------------- | --------------- |
| Base             | `inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium` |
| Default          | `bg-surface-secondary text-text-secondary` |
| Error            | `bg-error/10 text-error` |
| Success          | `bg-success-lightest text-success-foreground` |
| Warning          | `bg-warning/10 text-warning-foreground` |

**Pattern notes:**
Badges use pill shape (`rounded-full`) and a 10% opacity background of their corresponding text color for a modern "soft" tag appearance.

### Typography
Files: `Hero.tsx`, `Features.tsx`, `BottomCTA.tsx`
Last updated: 2026-07-05

| Property         | Class           |
| ---------------- | --------------- |
| Hero Heading     | `text-4xl md:text-5xl lg:text-[64px] font-bold text-text-primary leading-[1.1] tracking-tight` |
| Section Heading  | `text-3xl md:text-4xl font-bold text-text-primary leading-tight tracking-tight` |
| Subheading/Body  | `text-lg md:text-xl text-text-secondary leading-relaxed` (Hero/CTA) |
| Feature Title    | `text-base font-semibold text-text-primary` |
| Feature Body     | `text-sm text-text-secondary leading-relaxed` |

### Job Details — Sections & Skill Chips
Files: `components/job-details/*.tsx`
Last updated: 2026-07-09

| Property                 | Class |
| ------------------------ | ----- |
| Section card             | `bg-surface border border-border rounded-2xl p-6 shadow-sm` |
| Info card (compact)      | `bg-surface border border-border rounded-2xl p-4 shadow-sm` |
| Section heading          | `text-base font-semibold text-text-primary` |
| Section icon chip        | `h-8 w-8 rounded-lg bg-accent-muted` (AI) / `bg-info-lightest` (research), icon `text-accent` / `text-info-foreground` |
| Sub-heading (list title) | `text-sm font-semibold text-text-primary` |
| Bullet list item         | `flex gap-2 text-sm text-text-secondary leading-relaxed`; marker `mt-2 h-1 w-1 rounded-full bg-text-muted shrink-0` |
| Matched skill chip       | `inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium bg-success-lightest text-success-foreground` |
| Missing skill chip       | `inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium bg-accent-muted text-accent` |
| Tech-stack / neutral tag | `inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium bg-surface-secondary text-text-secondary` |
| Back link                | `inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-text-primary` |
| External link button     | `inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium bg-surface border border-border text-text-primary hover:bg-surface-secondary` |
| Primary link button (CTA)| `inline-flex items-center justify-center gap-2 rounded-md px-6 py-3 text-sm font-medium bg-accent text-accent-foreground hover:bg-accent/90` |
| Empty-state icon circle  | `h-12 w-12 rounded-full bg-surface-secondary`, icon `text-text-muted` |
| Async action loading     | `Loader2` from lucide with `animate-spin`, inside the `Button`; button `disabled` while pending |
| Inline error text        | `text-xs text-error font-medium max-w-sm` |

**Pattern notes:**
Detail page is a server component (`app/find-jobs/[id]/page.tsx`) at `max-w-[1024px]`, stacking section cards with `space-y-6`. Sections render nothing (or a muted italic `text-text-muted` note) when their data is empty. External navigation uses styled `<a target="_blank" rel="noopener noreferrer">`, not the `Button` component (which is a plain `<button>`). Match-score badge variant maps by range: `success` ≥80, `default` 60–79, `warning` <60. `CompanyResearchCard` is the one client island: its *Research Company* button POSTs to `/api/agent/research`, swaps to a spinner + "Researching..." label while pending, then `router.refresh()`s to render the saved dossier.

### Dashboard — Stat Cards, Activity Timeline & Charts
Files: `components/dashboard/*.tsx`
Last updated: 2026-07-09 (Feature 17: charts on real data + empty states)

| Property                    | Class / value |
| --------------------------- | ------------- |
| Page shell                  | `mx-auto w-full max-w-[1440px] flex-1 space-y-6 p-8` |
| Stats grid                  | `grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4` |
| Row 2 grid (activity+chart) | `grid grid-cols-1 gap-6 lg:grid-cols-2` |
| Row 3 grid (2:1 charts)     | `grid grid-cols-1 gap-6 lg:grid-cols-3`, wide chart wrapped in `lg:col-span-2` |
| Stat card                   | `Card` + `flex flex-col gap-3` |
| Stat label                  | `text-sm font-medium text-text-secondary` |
| Stat number                 | `text-3xl font-semibold leading-9 text-text-primary` |
| Trend badge (stat, up)      | `rounded-sm px-2 py-0.5 text-xs font-medium bg-success-lightest text-success-darker` |
| Trend badge (stat, down)    | `rounded-sm px-2 py-0.5 text-xs font-medium bg-error/10 text-error` |
| Stat subtitle / trend caption | `text-xs text-text-muted` |
| Activity item row           | `flex gap-3`; content wrapper `pb-6` (last item none) |
| Activity dot                | outer `flex h-4 w-4 items-center justify-center rounded-full`, inner `h-2 w-2 rounded-full` |
| Activity dot colors         | job found → ring `bg-success-light` / core `bg-success-alt`; researched → ring `bg-info-light` / core `bg-info`; tailored → ring `bg-accent-light` / core `bg-accent` |
| Activity connector line     | `mt-1 w-px flex-1 bg-border` (omitted on last item) |
| Activity title / time       | `text-sm font-medium text-text-primary` / `text-xs text-text-muted` |
| Chart card                  | `Card` + `CardTitle className="mb-6"`, chart body `flex h-[280px] w-full items-center justify-center` wrapping the recharts `ResponsiveContainer` |
| Chart empty state           | centered `text-sm text-text-muted` message (e.g. "No jobs found yet.") shown when the dataset is all-zero, in place of the chart |
| Chart count axis            | `domain={[0,"auto"]} allowDecimals={false}` (auto-scales to real per-user counts) |
| Chart grid                  | `CartesianGrid vertical={false} strokeDasharray="4 4" stroke="var(--color-border)"` |
| Chart axes                  | `axisLine={false} tickLine={false}`, tick `{ fill: "var(--color-text-muted)", fontSize: 12 }` |
| Bar (research)              | `fill="var(--color-info)" radius={[4,4,0,0]}` |
| Bar (match dist.)           | `fill="var(--color-success)" radius={[4,4,0,0]}` |
| Area (jobs over time)       | `type="monotone" stroke="var(--color-accent)" strokeWidth={3}`, fill `linearGradient` accent 0.25→0 |

**Pattern notes:**
Dashboard is a server component (`app/dashboard/page.tsx`) that owns all data (stats, activity, and — as of Feature 17 — all three charts) via pure builders and passes it as props; components stay purely presentational. Every dataset is now DB-derived from per-user `jobs`/`agent_runs` rows — no mock constants remain. The three charts use **recharts** and are the only `"use client"` islands, each self-rendering a centered `text-text-muted` empty state when its data is all-zero. Never pass raw hex to recharts — all `fill`/`stroke`/grid/axis colors are `var(--color-*)` tokens (recharts forwards them straight to SVG attributes); count axes use `domain={[0,"auto"]}`/`allowDecimals={false}` so small real counts scale. `IncompleteProfileBanner` renders only when `profiles.is_complete` is false.

### Logo (Brand)
Files: `components/layout/Logo.tsx` (in `Navbar`, `Footer`)
Last updated: 2026-07-09

| Property     | Class / value |
| ------------ | ------------- |
| Icon tile    | `inline-flex h-9 w-9 (sm: h-8 w-8) items-center justify-center rounded-[10px]`, bg `linear-gradient(45deg, var(--color-accent), var(--color-accent-dark))` |
| Icon glyph   | lucide `LayoutGrid` `h-5 w-5 (sm: h-4 w-4) text-accent-foreground` `strokeWidth={2.5}` |
| Wordmark     | `text-[19px] (sm: text-lg) font-bold leading-7 tracking-tight text-text-primary` |

**Pattern notes:**
Replaced the flat `public/logo.png` (baked-in near-black "JobPilot" wordmark disappeared on dark). Now token-based so it themes automatically: gradient icon + wordmark in `text-text-primary`. `size="sm"` for the footer. Any place that needs the brand mark uses this component, never the PNG.

### Theme Toggle (Dark/Light)
Files: `components/layout/ThemeToggle.tsx` (in `Navbar`)
Last updated: 2026-07-09

| Property        | Class / value |
| --------------- | ------------- |
| Toggle button   | `inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-text-secondary hover:bg-surface-secondary transition-colors` |
| Icon            | lucide `Sun` (when dark) / `Moon` (when light), `h-4 w-4` |
| Navbar right group | `flex items-center gap-3` wrapping the toggle + sign-out/CTA |

**Pattern notes:**
Dark mode is theme-wide via token overrides in `globals.css` (`:root.dark`), **not** per-component classes — see ui-tokens.md "Dark Theme". Default is dark; the inline script in `layout.tsx` applies the saved theme pre-paint (no flash), and this client toggle flips the `dark` class on `<html>` + `localStorage.theme`. The whole existing component library re-themes automatically because every component already uses semantic tokens. Light-text-on-dark-button cases (e.g. Navbar "Start for free") use `text-accent-foreground` (white in both themes), not `text-surface` (which inverts).

### Gradients (Background)
Files: `Hero.tsx`, `BottomCTA.tsx`
Last updated: 2026-07-05

| Property         | Class           |
| ---------------- | --------------- |
| Glow Blob (Blue) | `bg-info-light/50 blur-[120px] rounded-full absolute pointer-events-none -z-10` |
| Glow Blob (Pink) | `bg-accent-light/50 blur-[120px] rounded-full absolute pointer-events-none -z-10` |

**Pattern notes:**
Use these underlying glow blobs within a relative container (`relative overflow-hidden`) to create the soft, modern light mode aesthetic.
