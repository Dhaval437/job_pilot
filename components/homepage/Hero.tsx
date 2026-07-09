import Link from "next/link";
import { createInsForgeServerClient } from "@/lib/insforge/server";

export async function Hero() {
  const supabase = await createInsForgeServerClient();
  const { data } = await supabase.auth.getCurrentUser();
  const user = data?.user;
  const href = user ? "/dashboard" : "/login";

  return (
    <section className="w-full relative py-20 md:py-28 overflow-hidden">
      {/* Background gradients */}
      <div className="absolute inset-0 pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[60%] rounded-full bg-info-light/50 blur-[120px]" />
        <div className="absolute top-[10%] right-[-10%] w-[40%] h-[60%] rounded-full bg-accent-light/50 blur-[120px]" />
      </div>

      <div className="mx-auto max-w-[1440px] px-6 text-center">
        <h1 className="text-4xl md:text-5xl lg:text-[64px] font-bold text-text-primary leading-[1.1] tracking-tight">
          Job hunting is hard.
          <br />
          Your tools shouldn&apos;t be.
        </h1>

        <p className="mt-6 text-lg md:text-xl text-text-secondary max-w-2xl mx-auto leading-relaxed">
          Stop applying blind. JobPilot finds the jobs, researches the companies,
          and gives you everything you need to stand out.
        </p>

        <div className="mt-10 flex items-center justify-center gap-4 flex-wrap">
          <Link
            href={href}
            className="inline-flex items-center gap-2 bg-text-primary text-surface text-sm font-medium px-6 py-3 rounded-lg hover:opacity-90 transition-opacity shadow-sm"
          >
            Get Started
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M6 12L10 8L6 4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
          <Link
            href={href}
            className="inline-flex items-center gap-2 bg-surface/50 text-text-primary text-sm font-medium px-6 py-3 rounded-lg border border-border hover:bg-surface transition-colors shadow-sm backdrop-blur-sm"
          >
            Find Your First Match
          </Link>
        </div>
      </div>
    </section>
  );
}
