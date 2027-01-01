import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Older invite pages and bookmarks point at /dashboard.
      { source: "/dashboard", destination: "/", permanent: false },
      // Category pages are now a filter on the goals page.
      { source: "/categories/:id", destination: "/goals?category=:id", permanent: false },
      { source: "/categories/:id/:page", destination: "/goals?category=:id", permanent: false },
    ];
  },
};

export default nextConfig;
