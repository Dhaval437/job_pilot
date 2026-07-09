import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { PostHogPageView } from "./PostHogPageView";
import { PostHogProvider } from "./providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "JobPilot — AI Job Hunting Assistant",
  description:
    "AI-powered job discovery, matching, and company research. Find the right job, score it against your profile, and apply fully prepared.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        {/*
          Applies the saved theme (defaulting to dark) before first paint so
          there's no light-mode flash. Runs synchronously in <head>; the
          navbar ThemeToggle keeps localStorage + the class in sync afterward.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme')||'dark';document.documentElement.classList.toggle('dark',t==='dark');}catch(e){document.documentElement.classList.add('dark');}})();`,
          }}
        />
      </head>
      <PostHogProvider>
        <body className="min-h-full flex flex-col">
          {/* Suspense required because useSearchParams() needs a boundary */}
          <Suspense fallback={null}>
            <PostHogPageView />
          </Suspense>
          {children}
        </body>
      </PostHogProvider>
    </html>
  );
}
