"use client";

import type { ServicePage, SignatureKind } from "@/lib/service-pages";
import { SeoAiSignature } from "./seo-ai";
import { AiSurfacesSignature } from "./ai-surfaces";
import { SocialEngineSignature } from "./social-engine";
import { PerformanceFlowSignature } from "./performance-flow";
import { EmailProgramsSignature } from "./email-programs";
import { WebChainSignature } from "./web-chain";
import { LeadFunnelSignature } from "./lead-funnel";

/** Each service's one unique module, picked by `signature.kind`. */
const modules: Record<SignatureKind, (p: { page: ServicePage }) => React.JSX.Element> = {
  "seo-ai": SeoAiSignature,
  "ai-surfaces": AiSurfacesSignature,
  "social-engine": SocialEngineSignature,
  "performance-flow": PerformanceFlowSignature,
  "email-programs": EmailProgramsSignature,
  "web-chain": WebChainSignature,
  "lead-funnel": LeadFunnelSignature,
};

export function ServiceSignature({ page }: { page: ServicePage }) {
  const M = modules[page.signature.kind];
  return M ? <M page={page} /> : null;
}
