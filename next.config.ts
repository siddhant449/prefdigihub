import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // AVIF first (about 20% smaller than WebP at the same quality), WebP for browsers without it
    formats: ["image/avif", "image/webp"],
    // photos are replaced under a new file name, so optimised copies can be cached for a month at the edge
    minimumCacheTTL: 2678400,
  },
  // public media, textures and logos: browsers keep them for a week and refresh in the background,
  // instead of revalidating every file on every visit (the default max-age=0)
  headers() {
    const cache = [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }];
    return Promise.resolve([
      ...["/media/:path*", "/textures/:path*", "/clients/:path*", "/brand/:path*"].map((source) => ({ source, headers: cache })),
      // any copy on a Vercel address (staging, previews) stays out of search engines; only the real domain is indexed
      {
        source: "/:path*",
        has: [{ type: "host" as const, value: ".+\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ]);
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
