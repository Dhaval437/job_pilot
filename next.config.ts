import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root to this project. Stray lockfiles in the parent directory
  // (C:\Users\dhruv\package-lock.json) otherwise make Turbopack infer the home folder as
  // the root and scan the entire directory tree, which hangs `next dev` indefinitely.
  turbopack: {
    root: __dirname,
  },
  // Keep native/heavy Node packages out of the bundler. @react-pdf/renderer was already
  // external; Stagehand drags in Playwright + CDP and must not be bundled by Turbopack.
  serverExternalPackages: ["@react-pdf/renderer", "@browserbasehq/stagehand"],
};

export default nextConfig;
