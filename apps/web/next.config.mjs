/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true
  },
  transpilePackages: ["@rankforge/ui", "@rankforge/types"]
};

export default nextConfig;
