import type { ServicePageProps } from "./types";
import { SeoHero } from "../seo/hero";
import { SeoIntro } from "../seo/intro";
import { SeoOfferings } from "../seo/offerings";
import { SeoAiSignature } from "../signature/seo-ai";
import { SeoProcess } from "../seo/process";
import { SeoFocus } from "../seo/focus";
import { SeoWhy } from "../seo/why";
import { ServiceProof } from "../proof";
import { ServiceFaq } from "../faq";
import { ServiceCta } from "../cta";

/**
 * SEO: sinking "Search" wordmark hero (Rejouice), right-half statement
 * (Exo Ape), sticky offerings with clip wipes, the navy Google/AI band,
 * key-value process rows with drawing rules (Rejouice), one centered line of
 * giant measures, and a "+" grid of reasons (Hello Monday).
 */
export function SeoPage({ service, page }: ServicePageProps) {
  return (
    <main>
      <SeoHero service={service} page={page} />
      <SeoIntro service={service} page={page} />
      <SeoOfferings page={page} />
      <SeoAiSignature page={page} />
      <SeoProcess service={service} page={page} />
      <SeoFocus service={service} page={page} />
      <SeoWhy service={service} page={page} />
      <ServiceProof page={page} />
      <ServiceFaq page={page} title={service.title} />
      <ServiceCta service={service} page={page} />
    </main>
  );
}
