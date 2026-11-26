"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useLenis } from "lenis/react";
import {
  ArrowRight,
  BarChart3,
  ChevronDown,
  Code2,
  Filter,
  Mail,
  MessagesSquare,
  Phone,
  Search,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { caseStudies, contact, navLinks, services, type ServiceKey } from "@/lib/content";
import { cn, easeOutExpo } from "@/lib/utils";
import { useAudit } from "@/components/providers/audit-modal";
import { BrandLogo } from "@/components/ui/brand-logo";

export const serviceIcons: Record<ServiceKey, LucideIcon> = {
  seo: Search,
  ai: Sparkles,
  social: Users,
  performance: BarChart3,
  email: Mail,
  webdev: Code2,
  leads: Filter,
};

export function Logo({ className }: { className?: string; tone?: "light" | "dark" }) {
  return (
    <a
      href="#top"
      aria-label="Pref Digi Hub, back to top"
      className={cn("flex items-center transition-opacity hover:opacity-85 focus-visible:opacity-85", className)}
    >
      <BrandLogo height={32} className="max-sm:!h-[28px] max-sm:!w-[159px]" />
    </a>
  );
}

export function Navbar() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { open } = useAudit();
  const lenis = useLenis();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > 500 && y > prev && !megaOpen && !mobileOpen);
  });

  useEffect(() => {
    if (mobileOpen) lenis?.stop();
    else lenis?.start();
  }, [mobileOpen, lenis]);

  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMegaOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [megaOpen]);

  const featured = caseStudies[0];

  return (
    <>
      {/* Dim the page while the menu is open so nothing bleeds through */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            className="fixed inset-0 z-[58] hidden bg-ink/75 backdrop-blur-sm lg:block"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setMegaOpen(false)}
            aria-hidden
          />
        )}
      </AnimatePresence>

      <motion.header
        className="fixed inset-x-0 top-0 z-[60]"
        animate={{ y: hidden ? "-110%" : "0%" }}
        transition={{ duration: 0.55, ease: easeOutExpo }}
        onMouseLeave={() => setMegaOpen(false)}
      >
        <div
          className={cn(
            "border-b bg-ink transition-shadow duration-500",
            scrolled ? "border-white/10 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.6)]" : "border-transparent",
          )}
        >
          <nav className="container-x flex h-[76px] items-center justify-between gap-6" aria-label="Main">
            <Logo />

            <ul className="hidden h-full items-center gap-1 lg:flex">
              <li className="h-full">
                <button
                  className={cn(
                    "relative flex h-full items-center gap-1.5 px-4 text-base font-medium transition-colors",
                    megaOpen ? "text-white" : "text-white/85 hover:text-white",
                  )}
                  aria-expanded={megaOpen}
                  aria-controls="mega-services"
                  onMouseEnter={() => setMegaOpen(true)}
                  onClick={() => setMegaOpen((v) => !v)}
                >
                  Services
                  <ChevronDown size={16} className={cn("transition-transform duration-300", megaOpen && "rotate-180")} />
                  {megaOpen && (
                    <motion.span layoutId="nav-underline" className="absolute inset-x-4 bottom-0 h-[3px] rounded-full bg-signal" />
                  )}
                </button>
              </li>
              {navLinks.map((l) => (
                <li key={l.label} className="h-full" onMouseEnter={() => setMegaOpen(false)}>
                  <a
                    href={l.href}
                    className="group relative flex h-full items-center px-4 text-base font-medium text-white/85 transition-colors hover:text-white"
                  >
                    {l.label}
                    <span className="absolute inset-x-4 bottom-0 h-[3px] origin-left scale-x-0 rounded-full bg-signal transition-transform duration-300 group-hover:scale-x-100" />
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-3">
              <a
                href={contact.phoneHref}
                className="hidden items-center gap-2 text-[15px] font-medium text-white/85 transition hover:text-white xl:flex"
              >
                <Phone size={16} />
                {contact.phone}
              </a>
              <button
                onClick={() => open()}
                className="hidden rounded-full bg-signal px-5 py-3 text-[15px] font-semibold text-ink transition hover:bg-white sm:block"
              >
                Free growth audit
              </button>
              <button
                className="relative grid size-12 place-items-center rounded-full border border-white/20 lg:hidden"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((v) => !v)}
              >
                <span className={cn("absolute h-0.5 w-5 bg-white transition-transform duration-500", mobileOpen ? "rotate-45" : "-translate-y-1")} />
                <span className={cn("absolute h-0.5 w-5 bg-white transition-transform duration-500", mobileOpen ? "-rotate-45" : "translate-y-1")} />
              </button>
            </div>
          </nav>
        </div>

        {/* Mega menu: solid paper panel for full contrast */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              id="mega-services"
              className="absolute inset-x-0 top-full hidden origin-top border-b border-ink/10 bg-paper text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)] lg:block"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: easeOutExpo }}
            >
              <div className="container-x grid grid-cols-[1fr_380px] gap-10 py-10">
                <div>
                  <p className="text-[15px] font-semibold text-ink/60">Our services</p>
                  <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2 xl:grid-cols-3">
                    {services.map((s, i) => {
                      const Icon = serviceIcons[s.key];
                      return (
                        <motion.li
                          key={s.key}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.04 + i * 0.03, duration: 0.45, ease: easeOutExpo }}
                        >
                          <a
                            href="#services"
                            onClick={() => setMegaOpen(false)}
                            className="group flex items-start gap-4 rounded-2xl p-4 transition-colors hover:bg-white"
                          >
                            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-ink text-white transition-colors duration-300 group-hover:bg-cobalt">
                              <Icon size={20} />
                            </span>
                            <span className="min-w-0">
                              <span className="flex items-center gap-2 text-[17px] font-semibold">
                                {s.title}
                                <ArrowRight
                                  size={16}
                                  className="-translate-x-1 opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                                />
                              </span>
                              <span className="mt-1 block text-[15px] leading-snug text-ink/70">{s.short}</span>
                            </span>
                          </a>
                        </motion.li>
                      );
                    })}
                  </ul>
                </div>

                <motion.a
                  href="#results"
                  onClick={() => setMegaOpen(false)}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-cobalt p-7 text-white"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.12, duration: 0.5, ease: easeOutExpo }}
                >
                  <div className="pointer-events-none absolute -right-16 -bottom-16 size-56 rounded-full bg-signal/25 blur-3xl transition-transform duration-700 group-hover:scale-125" />
                  <div className="relative">
                    <p className="text-[15px] text-haze">Case study</p>
                    <p className="mt-2 font-display text-xl leading-tight font-semibold">{featured.client}</p>
                  </div>
                  <div className="relative mt-8 grid grid-cols-2 gap-4">
                    <div>
                      <p className="font-display text-3xl font-bold">26M+</p>
                      <p className="text-[15px] text-white/80">Impressions</p>
                    </div>
                    <div>
                      <p className="font-display text-3xl font-bold">3,065+</p>
                      <p className="text-[15px] text-white/80">Phone calls</p>
                    </div>
                  </div>
                  <span className="relative mt-8 inline-flex items-center gap-2 text-[15px] font-semibold">
                    Read the case study
                    <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </motion.a>
              </div>

              <div className="border-t border-ink/10">
                <div className="container-x flex items-center justify-between py-4 text-[15px]">
                  <div className="flex items-center gap-6 text-ink/75">
                    <a href={contact.phoneHref} className="flex items-center gap-2 hover:text-ink">
                      <Phone size={16} /> {contact.phone}
                    </a>
                    <a href={contact.emailHref} className="flex items-center gap-2 hover:text-ink">
                      <MessagesSquare size={16} /> {contact.email}
                    </a>
                  </div>
                  <button
                    onClick={() => {
                      setMegaOpen(false);
                      open();
                    }}
                    className="inline-flex items-center gap-2 font-semibold text-cobalt hover:text-ink"
                  >
                    Not sure where to start? Get a free growth audit
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-[55] flex flex-col bg-paper px-6 pt-24 pb-8 text-ink lg:hidden"
            initial={{ clipPath: "circle(0% at calc(100% - 48px) 38px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 48px) 38px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 48px) 38px)" }}
            transition={{ duration: 0.7, ease: easeOutExpo }}
            data-lenis-prevent
          >
            <div className="flex-1 overflow-y-auto">
              <p className="text-[15px] font-semibold text-ink/60">Services</p>
              <ul className="mt-3 space-y-1">
                {services.map((s, i) => {
                  const Icon = serviceIcons[s.key];
                  return (
                    <motion.li
                      key={s.key}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.15 + i * 0.04, ease: easeOutExpo, duration: 0.5 }}
                    >
                      <a
                        href="#services"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 py-2.5 text-lg font-semibold"
                      >
                        <span className="grid size-9 place-items-center rounded-lg bg-ink text-white">
                          <Icon size={17} />
                        </span>
                        {s.title}
                      </a>
                    </motion.li>
                  );
                })}
              </ul>
              <ul className="mt-6 space-y-1 border-t border-ink/10 pt-5">
                {navLinks.map((l, i) => (
                  <motion.li
                    key={l.label}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.45 + i * 0.05, ease: easeOutExpo, duration: 0.5 }}
                  >
                    <a href={l.href} onClick={() => setMobileOpen(false)} className="block py-2 text-xl font-medium">
                      {l.label}
                    </a>
                  </motion.li>
                ))}
              </ul>
            </div>
            <button
              onClick={() => {
                setMobileOpen(false);
                open();
              }}
              className="mt-6 w-full rounded-full bg-ink py-4 text-base font-semibold text-white"
            >
              Get a free growth audit
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
