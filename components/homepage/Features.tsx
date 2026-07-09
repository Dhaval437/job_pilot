import Image from "next/image";

export function Features() {
  return (
    <>
      {/* Features Section 1: Manage Your Job Search With Ease */}
      <section className="w-full py-16 md:py-24">
        <div className="mx-auto max-w-[1440px] px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left — text */}
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-text-primary leading-tight tracking-tight">
                Manage Your Job
                <br />
                Search With Ease
              </h2>

              <div className="mt-10 space-y-8">
                <div>
                  <h3 className="text-base font-semibold text-text-primary">
                    Find jobs that actually fit
                  </h3>
                  <p className="mt-1.5 text-sm text-text-secondary leading-relaxed">
                    Search by title and location or paste a job link. Get matched
                    roles you can quickly scan.
                  </p>
                </div>

                <div>
                  <h3 className="text-base font-semibold text-text-primary">
                    Know the Company Before You Apply
                  </h3>
                  <p className="mt-1.5 text-sm text-text-secondary leading-relaxed">
                    Stop guessing what a company is about. JobPilot browses their
                    site and gives you everything you need to apply with
                    confidence.
                  </p>
                </div>

                <div>
                  <h3 className="text-base font-semibold text-text-primary">
                    Keep track of every application
                  </h3>
                  <p className="mt-1.5 text-sm text-text-secondary leading-relaxed">
                    Keep a clear view of every job you&apos;ve found, tailored.
                    Your activity and progress all stay in one simple place.
                  </p>
                </div>
              </div>
            </div>

            {/* Right — jobs table image */}
            <div className="rounded-2xl border border-border bg-surface shadow-sm overflow-hidden">
              <Image
                src="/images/jobs-lists.png"
                alt="Job listings table showing companies like Vercel, Stripe, Linear with match scores and salary estimates"
                width={800}
                height={700}
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section 2: Apply With More Confidence */}
      <section className="w-full py-16 md:py-24 bg-surface-secondary">
        <div className="mx-auto max-w-[1440px] px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left — agent log image */}
            <div className="rounded-2xl border border-border bg-surface shadow-sm overflow-hidden">
              <Image
                src="/images/agnet-log.png"
                alt="Agent log showing JobPilot scanning for matching roles, filtering, and tailoring resumes"
                width={800}
                height={700}
                className="w-full h-auto"
              />
            </div>

            {/* Right — text */}
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-text-primary leading-tight tracking-tight">
                Apply With More
                <br />
                Confidence, Every Time
              </h2>

              <div className="mt-10 space-y-8">
                <div>
                  <h3 className="text-base font-semibold text-text-primary">
                    Understand your match score
                  </h3>
                  <p className="mt-1.5 text-sm text-text-secondary leading-relaxed">
                    See how your profile lines up with each role before you
                    apply. Get a clear breakdown of what fits and what&apos;s
                    missing.
                  </p>
                </div>

                <div>
                  <h3 className="text-base font-semibold text-text-primary">
                    AI-Powered Job Matching
                  </h3>
                  <p className="mt-1.5 text-sm text-text-secondary leading-relaxed">
                    Stop guessing which jobs are worth applying to. JobPilot
                    scores every role against your actual skills so you focus on
                    the ones that matter.
                  </p>
                </div>

                <div>
                  <h3 className="text-base font-semibold text-text-primary">
                    Focus on the right roles
                  </h3>
                  <p className="mt-1.5 text-sm text-text-secondary leading-relaxed">
                    Filter out low fit jobs and stay on the ones that actually
                    matter. Spend less time sorting and more time applying.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
