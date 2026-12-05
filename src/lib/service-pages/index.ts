import { serviceHref, services, type Service, type ServiceKey } from "@/lib/content";
import type { ServicePage } from "./types";
import { seo } from "./seo";
import { ai } from "./ai";
import { social } from "./social";
import { performance } from "./performance";
import { email } from "./email";
import { webdev } from "./webdev";
import { leads } from "./leads";

export type { ServicePage, SignatureKind, Point } from "./types";

/** Page content per service. A service without an entry has no page yet. */
export const servicePages: Partial<Record<ServiceKey, ServicePage>> = { seo, ai, social, performance, email, webdev, leads };

/** "/services/ai-search-visibility" -> "ai-search-visibility" */
export const slugOf = (key: ServiceKey) => serviceHref[key].split("/").pop()!;

export function serviceBySlug(slug: string): { service: Service; page: ServicePage } | null {
  const service = services.find((s) => slugOf(s.key) === slug);
  const page = service && servicePages[service.key];
  return service && page ? { service, page } : null;
}

/** Slugs that have a built page (for generateStaticParams and the sitemap). */
export const builtSlugs = () => services.filter((s) => servicePages[s.key]).map((s) => slugOf(s.key));
