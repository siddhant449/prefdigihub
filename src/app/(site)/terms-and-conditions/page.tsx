import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/document";
import { terms } from "@/lib/legal";

export const metadata: Metadata = {
  title: terms.name,
  description: terms.description,
  alternates: { canonical: `/${terms.slug}` },
};

export default function TermsPage() {
  return <LegalDocument page={terms} />;
}
