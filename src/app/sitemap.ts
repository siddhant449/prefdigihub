import type { MetadataRoute } from "next";
import { builtSlugs } from "@/lib/service-pages";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/services", ...builtSlugs().map((s) => `/services/${s}`)];
  return pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "monthly", priority: p === "" ? 1 : 0.8 }));
}
