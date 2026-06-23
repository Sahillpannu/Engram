import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ensure server-only packages aren't bundled into the client bundle.
  // Prevents runtime errors when these are imported in API routes or server components.
  serverExternalPackages: [
    "bcryptjs",
    "jsonwebtoken",
    "drizzle-orm",
    "@neondatabase/serverless",
  ],

  // Explicitly set the Turbopack project root so it doesn't infer the wrong
  // workspace from stray lockfiles in parent directories.
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
