import type { NextConfig } from "next";

/**
 * Addresses of the old WordPress site and the page that replaces each one, so
 * old links and search results keep working. `:rest*` also catches anything
 * below the old address (the old site had broken links such as
 * /contact-us/contact-us).
 */
const oldPages: Record<string, string> = {
  "/about-us": "/about",
  "/contact-us": "/contact",
  "/our-services": "/services",
  "/seo": "/services/seo",
  "/ai-search-visibility": "/services/ai-search-visibility",
  "/social-media-marketing": "/services/social-media-marketing",
  "/influencer-marketing": "/services/social-media-marketing",
  "/email-marketing": "/services/email-marketing",
  "/paid-marketing": "/services/performance-marketing",
  "/website-creation-maintenance": "/services/web-development",
  "/clientele": "/#clients",
  "/blog": "/#ai",
  "/category": "/#ai",
  "/tag": "/#ai",
  "/author": "/about",
  "/home": "/",
};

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
  redirects() {
    return Promise.resolve(
      Object.entries(oldPages).map(([from, destination]) => ({ source: `${from}/:rest*`, destination, permanent: true })),
    );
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
