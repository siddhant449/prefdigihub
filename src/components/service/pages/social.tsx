import type { ServicePageProps } from "./types";
import { SocialEngineSignature } from "../signature/social-engine";
import { ServiceProof } from "../proof";
import { ServiceFaq } from "../faq";
import { ServiceCta } from "../cta";
import { SocialHero } from "../social/hero";
import { SocialIntro } from "../social/intro";
import { SocialOfferings } from "../social/offerings";
import { SocialProcess } from "../social/process";
import { SocialFocus } from "../social/focus";
import { SocialWhy } from "../social/why";

/**
 * Social page: centered split-word hero with an opening band, a two-tone
 * statement list, offerings on a held horizontal track of format-shaped
 * tiles, the content engine (navy), tilted step cards, big prose measures,
 * a drifting staircase of reasons.
 */
export function SocialPage({ service, page }: ServicePageProps) {
  return (
    <main>
      <SocialHero service={service} page={page} />
      <SocialIntro service={service} page={page} />
      <SocialOfferings service={service} page={page} />
      <SocialEngineSignature page={page} />
      <SocialProcess service={service} page={page} />
      <SocialFocus service={service} page={page} />
      <SocialWhy service={service} page={page} />
      <ServiceProof page={page} />
      <ServiceFaq page={page} title={service.title} />
      <ServiceCta service={service} page={page} />
    </main>
  );
}
