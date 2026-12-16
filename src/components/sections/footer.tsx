"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useLenis } from "lenis/react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { RollLink } from "@/components/ui/text/roll-link";
import { SmartLink } from "@/components/ui/smart-link";
import { FooterNewsletter } from "@/components/visuals/footer-newsletter";
import { FooterWordmark } from "@/components/visuals/footer-wordmark";
import { openConsent } from "@/lib/consent";
import { askAi, contact, serviceHref, services } from "@/lib/content";
import { dur, ease, inViewMargin, stagger } from "@/lib/motion";
import { useDarkZone } from "@/lib/page-theme";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

const company = [
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Case Studies", href: "/#results" },
  { label: "Contact Us", href: "/#contact" },
];

// written out, not imported: the policies' full text stays out of the footer's bundle
const legal = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
  { label: "Cookie Policy", href: "/cookie-policy" },
];

// below lg the links get a 40px min height so they are comfortable tap targets
const linkCls =
  "text-[17px] leading-[1.4] max-md:text-[16px] text-white/85 transition-colors hover:text-ice focus-visible:text-ice max-lg:min-h-10 max-lg:items-center pointer-coarse:min-h-10 pointer-coarse:items-center";

function Column({ title, children, i = 0 }: { title: string; children: ReactNode; i?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: inViewMargin }}
      transition={{ duration: dur.md, ease: ease.out, delay: i * stagger.items }}
    >
      <h4 className="mono-label text-white/75">{title}</h4>
      <div className="mt-5 flex flex-col items-start gap-3 max-md:mt-2 max-md:gap-0">{children}</div>
    </motion.div>
  );
}

/**
 * Curtain: the wordmark layer sits under the footer panel and is held still on
 * screen (a scroll-linked counter-transform) while the panel's bottom edge
 * slides up off it. Transforms only, so the footer's height never changes.
 */
function WordmarkCurtain() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-100%", "0%"]);
  return (
    <div ref={ref} className="relative z-0">
      <motion.div
        style={reduce ? undefined : { y }}
        className="px-[clamp(0.75rem,1.6vw,1.5rem)] pt-[clamp(1.5rem,5svh,3.5rem)] pb-[max(clamp(0.75rem,1.6vw,1.5rem),env(safe-area-inset-bottom))]"
      >
        <FooterWordmark />
      </motion.div>
    </div>
  );
}

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  // keep the page backdrop navy down here
  useDarkZone(ref);
  const lenis = useLenis();
  const toTop = () => {
    if (lenis) lenis.scrollTo(0, { duration: 2.2 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer ref={ref} data-surface="dark" className="relative bg-navy text-white">
      {/* the panel: sits above the wordmark layer and slides off it like a curtain */}
      {/* full-bleed, square-edged (not another rounded panel); a hairline marks the curtain edge */}
      <div className="relative z-10 border-b border-white/10 bg-navy-2 pt-[clamp(4rem,12svh,8rem)] pb-[clamp(2rem,5svh,3rem)] max-md:pt-10 max-md:pb-6 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)]">
      <div className="relative container-x">
        <FooterNewsletter />

        {/* link grid */}
        <div className="mt-[clamp(3.5rem,9svh,6rem)] grid gap-12 border-t border-white/15 pt-12 max-md:mt-8 max-md:grid-cols-[1.25fr_1fr] max-md:gap-x-4 max-md:gap-y-6 max-md:pt-7 sm:grid-cols-2 lg:grid-cols-[1.5fr_1.1fr_0.8fr_1.1fr_1fr] lg:gap-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: inViewMargin }}
            transition={{ duration: dur.md, ease: ease.out }}
            className="flex flex-col items-start gap-5 max-md:col-span-2 max-md:gap-2.5 sm:col-span-2 lg:col-span-1"
          >
            <SmartLink
              href="/#top"
              aria-label="Pref Digi Hub, home"
              className="inline-flex rounded-md py-1.5 transition-opacity hover:opacity-80 focus-visible:opacity-80"
            >
              <BrandLogo tone="white" height={34} />
            </SmartLink>
            <p className="max-w-[34ch] text-[17px] leading-relaxed text-white/70 max-md:max-w-none max-md:text-[16px]">
              We help businesses build stronger digital visibility, attract the right audience and turn attention
              into measurable growth.
            </p>
          </motion.div>

          <Column title="Services" i={1}>
            {services.map((s) => (
              <RollLink key={s.key} href={serviceHref[s.key]} className={linkCls}>
                {s.title}
              </RollLink>
            ))}
          </Column>

          <Column title="Company" i={2}>
            {company.map((c) => (
              <RollLink key={c.label} href={c.href} className={linkCls}>
                {c.label}
              </RollLink>
            ))}
          </Column>

          <Column title="Get in touch" i={3}>
            <RollLink href={contact.phoneHref} className={linkCls}>
              {contact.phone}
            </RollLink>
            <RollLink href={contact.emailHref} className={linkCls}>
              {contact.email}
            </RollLink>
            <RollLink href={contact.whatsapp.href} target="_blank" rel="noopener noreferrer" className={linkCls}>
              Chat on WhatsApp
            </RollLink>
          </Column>

          <Column title="Worldwide" i={4}>
            <p className="max-w-[30ch] text-[16px] leading-relaxed text-white/70 max-md:pt-2 max-md:text-[15px]">
              Working with businesses globally: USA, UK, Europe, Middle East, Asia-Pacific and beyond.
            </p>
          </Column>
        </div>

        {/* ask AI about us */}
        <div className="mt-14 flex flex-col gap-4 border-t border-white/15 pt-8 max-md:mt-6 max-md:gap-3 max-md:pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[16px] text-white/70">
            <span className="mono-label mr-2 text-white">Ask AI about us</span> See what the assistants say about Pref
            Digi Hub.
          </p>
          <ul className="flex flex-wrap gap-2">
            {askAi.engines.map((e) => (
              <li key={e.name}>
                <a
                  href={e.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-4 py-2 text-[16px] font-medium text-white transition-colors hover:border-white hover:bg-surface hover:text-navy focus-visible:border-white focus-visible:bg-surface focus-visible:text-navy"
                >
                  {e.name}
                  <ArrowUpRight size={15} aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* bottom bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-white/15 pt-8 text-[16px] text-white/70 max-md:mt-5 max-md:gap-x-2 max-md:gap-y-2 max-md:pt-4">
          <p className="mono-label max-sm:text-[13px]! max-sm:tracking-normal!">© 2026 Pref Digi Hub</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 max-lg:order-last max-lg:w-full max-sm:grid max-sm:grid-cols-2 max-sm:justify-items-start max-sm:gap-y-0">
            {legal.map((l) => (
              <RollLink
                key={l.href}
                href={l.href}
                className="text-[16px] leading-[1.4] text-white/70 transition-colors max-sm:text-[15px] hover:text-white focus-visible:text-white max-lg:min-h-10 max-lg:items-center pointer-coarse:min-h-10 pointer-coarse:items-center"
              >
                {l.label}
              </RollLink>
            ))}
            <button
              id="cookie-settings"
              type="button"
              onClick={openConsent}
              className="inline-flex text-[16px] leading-[1.4] text-white/70 transition-colors max-sm:text-[15px] hover:text-white focus-visible:text-white max-lg:min-h-10 max-lg:items-center pointer-coarse:min-h-10 pointer-coarse:items-center"
            >
              Cookie settings
            </button>
          </div>
          <button
            onClick={toTop}
            className="group flex w-fit items-center gap-3 whitespace-nowrap rounded-full border border-white/20 bg-white/[0.04] py-1.5 pr-1.5 pl-5 max-sm:gap-2 max-sm:pl-4 text-[16px] font-medium text-white transition-colors hover:border-white focus-visible:border-white"
          >
            Back to top
            <span className="relative grid size-9 place-items-center overflow-hidden rounded-full bg-ice text-navy transition-colors group-hover:bg-surface group-focus-visible:bg-surface">
              <ArrowUp
                size={16}
                aria-hidden
                className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-8"
              />
              <ArrowUp
                size={16}
                aria-hidden
                className="absolute translate-y-8 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0"
              />
            </span>
          </button>
        </div>
      </div>

      </div>

      {/* the memorable part: an edge-to-edge wordmark revealed under the panel */}
      <WordmarkCurtain />
    </footer>
  );
}
