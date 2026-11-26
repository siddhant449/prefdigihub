"use client";

import { motion } from "motion/react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { useLenis } from "lenis/react";
import { ArrowUp } from "lucide-react";
import { Magnetic } from "@/components/ui/magnetic";
import { FooterNewsletter } from "@/components/visuals/footer-newsletter";
import { FooterWordmark } from "@/components/visuals/footer-wordmark";
import { askAi, contact, offices, services } from "@/lib/content";
import { easeOutExpo } from "@/lib/utils";

const company = [
  { label: "About Us", href: "#process" },
  { label: "Case Studies", href: "#results" },
  { label: "Careers", href: "#" },
  { label: "Contact Us", href: "#contact" },
];

const legal = ["Privacy Policy", "Terms & Conditions", "Cookie Policy"];

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="group relative inline-flex overflow-hidden py-0.5 text-white/70 transition-colors hover:text-white"
    >
      <span className="relative">
        {children}
        <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-signal transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:origin-left group-hover:scale-x-100" />
      </span>
    </a>
  );
}

function Column({ title, children, delay = 0 }: { title: string; children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1, ease: easeOutExpo, delay }}
    >
      <h4 className="font-sans text-[15px] font-medium tracking-normal text-haze">{title}</h4>
      <div className="mt-5 flex flex-col items-start gap-3 text-[16px]">{children}</div>
    </motion.div>
  );
}

export function Footer() {
  const lenis = useLenis();
  const toTop = () => {
    if (lenis) lenis.scrollTo(0, { duration: 2.2 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative isolate overflow-hidden border-t border-white/[0.07] bg-ink pt-20 sm:pt-28">
      <div
        aria-hidden
        className="absolute -bottom-40 left-1/2 -z-10 h-[420px] w-[90vw] -translate-x-1/2 rounded-[50%] bg-cobalt/20 blur-[120px]"
      />

      <div className="container-x">
        <FooterNewsletter />

        <div className="mt-20 grid gap-12 border-t border-white/10 pt-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_0.8fr_1fr_1.1fr] lg:gap-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ duration: 1, ease: easeOutExpo }}
            className="sm:col-span-2 lg:col-span-1"
          >
            <a href="#top" aria-label="Pref Digi Hub, back to top" className="inline-flex transition-opacity hover:opacity-85">
              <BrandLogo height={38} />
            </a>
            <p className="mt-5 max-w-[34ch] text-[16px] leading-relaxed text-white/75">
              We help businesses build stronger digital visibility, attract the right audience and turn attention
              into measurable growth.
            </p>
          </motion.div>

          <Column title="Services" delay={0.05}>
            {services.map((s) => (
              <FooterLink key={s.key} href="#services">
                {s.title}
              </FooterLink>
            ))}
          </Column>

          <Column title="Company" delay={0.1}>
            {company.map((c) => (
              <FooterLink key={c.label} href={c.href}>
                {c.label}
              </FooterLink>
            ))}
          </Column>

          <Column title="Get in touch" delay={0.15}>
            <FooterLink href={contact.phoneHref}>{contact.phone}</FooterLink>
            <FooterLink href={contact.emailHref}>{contact.email}</FooterLink>
          </Column>

          <Column title="Our offices" delay={0.2}>
            {offices.map((o) => (
              <div key={o.country} className="flex items-start gap-3">
                <span aria-hidden className="text-lg leading-none">
                  {o.flag}
                </span>
                <span>
                  <span className="block text-white">{o.country}</span>
                  <span className="block text-[15px] text-white/75">{o.city}</span>
                </span>
              </div>
            ))}
            <p className="mt-2 max-w-[30ch] text-[15px] leading-relaxed text-white/70">
              Working with businesses globally: USA, UK, Europe, Middle East, Asia-Pacific and beyond.
            </p>
          </Column>
        </div>
      </div>

      {/* The memorable part */}
      <div className="mt-20 px-[clamp(0.75rem,2vw,1.5rem)] sm:mt-28">
        <FooterWordmark />
      </div>

      <div className="container-x">
        <div className="flex flex-col gap-6 border-t border-white/10 pt-8 pb-[max(2.5rem,env(safe-area-inset-bottom))] text-[15px] text-white/70 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <p>© 2026 Pref Digi Hub. All rights reserved.</p>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="text-white/65">Ask AI about us:</span>
              {askAi.engines.map((e) => (
                <a
                  key={e.name}
                  href={e.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/75 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:text-white"
                >
                  {e.name}
                </a>
              ))}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {legal.map((l) => (
              <FooterLink key={l} href="#">
                {l}
              </FooterLink>
            ))}
          </div>
          <Magnetic strength={0.4}>
            <button
              onClick={toTop}
              className="group flex items-center gap-3 rounded-full border border-white/15 py-2 pr-2 pl-5 text-white/80 transition-colors hover:border-signal hover:text-white"
            >
              Back to top
              <span className="relative grid size-9 place-items-center overflow-hidden rounded-full bg-white/10 transition-colors group-hover:bg-signal group-hover:text-ink">
                <ArrowUp
                  size={16}
                  className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-8"
                />
                <ArrowUp
                  size={16}
                  aria-hidden
                  className="absolute translate-y-8 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0"
                />
              </span>
            </button>
          </Magnetic>
        </div>
      </div>
    </footer>
  );
}
