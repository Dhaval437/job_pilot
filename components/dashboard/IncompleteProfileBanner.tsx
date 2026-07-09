import Link from "next/link";
import { AlertCircle } from "lucide-react";

// Shown at the top of the dashboard only while the profile is incomplete.
// A complete profile (the design's default state) renders nothing.
export function IncompleteProfileBanner() {
  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl border border-warning/20 bg-warning/5 p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <AlertCircle className="h-5 w-5 shrink-0 text-warning" />
        <div>
          <p className="text-sm font-semibold text-text-primary">
            Complete your profile
          </p>
          <p className="text-xs text-text-secondary">
            Finish setting up your profile to get accurate job matches.
          </p>
        </div>
      </div>
      <Link
        href="/profile"
        className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:bg-accent/90"
      >
        Complete Profile
      </Link>
    </div>
  );
}
