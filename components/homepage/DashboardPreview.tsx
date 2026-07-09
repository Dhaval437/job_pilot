import Image from "next/image";

export function DashboardPreview() {
  return (
    <section className="w-full py-12 md:py-20">
      <div className="mx-auto max-w-[1440px] px-6">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-2xl border border-border bg-surface shadow-lg overflow-hidden">
            {/* Browser chrome bar */}
            <div className="flex items-center gap-2 px-4 py-3 bg-surface-secondary border-b border-border">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-error/60" />
                <span className="w-3 h-3 rounded-full bg-warning/60" />
                <span className="w-3 h-3 rounded-full bg-success/60" />
              </div>
              <div className="flex-1 flex justify-center">
                <div className="flex items-center gap-2 bg-surface rounded-md px-4 py-1 border border-border text-xs text-text-muted">
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 16 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M8 1L8 1C4.13401 1 1 4.13401 1 8V8C1 11.866 4.13401 15 8 15V15C11.866 15 15 11.866 15 8V8C15 4.13401 11.866 1 8 1V1Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M5 8L7 10L11 6"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  jobpilot.ai/dashboard
                </div>
              </div>
            </div>

            {/* Dashboard screenshot */}
            <Image
              src="/images/dashboard-demo.png"
              alt="JobPilot dashboard showing job stats, recent activity, and company research analytics"
              width={1920}
              height={1000}
              className="w-full h-auto"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  );
}
