import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/world-map/**/*": ["./data/world-map/**/*"],
  },
};

export default nextConfig;
