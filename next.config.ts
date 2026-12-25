import type { NextConfig } from "next";

const PRIVATE_ROUTE_HEADERS = [
  {
    key: "X-Robots-Tag",
    value: "noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate",
  },
  {
    key: "Cache-Control",
    value: "private, no-store, no-cache, must-revalidate",
  },
  {
    key: "Referrer-Policy",
    value: "no-referrer",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
];

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/world-map/**/*": ["./data/world-map/**/*"],
  },
  async headers() {
    return [
      {
        source: "/world-map",
        headers: PRIVATE_ROUTE_HEADERS,
      },
      {
        source: "/world-map/:path*",
        headers: PRIVATE_ROUTE_HEADERS,
      },
      {
        source: "/projects/world-map",
        headers: PRIVATE_ROUTE_HEADERS,
      },
      {
        source: "/api/world-map/:path*",
        headers: PRIVATE_ROUTE_HEADERS,
      },
    ];
  },
};

export default nextConfig;
