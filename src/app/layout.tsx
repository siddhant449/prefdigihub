import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { AuditModalProvider } from "@/components/providers/audit-modal";
import { IntroProvider } from "@/components/providers/intro";
import { Warmup } from "@/components/providers/warmup";
import { MotionPreference } from "@/components/providers/motion-preference";
import { Preloader } from "@/components/preloader";
import { Cursor } from "@/components/motion/cursor";
import { googleTagScript } from "@/lib/consent-script";
import { nightScript } from "@/lib/night-script";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// General Sans (Indian Type Foundry, Fontshare): the display face.
const general = localFont({
  variable: "--font-general",
  display: "swap",
  src: [
    { path: "../fonts/GeneralSans-500.woff2", weight: "500" },
    { path: "../fonts/GeneralSans-600.woff2", weight: "600" },
  ],
});

// Geist for body copy and Geist Mono for micro-labels, latin subset only (the
// geist package shipped the full variable files, ~70KB each).
const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });

// Instrument Serif (OFL): editorial accent for emphasis words in headlines,
// mixed into General Sans the way the reference studios pair grotesk + serif.
const serif = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Pref Digi Hub | Digital Growth, Engineered", template: "%s | Pref Digi Hub" },
  description:
    "SEO, AI Search Visibility, Social Media, Performance Marketing, Email, Web Development and Lead Generation. One growth system that gets you found, chosen and paid.",
};

export const viewport: Viewport = {
  themeColor: "#F5F6F8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${general.variable} ${sans.variable} ${mono.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        {/* Cookie choice, then Google Tag Manager. Keep it the only Google tag on the page. */}
        <script dangerouslySetInnerHTML={{ __html: googleTagScript }} />
        {/* Runs before first paint: night mode, so the page never flashes the wrong theme. */}
        <script dangerouslySetInnerHTML={{ __html: nightScript }} />
        {/* Runs before first paint: the intro plays only on a first visit that starts on the home page. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(location.pathname!=="/"||sessionStorage.getItem("pdh-intro-seen"))document.documentElement.classList.add("intro-seen")}catch(e){}`,
          }}
        />
      </head>
      <body>
        <SmoothScroll>
          <IntroProvider>
            <AuditModalProvider>
              <MotionPreference>
                <Preloader />
                {children}
                <Cursor />
              </MotionPreference>
              <Warmup />
            </AuditModalProvider>
          </IntroProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
