import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // Served from notnotnotnoone.github.io/flexrouter/; the site root redirects to the portfolio.
  basePath: "/flexrouter",
  trailingSlash: true,
  env: { NEXT_PUBLIC_BASE_PATH: "/flexrouter" },
  images: { unoptimized: true },
};

export default nextConfig;
