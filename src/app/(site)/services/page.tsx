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
const PageCta = dynamic(() => import("@/components/service/cta").then((m) => m.PageCta));

export default function ServicesPage() {
  return (
    <main>
      <ServicesHero />
      <Suspense>
        <ServicesChapters />
      </Suspense>
      <Suspense>
        <PageCta
          lines={["Not sure where to start?", "Start with *one audit*"]}
          body="We'll look at your search, ads, social and website together and tell you which service will move your numbers first."
          primary="Get your free growth audit"
          secondary="Talk to our team"
        />
      </Suspense>
    </main>
  );
}
