import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const disallowed = [
    "/world-map",
    "/world-map/",
    "/projects/world-map",
    "/api/world-map",
    "/api/world-map/",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: disallowed,
      },
      {
        userAgent: [
          "Googlebot",
          "Googlebot-Image",
          "Google-Extended",
          "Bingbot",
          "ia_archiver",
          "CCBot",
          "GPTBot",
          "OAI-SearchBot",
          "PerplexityBot",
        ],
        disallow: disallowed,
      },
    ],
  };
}
