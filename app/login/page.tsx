import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { OAuthButtons } from "@/components/auth/OAuthButtons";

export default function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const errorMessage = searchParams.error === "oauth_failed" 
    ? "Authentication failed. Please try again."
    : searchParams.error === "exchange_failed"
    ? "Could not verify your account. Please try again."
    : searchParams.error === "missing_verifier"
    ? "Session expired. Please try logging in again."
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-background relative overflow-hidden">
      <Navbar />
      
      {/* Background gradients */}
      <div className="absolute inset-0 pointer-events-none -z-10">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[70%] rounded-full bg-info-light/30 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[70%] rounded-full bg-accent-light/30 blur-[120px]" />
      </div>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-[880px] bg-surface border border-border rounded-2xl shadow-[0px_1px_3px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)] flex flex-col md:flex-row overflow-hidden relative">
          
          {/* Left Column */}
          <div className="w-full md:w-1/2 p-10 flex flex-col justify-between relative overflow-hidden">
            {/* Subtle left column background effect */}
            <div className="absolute top-0 right-0 w-[150%] h-[150%] bg-gradient-to-br from-info-light/20 via-accent-light/10 to-transparent -z-10 rounded-full blur-[80px] -translate-y-1/4" />
            
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-surface/80 backdrop-blur-sm text-xs font-medium text-text-secondary mb-8 shadow-sm">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                OAuth secured by InsForge
              </div>

              <h1 className="text-3xl md:text-[40px] leading-[1.1] font-bold text-text-primary tracking-tight mb-4">
                Sign in and let the agent prep your next application.
              </h1>
              
              <p className="text-text-secondary text-base leading-relaxed mb-12">
                Connect with Google or GitHub to start building your profile, matching jobs, and creating tailored application materials.
              </p>
            </div>

            <p className="text-xs text-text-muted">
              New users are routed to profile setup after sign-in.
            </p>
          </div>

          {/* Vertical Divider */}
          <div className="hidden md:block w-[1px] bg-border" />
          {/* Horizontal Divider for mobile */}
          <div className="block md:hidden h-[1px] w-full bg-border" />

          {/* Right Column */}
          <div className="w-full md:w-1/2 p-10 flex flex-col items-center justify-center bg-surface">
            <div className="w-full max-w-[320px]">
              <div className="mb-8">
                <p className="text-sm text-text-secondary mb-1">Welcome to</p>
                <h2 className="text-2xl font-bold text-text-primary mb-2">JobPilot</h2>
                <p className="text-xs text-text-muted">Choose your preferred provider to continue.</p>
              </div>

              {errorMessage && (
                <div className="mb-6 p-3 rounded-lg bg-error/10 border border-error/20 text-error text-sm text-center">
                  {errorMessage}
                </div>
              )}

              <OAuthButtons />
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
}
