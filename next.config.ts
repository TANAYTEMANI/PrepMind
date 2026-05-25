import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@mendable/firecrawl-js", "@tavily/core", "openai"],
};

export default nextConfig;
