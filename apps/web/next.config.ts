import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    typedRoutes: true
  },
  transpilePackages: ["@rankforge/ui", "@rankforge/types"]
};

export default nextConfig;
