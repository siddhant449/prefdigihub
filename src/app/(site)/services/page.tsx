import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Suspense } from "react";
import { ServicesHero } from "@/components/service/overview";

export const metadata: Metadata = {
  title: "Services",
  description:
    "SEO, AI Search Visibility, Social Media, Performance Marketing, Email, Web Development and Lead Generation, working as one growth system.",
  alternates: { canonical: "/services" },
};

const ServicesChapters = dynamic(() => import("@/components/service/overview").then((m) => m.ServicesChapters));
const AboutHow = dynamic(() => import("@/components/about/how").then((m) => m.AboutHow));
const FinalCta = dynamic(() => import("@/components/sections/final-cta").then((m) => m.FinalCta));

export default function ServicesPage() {
  return (
    <main>
      <ServicesHero />
      <Suspense>
        <ServicesChapters />
      </Suspense>
      <Suspense>
        <AboutHow />
      </Suspense>
      <Suspense>
        <FinalCta index="06" />
      </Suspense>
    </main>
  );
}
