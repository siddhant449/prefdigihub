import { services, type ServiceKey } from "@/lib/content";
import { servicePages } from "@/lib/service-pages";
import { ServiceHero } from "./hero";
import { ServiceIntro } from "./intro";
import { ServiceOfferings } from "./offerings";
import { ServiceSignature } from "./signature";
import { ServiceProcess } from "./process";
import { ServiceFocus } from "./focus";
import { ServiceWhy } from "./why";
import { ServiceProof } from "./proof";
import { ServiceFaq } from "./faq";
import { ServiceCta } from "./cta";

/**
 * One service page. Each chapter has its own form so nothing repeats:
 * framed hero, open ledger, sticky reading split, one navy band, a drawn
 * process line, big-word grid, serif-numeral list, a single proof line,
 * pinned FAQ, centered close.
 */
export function ServicePageView({ serviceKey }: { serviceKey: ServiceKey }) {
  const service = services.find((s) => s.key === serviceKey)!;
  const page = servicePages[serviceKey]!;
  return (
    <main>
      <ServiceHero service={service} page={page} />
      <ServiceIntro service={service} page={page} />
      <ServiceOfferings page={page} />
      <ServiceSignature page={page} />
      <ServiceProcess page={page} />
      <ServiceFocus page={page} />
      <ServiceWhy page={page} />
      <ServiceProof page={page} />
      <ServiceFaq page={page} title={service.title} />
      <ServiceCta service={service} page={page} />
    </main>
  );
}
