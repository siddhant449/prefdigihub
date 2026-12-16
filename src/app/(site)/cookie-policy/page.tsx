import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/document";
import { cookies } from "@/lib/legal";

export const metadata: Metadata = {
  title: cookies.name,
  description: cookies.description,
  alternates: { canonical: `/${cookies.slug}` },
};

export default function CookiePolicyPage() {
  return <LegalDocument page={cookies} />;
}
