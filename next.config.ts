import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Older invite pages and bookmarks point at /dashboard.
      { source: "/dashboard", destination: "/", permanent: false },
    ];
  },
};

export default nextConfig;
