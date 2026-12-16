import type { MetadataRoute } from "next";
import { builtSlugs } from "@/lib/service-pages";
import { legalPages } from "@/lib/legal";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/contact", "/services", ...builtSlugs().map((s) => `/services/${s}`)];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.8 })),
    ...legalPages.map((p) => ({ url: `${SITE_URL}/${p.slug}`, changeFrequency: "yearly" as const, priority: 0.2 })),
  ];
}
