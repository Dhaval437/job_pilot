// Shared utility helpers used across the app.

// Convert an ISO timestamp into a compact "x ago" label (e.g. "3 hours ago").
// Returns an em dash for missing or unparseable values.
export function formatRelativeTime(iso: string | null): string {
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

// Map a 0-100 match score to a design-token background class for its progress bar.
// Ranges follow ui-tokens.md: green (strong), blue (moderate), orange (weak).
export function matchScoreBarClass(score: number): string {
  if (score >= 80) return "bg-success";
  if (score >= 60) return "bg-info";
  return "bg-warning";
}
