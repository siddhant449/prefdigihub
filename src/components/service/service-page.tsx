import { services, type ServiceKey } from "@/lib/content";
import { servicePages } from "@/lib/service-pages";
import type { ServicePageProps } from "./pages/types";
import { SeoPage } from "./pages/seo";
import { AiPage } from "./pages/ai";
import { SocialPage } from "./pages/social";
import { PerformancePage } from "./pages/performance";
import { EmailPage } from "./pages/email";
import { WebdevPage } from "./pages/webdev";
import { LeadsPage } from "./pages/leads";

/**
 * Each service has its own page composition (pages/<key>.tsx): its own hero,
 * its own process form and its own supporting chapters, so no two service
 * pages share a structure. Shared pieces (FAQ, close) stay functional.
 */
const pages: Record<ServiceKey, (p: ServicePageProps) => React.JSX.Element> = {
  seo: SeoPage,
  ai: AiPage,
  social: SocialPage,
  performance: PerformancePage,
  email: EmailPage,
  webdev: WebdevPage,
  leads: LeadsPage,
};

export function ServicePageView({ serviceKey }: { serviceKey: ServiceKey }) {
  const service = services.find((s) => s.key === serviceKey)!;
  const page = servicePages[serviceKey]!;
  const Page = pages[serviceKey];
  return <Page service={service} page={page} />;
}
