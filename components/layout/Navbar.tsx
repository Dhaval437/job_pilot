import Link from "next/link";
import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";
import { Logo } from "./Logo";

import { createInsForgeServerClient } from "@/lib/insforge/server";
import { signOut } from "@/actions/auth";

export async function Navbar() {
  const supabase = await createInsForgeServerClient();
  const { data } = await supabase.auth.getCurrentUser();
  const user = data?.user;

  return (
    <header className="w-full bg-surface border-b border-border">
      <div className="mx-auto max-w-[1440px] flex items-center justify-between px-6 h-16">
        <Link href="/" className="flex items-center gap-2" aria-label="JobPilot home">
          <Logo />
        </Link>

        <NavLinks />

        <div className="flex items-center gap-3">
          <ThemeToggle />

          {user ? (
            <form action={signOut}>
              <button
                type="submit"
                className="bg-surface/50 text-text-primary border border-border text-sm font-medium px-4 py-2 rounded-lg hover:bg-surface transition-colors"
              >
                Sign out
              </button>
            </form>
          ) : (
            <Link
              href="/login"
              // text-accent-foreground is white in both themes, so it stays
              // legible on the near-black overlay button in light and dark.
              className="bg-overlay-dark text-accent-foreground text-sm font-medium px-4 py-2 rounded-lg hover:opacity-90 transition-opacity"
            >
              Start for free
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
