import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/procarma-faq/Procarma-Store-Launch-Guide-2026",
        destination: "/procarma-faq/Procarma-Store-Launch-Guide-2026.html",
      },
    ];
  },
};

export default nextConfig;
