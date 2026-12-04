import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Suspense } from "react";
import { about } from "@/lib/about";
import { AboutHero } from "@/components/about/hero";

export const metadata: Metadata = {
  title: about.meta.title,
  description: about.meta.description,
  alternates: { canonical: "/about" },
  openGraph: { title: "About Pref Digi Hub", description: about.meta.description, url: "/about" },
};

const AboutStory = dynamic(() => import("@/components/about/story").then((m) => m.AboutStory));
const AboutStats = dynamic(() => import("@/components/about/stats").then((m) => m.AboutStats));
const Clients = dynamic(() => import("@/components/sections/clients").then((m) => m.Clients));
const AboutPurpose = dynamic(() => import("@/components/about/purpose").then((m) => m.AboutPurpose));
const AboutValues = dynamic(() => import("@/components/about/values").then((m) => m.AboutValues));
const AboutHow = dynamic(() => import("@/components/about/how").then((m) => m.AboutHow));
const AboutTestimonials = dynamic(() => import("@/components/about/testimonials").then((m) => m.AboutTestimonials));
const FinalCta = dynamic(() => import("@/components/sections/final-cta").then((m) => m.FinalCta));

export default function AboutPage() {
  return (
    <main>
      <AboutHero />
      <Suspense>
        <AboutStory />
      </Suspense>
      <Suspense>
        <AboutStats />
      </Suspense>
      <Suspense>
        <Clients />
      </Suspense>
      <Suspense>
        <AboutPurpose />
      </Suspense>
      <Suspense>
        <AboutValues />
      </Suspense>
      <Suspense>
        <AboutHow />
      </Suspense>
      <Suspense>
        <AboutTestimonials />
      </Suspense>
      <Suspense>
        <FinalCta index="07" />
      </Suspense>
    </main>
  );
}
