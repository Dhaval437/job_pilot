import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="w-full bg-surface border-t border-border">
      <div className="mx-auto max-w-[1440px] flex items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2" aria-label="JobPilot home">
          <Logo size="sm" />
        </Link>

        <nav className="flex items-center gap-6">
          <Link
            href="/dashboard"
            className="text-sm text-text-secondary hover:text-text-primary transition-colors"
          >
            Dashboard
          </Link>
          <Link
            href="/privacy"
            className="text-sm text-text-secondary hover:text-text-primary transition-colors"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="text-sm text-text-secondary hover:text-text-primary transition-colors"
          >
            Terms & Condition
          </Link>
        </nav>
      </div>
    </footer>
  );
}
