import type { ServicePageProps } from "./types";
import { LeadFunnelSignature } from "../signature/lead-funnel";
import { ServiceProof } from "../proof";
import { ServiceFaq } from "../faq";
import { ServiceCta } from "../cta";
import { LeadsHero } from "../leads/hero";
import { LeadsIntro } from "../leads/intro";
import { LeadsOfferings } from "../leads/offerings";
import { LeadsFocus } from "../leads/focus";
import { LeadsProcess } from "../leads/process";
import { LeadsWhy } from "../leads/why";

/**
 * Lead Generation: indented statement hero, a footnoted paragraph, a big-prose
 * offerings grid, the navy funnel, industries that fly into place, a held
 * horizontal process track (kept away from the navy band), the two-tone why
 * list, the case line, FAQ and the drifting close.
 */
export function LeadsPage({ service, page }: ServicePageProps) {
  return (
    <main>
      <LeadsHero service={service} page={page} />
      <LeadsIntro service={service} page={page} />
      <LeadsOfferings service={service} page={page} />
      <LeadFunnelSignature page={page} />
      <LeadsFocus service={service} page={page} />
      <LeadsProcess service={service} page={page} />
      <LeadsWhy service={service} page={page} />
      <ServiceProof page={page} />
      <ServiceFaq page={page} title={service.title} />
      <ServiceCta service={service} page={page} />
    </main>
  );
}
