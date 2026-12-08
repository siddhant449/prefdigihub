import type { ServicePageProps } from "./types";
import { AiHero } from "../ai/hero";
import { AiIntro } from "../ai/intro";
import { AiOfferings } from "../ai/offerings";
import { AiSurfacesSignature } from "../signature/ai-surfaces";
import { AiProcess } from "../ai/process";
import { AiFocus } from "../ai/focus";
import { AiWhy } from "../ai/why";
import { ServiceProof } from "../proof";
import { ServiceFaq } from "../faq";
import { ServiceCta } from "../cta";

/**
 * AI Search Visibility: navy held split statement (Lusion), a statement
 * whose lines spread as you scroll (Obys), mono capability columns
 * (Darkroom), the SEO + AEO + GEO ledger, a climbing staircase framework
 * (Exo Ape), a crosshair industry grid (Dogstudio) and signed mono reasons.
 */
export function AiPage({ service, page }: ServicePageProps) {
  return (
    <main>
      <AiHero service={service} page={page} />
      <AiIntro service={service} page={page} />
      <AiOfferings service={service} page={page} />
      <AiSurfacesSignature page={page} />
      <AiProcess service={service} page={page} />
      <AiFocus service={service} page={page} />
      <AiWhy service={service} page={page} />
      <ServiceProof page={page} />
      <ServiceFaq page={page} title={service.title} />
      <ServiceCta service={service} page={page} />
    </main>
  );
}
