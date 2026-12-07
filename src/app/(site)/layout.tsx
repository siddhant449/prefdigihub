import dynamic from "next/dynamic";
import { Suspense, type ReactNode } from "react";
import { Navbar } from "@/components/sections/navbar";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { Grain } from "@/components/ui/atmosphere";

/*
 * Shared chrome for every page: reading bar, navbar, footer and the phone
 * contact bar. The footer and contact bar are code-split (below the fold).
 */
const Footer = dynamic(() => import("@/components/sections/footer").then((m) => m.Footer));
const MobileContactBar = dynamic(() =>
  import("@/components/ui/mobile-contact-bar").then((m) => m.MobileContactBar),
);

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <ScrollProgress />
      <Grain />
      <Navbar />
      {children}
      <Suspense>
        <Footer />
      </Suspense>
      <Suspense>
        <MobileContactBar />
      </Suspense>
    </>
  );
}
