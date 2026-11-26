import dynamic from "next/dynamic";
import { Suspense } from "react";
import { Navbar } from "@/components/sections/navbar";
import { Hero } from "@/components/sections/hero";
import { ScrollProgress } from "@/components/ui/scroll-progress";

/*
 * Above the fold (navbar + hero) ships in the main bundle. Everything below is
 * code-split and wrapped in its own Suspense boundary: the HTML is still fully
 * server-rendered (good for SEO), but React hydrates each section as a separate,
 * interruptible task instead of one long one, and the JS for lower sections
 * loads in parallel without blocking the hero.
 */
const Clients = dynamic(() => import("@/components/sections/clients").then((m) => m.Clients));
const Services = dynamic(() => import("@/components/sections/services").then((m) => m.Services));
const KineticBand = dynamic(() => import("@/components/sections/kinetic-band").then((m) => m.KineticBand));
const AiSearch = dynamic(() => import("@/components/sections/ai-search").then((m) => m.AiSearch));
const Process = dynamic(() => import("@/components/sections/process").then((m) => m.Process));
const Results = dynamic(() => import("@/components/sections/results").then((m) => m.Results));
const Comparison = dynamic(() => import("@/components/sections/comparison").then((m) => m.Comparison));
const FinalCta = dynamic(() => import("@/components/sections/final-cta").then((m) => m.FinalCta));
const Footer = dynamic(() => import("@/components/sections/footer").then((m) => m.Footer));
const MobileContactBar = dynamic(() =>
  import("@/components/ui/mobile-contact-bar").then((m) => m.MobileContactBar),
);

export default function Home() {
  return (
    <>
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        <Suspense>
          <Clients />
        </Suspense>
        <Suspense>
          <Services />
        </Suspense>
        <Suspense>
          <KineticBand />
        </Suspense>
        <Suspense>
          <AiSearch />
        </Suspense>
        <Suspense>
          <Process />
        </Suspense>
        <Suspense>
          <Results />
        </Suspense>
        <Suspense>
          <Comparison />
        </Suspense>
        <Suspense>
          <FinalCta />
        </Suspense>
      </main>
      <Suspense>
        <Footer />
      </Suspense>
      <Suspense>
        <MobileContactBar />
      </Suspense>
    </>
  );
}
