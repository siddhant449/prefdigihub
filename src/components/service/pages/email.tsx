import type { ServicePageProps } from "./types";
import { EmailProgramsSignature } from "../signature/email-programs";
import { ServiceProof } from "../proof";
import { ServiceFaq } from "../faq";
import { ServiceCta } from "../cta";
import { EmailHero } from "../email/hero";
import { EmailIntro } from "../email/intro";
import { EmailOfferings } from "../email/offerings";
import { EmailProcess } from "../email/process";
import { EmailFocus } from "../email/focus";
import { EmailWhy } from "../email/why";

/**
 * Email page composition, built from the reference study:
 * Hello Monday serif hero · 14islands label + statement · 14islands two-tone
 * list · programs (signature) · Hello Monday code-of-honor grid · Rejouice
 * tilted word cards · Cuberto benefit rows on a navy panel · FAQ · close.
 */
export function EmailPage({ service, page }: ServicePageProps) {
  return (
    <main>
      <EmailHero service={service} page={page} />
      <EmailIntro service={service} page={page} />
      <EmailOfferings page={page} />
      <EmailProgramsSignature page={page} />
      <EmailProcess page={page} />
      <EmailFocus page={page} />
      <EmailWhy page={page} />
      <ServiceProof page={page} />
      <ServiceFaq page={page} title={service.title} />
      <ServiceCta service={service} page={page} />
    </main>
  );
}
