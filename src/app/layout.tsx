import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { AuditModalProvider } from "@/components/providers/audit-modal";
import { IntroProvider } from "@/components/providers/intro";
import { Preloader } from "@/components/preloader";
import { Cursor } from "@/components/motion/cursor";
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

export const metadata: Metadata = {
  title: "Pref Digi Hub | Digital Growth, Engineered",
  description:
    "SEO, AI Search Visibility, Social Media, Performance Marketing, Email, Web Development and Lead Generation. One growth system that gets you found, chosen and paid.",
};

export const viewport: Viewport = {
  themeColor: "#F5F6F8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${general.variable} ${GeistSans.variable}`} suppressHydrationWarning>
      <head>
        {/* Runs before first paint: skip the intro on repeat visits in this session. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("pdh-intro-seen"))document.documentElement.classList.add("intro-seen")}catch(e){}`,
          }}
        />
      </head>
      <body>
        <SmoothScroll>
          <IntroProvider>
            <AuditModalProvider>
              <Preloader />
              {children}
              <Cursor />
            </AuditModalProvider>
          </IntroProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
