import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Settings for the whole app go here (image hosts, headers, redirects).
  // Hides the small "N" badge Next.js shows in development (it covered the
  // phone Book bar). Errors still appear on screen when something breaks.
  devIndicators: false,
};

export default nextConfig;
