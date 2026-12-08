import type { ServicePageProps } from "./types";
import { WebChainSignature } from "../signature/web-chain";
import { ServiceProof } from "../proof";
import { ServiceFaq } from "../faq";
import { ServiceCta } from "../cta";
import { WebHero } from "../webdev/hero";
import { WebIntro } from "../webdev/intro";
import { WebOfferings } from "../webdev/offerings";
import { WebProcess } from "../webdev/process";
import { WebFocus } from "../webdev/focus";
import { WebWhy } from "../webdev/why";

/**
 * Web Development page composition, built from the reference study:
 * Exo Ape three-line hero · Hello Monday serif title + footnoted qualities ·
 * Stripe-style disclosure rows · marketing chain (signature, navy) ·
 * Dogstudio scattered steps · Darkroom capability columns · serif-numeral
 * reasons · FAQ · close.
 */
export function WebdevPage({ service, page }: ServicePageProps) {
  return (
    <main>
      <WebHero service={service} page={page} />
      <WebIntro page={page} />
      <WebOfferings page={page} />
      <WebChainSignature page={page} />
      <WebProcess page={page} />
      <WebFocus page={page} />
      <WebWhy page={page} />
      <ServiceProof page={page} />
      <ServiceFaq page={page} title={service.title} />
      <ServiceCta service={service} page={page} />
    </main>
  );
}
