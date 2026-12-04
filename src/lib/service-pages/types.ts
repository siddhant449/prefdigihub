import type { ServiceKey } from "@/lib/content";

/**
 * Content for one /services/[slug] page. Headings are arrays of lines; wrap a
 * word or phrase in *asterisks* to set it in the serif accent (see `Accent`).
 * Copy rules: no em/en dashes, no invented numbers or unbacked claims.
 */
export type Point = { title: string; text: string };

export type SignatureKind = "seo-ai" | "ai-surfaces" | "social-engine" | "performance-flow" | "email-programs" | "web-chain" | "lead-funnel";

export type ServicePage = {
  key: ServiceKey;
  meta: { title: string; description: string };
  hero: {
    tags: string[];
    lines: string[];
    sub: string;
    chips: string[];
    primary: string; // opens the audit modal for this service
  };
  /** "What it is": a large statement, a short paragraph and 3 to 5 points */
  intro: { label: string; lines: string[]; body: string; points: Point[] };
  offerings: {
    label: string;
    lines: string[];
    body: string;
    items: { label: string; title: string; text: string }[];
  };
  /** the one module unique to this service */
  signature: {
    kind: SignatureKind;
    label: string;
    lines: string[];
    body: string;
    items: Point[];
    /** extra short labels the module can draw with (surfaces, formats, stages) */
    tokens?: string[];
    link?: { label: string; href: string };
  };
  process: { label: string; lines: string[]; body: string; steps: Point[] };
  /** optional: who it's for (industries), or what we measure */
  focus?: { label: string; lines: string[]; body?: string; kind: "industries" | "measures"; items: Point[] };
  why: { label: string; lines: string[]; body: string; items: Point[] };
  /** a real case study (content.ts caseStudies key) when one fits */
  proof?: "abc" | "tesse";
  faqs: { q: string; a: string }[];
  cta: { lines: string[]; body: string; primary: string; secondary: string };
};
