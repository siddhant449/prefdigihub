"use client";

import type { ServicePage, SignatureKind } from "@/lib/service-pages";
import { SeoAiSignature } from "./seo-ai";

/** Each service's one unique module, picked by `signature.kind`. */
const modules: Partial<Record<SignatureKind, (p: { page: ServicePage }) => React.JSX.Element>> = {
  "seo-ai": SeoAiSignature,
};

export function ServiceSignature({ page }: { page: ServicePage }) {
  const M = modules[page.signature.kind];
  return M ? <M page={page} /> : null;
}
