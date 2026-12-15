import dynamic from "next/dynamic";
import { Suspense, type ReactNode } from "react";
import { Navbar } from "@/components/sections/navbar";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { Grain } from "@/components/ui/atmosphere";

/*
 * Shared chrome for every page: reading bar, navbar, footer and quick
 * contact (floating WhatsApp, phone bar). The footer and contacts are code-split (below the fold).
 */
const Footer = dynamic(() => import("@/components/sections/footer").then((m) => m.Footer));
const QuickContact = dynamic(() =>
  import("@/components/ui/quick-contact").then((m) => m.QuickContact),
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
        <QuickContact />
      </Suspense>
    </>
  );
}
