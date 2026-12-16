import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/document";
import { privacy } from "@/lib/legal";

export const metadata: Metadata = {
  title: privacy.name,
  description: privacy.description,
  alternates: { canonical: `/${privacy.slug}` },
};

export default function PrivacyPolicyPage() {
  return <LegalDocument page={privacy} />;
}
