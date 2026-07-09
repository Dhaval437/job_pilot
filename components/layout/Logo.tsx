import { LayoutGrid } from "lucide-react";

// Token-based brand logo. Replaces the flat logo.png whose baked-in near-black
// wordmark vanished on dark backgrounds. Built from a gradient icon tile + a
// text wordmark using semantic tokens, so it themes automatically in light and
// dark (see ui-tokens.md "Logo").
type LogoProps = {
  // Compact variant for the footer (slightly smaller).
  size?: "md" | "sm";
};

export function Logo({ size = "md" }: LogoProps) {
  const tile = size === "sm" ? "h-8 w-8" : "h-9 w-9";
  const glyph = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const word = size === "sm" ? "text-lg" : "text-[19px]";

  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`inline-flex ${tile} items-center justify-center rounded-[10px]`}
        // Accent → accent-dark gradient; both are tokens, so it re-tints per theme.
        style={{
          background:
            "linear-gradient(45deg, var(--color-accent), var(--color-accent-dark))",
        }}
      >
        <LayoutGrid className={`${glyph} text-accent-foreground`} strokeWidth={2.5} />
      </span>
      <span className={`${word} font-bold leading-7 tracking-tight text-text-primary`}>
        JobPilot
      </span>
    </span>
  );
}
