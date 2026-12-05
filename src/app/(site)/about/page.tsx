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
const AboutPurpose = dynamic(() => import("@/components/about/purpose").then((m) => m.AboutPurpose));
const AboutValues = dynamic(() => import("@/components/about/values").then((m) => m.AboutValues));
const AboutTestimonials = dynamic(() => import("@/components/about/testimonials").then((m) => m.AboutTestimonials));
const PageCta = dynamic(() => import("@/components/service/cta").then((m) => m.PageCta));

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
        <AboutPurpose />
      </Suspense>
      <Suspense>
        <AboutValues />
      </Suspense>
      <Suspense>
        <AboutTestimonials />
      </Suspense>
      <Suspense>
        <PageCta
          lines={["Let's write the next", "chapter of *your growth*"]}
          body="Tell us where your business is today and where you want it to be. We'll show you the clearest path there."
          primary="Get your free growth audit"
          secondary="Talk to our team"
        />
      </Suspense>
    </main>
  );
}
