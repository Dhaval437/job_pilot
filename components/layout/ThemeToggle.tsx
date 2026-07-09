"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

// Client-side theme switch. The initial class is already set pre-paint by the
// inline script in layout.tsx; this only mirrors that state into the button and
// flips the `dark` class + localStorage on click.
export function ThemeToggle() {
  // Default to dark to match the pre-paint script; corrected in the effect.
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    // Read the class the inline script already applied — the source of truth.
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // Ignore storage failures (private mode, etc.) — the class still flips.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-text-secondary hover:bg-surface-secondary transition-colors"
    >
      {isDark ? (
        <Sun className="h-4 w-4" />
      ) : (
        <Moon className="h-4 w-4" />
      )}
    </button>
  );
}
