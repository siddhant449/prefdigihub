import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { AuditModalProvider } from "@/components/providers/audit-modal";
import { IntroProvider } from "@/components/providers/intro";
import { Preloader } from "@/components/preloader";
import "./globals.css";

// Panchang — a wide display face from Indian Type Foundry. Width reads as reach.
const panchang = localFont({
  variable: "--font-panchang",
  display: "swap",
  src: [
    // Two weights cover the whole scale: 500 resolves to 600, 700 resolves to 800.
    { path: "../fonts/Panchang-600.woff2", weight: "600" },
    { path: "../fonts/Panchang-800.woff2", weight: "800" },
  ],
});

// Switzer — a quiet neo-grotesk for reading.
const switzer = localFont({
  variable: "--font-switzer",
  display: "swap",
  src: [
    { path: "../fonts/Switzer-400.woff2", weight: "400" },
    { path: "../fonts/Switzer-500.woff2", weight: "500" },
    { path: "../fonts/Switzer-600.woff2", weight: "600" },
  ],
});

export const metadata: Metadata = {
  title: "Pref Digi Hub | Digital Growth, Engineered",
  description:
    "SEO, AI Search Visibility, Social Media, Performance Marketing, Email, Web Development and Lead Generation. One growth system that gets you found, chosen and paid.",
};

export const viewport: Viewport = {
  themeColor: "#08081C",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${panchang.variable} ${switzer.variable}`} suppressHydrationWarning>
      <head>
        {/* Runs before first paint: skip the intro on repeat visits in this session. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("pdh-intro-seen"))document.documentElement.classList.add("intro-seen")}catch(e){}`,
          }}
        />
      </head>
      <body className="grain">
        <SmoothScroll>
          <IntroProvider>
            <AuditModalProvider>
              <Preloader />
              {children}
            </AuditModalProvider>
          </IntroProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
