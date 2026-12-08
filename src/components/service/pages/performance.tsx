import type { ServicePageProps } from "./types";
import { PerformanceFlowSignature } from "../signature/performance-flow";
import { ServiceProof } from "../proof";
import { ServiceFaq } from "../faq";
import { ServiceCta } from "../cta";
import { PerformanceHero } from "../performance/hero";
import { PerformanceIntro } from "../performance/intro";
import { PerformanceOfferings } from "../performance/offerings";
import { PerformanceProcess } from "../performance/process";
import { PerformanceFocus } from "../performance/focus";
import { PerformanceWhy } from "../performance/why";

/**
 * Performance page: an uppercase poster hero that splits apart on scroll, an
 * indented statement, caption and paragraph rows with pills, the spend to
 * outcome ribbon (navy), a stage ledger, an industries statement with a plain
 * list, scattered editorial reasons, then the real case study.
 */
export function PerformancePage({ service, page }: ServicePageProps) {
  return (
    <main>
      <PerformanceHero service={service} page={page} />
      <PerformanceIntro service={service} page={page} />
      <PerformanceOfferings service={service} page={page} />
      <PerformanceFlowSignature page={page} />
      <PerformanceProcess service={service} page={page} />
      <PerformanceFocus service={service} page={page} />
      <PerformanceWhy service={service} page={page} />
      <ServiceProof page={page} />
      <ServiceFaq page={page} title={service.title} />
      <ServiceCta service={service} page={page} />
    </main>
  );
}
