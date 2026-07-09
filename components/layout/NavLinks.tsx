"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks() {
  const pathname = usePathname();

  const links = [
    { name: "Dashboard", href: "/dashboard" },
    { name: "Find Jobs", href: "/find-jobs" },
    { name: "Profile", href: "/profile" },
  ];

  return (
    <nav className="hidden md:flex items-center gap-8 h-full">
      {links.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.name}
            href={link.href}
            // If the user wants the underline, we add a border-bottom on active.
            // But ui-rules.md says "No underline — active state is color change only"
            // However, the user said they are fine with the rules, so I stick to text color only.
            className={`text-sm font-medium transition-colors ${
              isActive ? "text-accent" : "text-text-dark hover:text-accent"
            }`}
          >
            {link.name}
          </Link>
        );
      })}
    </nav>
  );
}
