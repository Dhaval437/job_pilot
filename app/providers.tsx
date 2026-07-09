"use client";

import posthog from "posthog-js";
import { PostHogProvider as PHProvider } from "posthog-js/react";
import { useEffect } from "react";
import { insforge } from "@/lib/insforge/client";

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Initialize PostHog on client mount using env vars
    posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
      person_profiles: "identified_only",
      capture_pageview: false, // Disable automatic — we use PostHogPageView for App Router
      capture_pageleave: true,
    });

    // Check current user to identify in PostHog
    insforge.auth.getCurrentUser().then(({ data: { user } }) => {
      if (user) {
        posthog.identify(user.id, {
          email: user.email,
        });
      } else {
        posthog.reset();
      }
    });
  }, []);

  return <PHProvider client={posthog}>{children}</PHProvider>;
}
