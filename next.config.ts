import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hides the small "N" badge Next.js shows in development (it covered the
  // phone Book bar). Errors still appear on screen when something breaks.
  devIndicators: false,
  images: {
    // Client result photos are served from Supabase Storage. next/image only
    // resizes pictures from hosts listed here, so nobody can use your site to
    // resize images from anywhere else.
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
