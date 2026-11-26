"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useLenis } from "lenis/react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { RollLink } from "@/components/ui/text/roll-link";
import { FooterNewsletter } from "@/components/visuals/footer-newsletter";
import { FooterWordmark } from "@/components/visuals/footer-wordmark";
import { askAi, contact, offices, serviceHref, services } from "@/lib/content";
import { dur, ease, inViewMargin, stagger } from "@/lib/motion";

const company = [
  { label: "About Us", href: "#process" },
  { label: "Case Studies", href: "#results" },
  { label: "Careers", href: "#" },
  { label: "Contact Us", href: "#contact" },
];

const legal = ["Privacy Policy", "Terms & Conditions", "Cookie Policy"];

const linkCls =
  "text-[16px] leading-[1.4] text-ink transition-colors hover:text-brand focus-visible:text-brand";

function Column({ title, children, i = 0 }: { title: string; children: ReactNode; i?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: inViewMargin }}
      transition={{ duration: dur.md, ease: ease.out, delay: i * stagger.items }}
    >
      <h4 className="font-sans text-[14px] font-medium tracking-normal text-slate">{title}</h4>
      <div className="mt-5 flex flex-col items-start gap-3">{children}</div>
    </motion.div>
  );
}

/** The wordmark rises out of the page edge as you arrive at the bottom. */
function WordmarkRise() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["55%", "0%"]);
  return (
    <div
      ref={ref}
      className="mt-[clamp(2.5rem,7svh,4.5rem)] overflow-hidden px-[clamp(0.75rem,1.6vw,1.5rem)] pb-[max(clamp(0.75rem,1.6vw,1.5rem),env(safe-area-inset-bottom))]"
    >
      <motion.div style={reduce ? undefined : { y }}>
        <FooterWordmark />
      </motion.div>
    </div>
  );
}

export function Footer() {
  const lenis = useLenis();
  const toTop = () => {
    if (lenis) lenis.scrollTo(0, { duration: 2.2 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative bg-mist pt-[clamp(4rem,12svh,8rem)]">
      <div className="container-x">
        <FooterNewsletter />

        {/* link grid */}
        <div className="mt-[clamp(3.5rem,9svh,6rem)] grid gap-12 border-t border-line pt-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1.1fr_0.8fr_1.1fr_1fr] lg:gap-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: inViewMargin }}
            transition={{ duration: dur.md, ease: ease.out }}
            className="flex flex-col items-start gap-5 sm:col-span-2 lg:col-span-1"
          >
            <a
              href="#top"
              aria-label="Pref Digi Hub, back to top"
              className="inline-flex rounded-md transition-opacity hover:opacity-80 focus-visible:opacity-80"
            >
              <BrandLogo tone="color" height={34} />
            </a>
            <p className="max-w-[34ch] text-[16px] leading-relaxed text-slate">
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

          <Column title="Our offices" i={4}>
            {offices.map((o) => (
              <div key={o.country} className="flex items-start gap-3">
                <span aria-hidden className="text-lg leading-none">
                  {o.flag}
                </span>
                <span>
                  <span className="block text-[16px] text-ink">{o.country}</span>
                  <span className="block text-[15px] text-slate">{o.city}</span>
                </span>
              </div>
            ))}
            <p className="mt-1 max-w-[30ch] text-[15px] leading-relaxed text-slate">
              Working with businesses globally: USA, UK, Europe, Middle East, Asia-Pacific and beyond.
            </p>
          </Column>
        </div>

        {/* ask AI about us */}
        <div className="mt-14 flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] text-slate">
            <span className="font-medium text-ink">Ask AI about us.</span> See what the assistants say about Pref Digi
            Hub.
          </p>
          <ul className="flex flex-wrap gap-2">
            {askAi.engines.map((e) => (
              <li key={e.name}>
                <a
                  href={e.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-[15px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white focus-visible:border-ink focus-visible:bg-ink focus-visible:text-white"
                >
                  {e.name}
                  <ArrowUpRight size={15} aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* bottom bar */}
        <div className="mt-8 flex flex-col gap-6 border-t border-line pt-8 text-[15px] text-slate sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Pref Digi Hub. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {legal.map((l) => (
              <RollLink
                key={l}
                href="#"
                className="text-[15px] leading-[1.4] text-slate transition-colors hover:text-ink focus-visible:text-ink"
              >
                {l}
              </RollLink>
            ))}
          </div>
          <button
            onClick={toTop}
            className="group flex w-fit items-center gap-3 rounded-full border border-ink/15 bg-white py-1.5 pr-1.5 pl-5 text-[15px] font-medium text-ink transition-colors hover:border-ink focus-visible:border-ink"
          >
            Back to top
            <span className="relative grid size-9 place-items-center overflow-hidden rounded-full bg-ink text-white transition-colors group-hover:bg-brand group-focus-visible:bg-brand">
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

      {/* the memorable part: an edge-to-edge wordmark sitting on the page edge */}
      <WordmarkRise />
    </footer>
  );
}
