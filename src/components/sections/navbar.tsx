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
  Moon,
  Sun,
  Phone,
  Search,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { caseStudies, contact, navLinks, serviceHref, services, type CaseStat, type ServiceKey } from "@/lib/content";
import { SmartLink } from "@/components/ui/smart-link";
import { usePathname } from "next/navigation";
import { cn, easeOutExpo } from "@/lib/utils";
import { useAudit } from "@/components/providers/audit-modal";
import { BrandLogo } from "@/components/ui/brand-logo";
import { usePageTheme } from "@/lib/page-theme";
import { toggleNight, useNight } from "@/lib/night";

export const serviceIcons: Record<ServiceKey, LucideIcon> = {
  seo: Search,
  ai: Sparkles,
  social: Users,
  performance: BarChart3,
  email: Mail,
  webdev: Code2,
  leads: Filter,
};

/** Case stat as text, e.g. 26M+, 153,241+ (same rules as the case studies). */
function formatStat(st: CaseStat) {
  const n = (st.value ?? 0).toLocaleString("en-US", { maximumFractionDigits: st.decimals ?? 0 });
  return `${st.prefix ?? ""}${n}${st.suffix ?? ""}`;
}

export function Logo({ className, dark = false }: { className?: string; dark?: boolean }) {
  return (
    <SmartLink
      href="/#top"
      aria-label="Pref Digi Hub, home"
      className={cn("relative flex min-h-11 items-center transition-opacity hover:opacity-85 focus-visible:opacity-85", className)}
    >
      {/* colour and white versions crossfade with the page theme */}
      <BrandLogo
        tone="color"
        height={32}
        className={cn("transition-opacity duration-700 max-sm:!h-[28px] max-sm:!w-[159px]", dark && "opacity-0")}
      />
      <BrandLogo
        tone="white"
        height={32}
        className={cn(
          "absolute inset-0 transition-opacity duration-700 max-sm:!h-[28px] max-sm:!w-[159px]",
          !dark && "opacity-0",
        )}
      />
    </SmartLink>
  );
}

const MotionLink = motion.create(SmartLink);

export function Navbar() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const theme = usePageTheme();
  // the bar turns navy over dark sections, unless the light mega menu is open
  const dark = theme === "dark";
  const night = useNight();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { open } = useAudit();
  const lenis = useLenis();
  const pathname = usePathname();

  // a route change closes both menus (render-time reset, no effect needed)
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMegaOpen(false);
    setMobileOpen(false);
  }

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
  // the card shows two real metrics from the case data (Impressions + Conversions when present)
  const featuredStats = featured.stats
    .filter((st) => st.value !== null && (st.label === "Impressions" || st.label === "Conversions"))
    .slice(0, 2);

  return (
    <>
      {/* Dim the page while the menu is open so nothing bleeds through */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            className="fixed inset-0 z-[58] hidden bg-ink/35 xl:block"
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
        {/* solid mist bar once scrolled (no backdrop blur: it re-filters on every scroll frame) */}
        <div
          className={cn(
            "border-b transition-colors duration-500",
            megaOpen
              ? "border-line bg-mist"
              : dark
                ? "border-white/10 bg-navy"
                : scrolled
                  ? "border-line bg-mist"
                  : "border-transparent bg-transparent",
          )}
        >
          <nav className="container-x flex h-[76px] items-center justify-between gap-6" aria-label="Main">
            <Logo dark={dark || night} />

            {/* floating pill of links (Unanim / Markage style) */}
            <ul className="relative hidden items-center gap-0.5 rounded-full border border-line bg-surface p-1.5 shadow-[var(--shadow-card)] xl:flex">
              <li>
                <button
                  className={cn(
                    "relative flex items-center gap-1.5 rounded-full px-4 py-2 text-[15px] font-medium whitespace-nowrap transition-colors duration-300",
                    megaOpen
                      ? "bg-ink text-on-ink"
                      : "text-ink hover:bg-ink hover:text-on-ink focus-visible:bg-ink focus-visible:text-on-ink",
                  )}
                  aria-expanded={megaOpen}
                  aria-controls="mega-services"
                  onMouseEnter={() => setMegaOpen(true)}
                  onClick={() => setMegaOpen((v) => !v)}
                >
                  Services
                  <ChevronDown size={15} className={cn("transition-transform duration-300", megaOpen && "rotate-180")} />
                </button>
              </li>
              {navLinks.map((l) => (
                <li key={l.label} onMouseEnter={() => setMegaOpen(false)}>
                  <SmartLink
                    href={l.href}
                    aria-current={pathname === l.href ? "page" : undefined}
                    className="block rounded-full px-4 py-2 text-[15px] font-medium whitespace-nowrap text-ink transition-colors duration-300 hover:bg-ink hover:text-on-ink focus-visible:bg-ink focus-visible:text-on-ink aria-[current=page]:bg-ink aria-[current=page]:text-on-ink"
                  >
                    {l.label}
                  </SmartLink>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-3">
              <ThemeToggle night={night} dark={dark} />
              <a
                href={contact.phoneHref}
                className={cn(
                  "hidden items-center gap-2 text-[15px] font-medium transition-colors duration-500 xl:flex",
                  dark ? "text-white hover:text-ice focus-visible:text-ice" : "text-ink hover:text-brand focus-visible:text-brand",
                )}
              >
                <Phone size={16} />
                {contact.phone}
              </a>
              <button
                onClick={() => open()}
                className="hidden rounded-full bg-brand px-5 py-3 text-[15px] font-semibold whitespace-nowrap text-white transition-colors hover:bg-ink hover:text-on-ink focus-visible:bg-ink focus-visible:text-on-ink sm:block"
              >
                Free growth audit
              </button>
              <button
                className="relative grid size-12 place-items-center rounded-full border border-ink/15 bg-surface xl:hidden"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((v) => !v)}
              >
                <span className={cn("absolute h-0.5 w-5 bg-ink transition-transform duration-500", mobileOpen ? "rotate-45" : "-translate-y-1")} />
                <span className={cn("absolute h-0.5 w-5 bg-ink transition-transform duration-500", mobileOpen ? "-rotate-45" : "translate-y-1")} />
              </button>
            </div>
          </nav>
        </div>

        {/* Mega menu (xl+): a ruled ledger of the seven services and the featured case */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              id="mega-services"
              className="absolute inset-x-0 top-full hidden origin-top border-b border-line bg-surface text-ink shadow-[0_40px_80px_-30px_rgba(6,22,63,0.45)] xl:block"
              initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
              animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
              exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)", transition: { duration: 0.25 } }}
              transition={{ duration: 0.55, ease: easeOutExpo }}
            >
              <div className="container-x grid grid-cols-[1fr_400px] gap-12 py-10">
                <div>
                  <div className="mono-label flex items-baseline justify-between border-b border-line pb-3 text-slate">
                    <span>
                      <span className="text-ink">(02)</span> Services
                    </span>
                    <SmartLink
                      href="/services"
                      onClick={() => setMegaOpen(false)}
                      className="rounded-full text-ink underline decoration-line underline-offset-4 transition-colors hover:text-brand hover:decoration-brand focus-visible:text-brand"
                    >
                      All services
                    </SmartLink>
                  </div>
                  <ul className="grid grid-cols-2 gap-x-10">
                    {services.map((s, i) => {
                      const Icon = serviceIcons[s.key];
                      return (
                        <motion.li
                          key={s.key}
                          className="border-b border-line"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.06 + i * 0.035, duration: 0.5, ease: easeOutExpo }}
                        >
                          <SmartLink
                            href={serviceHref[s.key]}
                            onClick={() => setMegaOpen(false)}
                            className="group grid grid-cols-[2.25rem_1fr_auto] items-center gap-3 rounded-xl px-2 py-3.5 transition-colors hover:bg-mist focus-visible:bg-mist"
                          >
                            <span className="mono-label text-slate">{String(i + 1).padStart(2, "0")}</span>
                            <span className="min-w-0">
                              <span className="block font-display text-[19px] leading-tight font-medium tracking-[-0.02em] whitespace-nowrap transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-1.5">
                                {s.title}
                              </span>
                              <span className="mt-0.5 line-clamp-2 block text-[14px] leading-snug text-slate">{s.short}</span>
                            </span>
                            <span className="grid size-9 place-items-center rounded-full border border-line text-brand transition-colors duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-white">
                              <Icon size={16} />
                            </span>
                          </SmartLink>
                        </motion.li>
                      );
                    })}
                  </ul>
                </div>

                <MotionLink
                  href="/#results"
                  data-surface="dark"
                  onClick={() => setMegaOpen(false)}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-[28px] bg-navy p-7 text-white"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.12, duration: 0.55, ease: easeOutExpo }}
                >
                  <div className="pointer-events-none absolute -right-16 -bottom-16 size-72 rounded-full bg-[radial-gradient(closest-side,rgba(59,156,187,0.45),transparent)] transition-transform duration-700 group-hover:scale-125" />
                  <div className="relative">
                    <p className="mono-label text-ice">(Case 01)</p>
                    <p className="mt-3 font-display text-2xl leading-tight font-medium tracking-[-0.02em]">{featured.client}</p>
                    <p className="em-serif mt-1 text-[17px] text-white/75">{featured.sector}</p>
                  </div>
                  <dl className="relative mt-8 grid grid-cols-2 gap-4 border-t border-white/15 pt-5">
                    {featuredStats.map((st) => (
                      <div key={st.label}>
                        <dt className="mono-label text-ice">{st.label}</dt>
                        <dd className="mt-1 font-display text-3xl font-medium tracking-[-0.03em] whitespace-nowrap">
                          {formatStat(st)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <span className="relative mt-8 inline-flex items-center gap-2 text-[15px] font-semibold">
                    Read the case study
                    <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </MotionLink>
              </div>

              <div className="border-t border-line">
                <div className="container-x flex items-center justify-between py-4 text-[15px]">
                  <div className="flex items-center gap-6 text-slate">
                    <a href={contact.phoneHref} className="flex items-center gap-2 transition-colors hover:text-ink focus-visible:text-ink">
                      <Phone size={16} /> {contact.phone}
                    </a>
                    <a href={contact.emailHref} className="flex items-center gap-2 transition-colors hover:text-ink focus-visible:text-ink">
                      <MessagesSquare size={16} /> {contact.email}
                    </a>
                  </div>
                  <button
                    onClick={() => {
                      setMegaOpen(false);
                      open();
                    }}
                    className="inline-flex items-center gap-2 font-semibold text-brand transition-colors hover:text-ink focus-visible:text-ink"
                  >
                    Not sure where to start? <span className="em-serif text-[18px]">Get a free growth audit</span>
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
            className="fixed inset-0 z-[55] flex flex-col bg-surface px-6 pt-24 pb-8 text-ink xl:hidden"
            initial={{ clipPath: "circle(0% at calc(100% - 48px) 38px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 48px) 38px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 48px) 38px)" }}
            transition={{ duration: 0.7, ease: easeOutExpo }}
            data-lenis-prevent
          >
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <div className="flex items-baseline justify-between">
                <p className="text-[15px] font-semibold text-ink/60">Services</p>
                <SmartLink
                  href="/services"
                  onClick={() => setMobileOpen(false)}
                  className="py-2 text-[15px] font-semibold text-brand underline underline-offset-4"
                >
                  All services
                </SmartLink>
              </div>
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
                      <SmartLink
                        href={serviceHref[s.key]}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 py-2.5 text-lg font-semibold"
                      >
                        <span className="grid size-9 place-items-center rounded-lg bg-mist text-brand">
                          <Icon size={17} />
                        </span>
                        {s.title}
                      </SmartLink>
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
                    <SmartLink href={l.href} onClick={() => setMobileOpen(false)} className="block py-2 text-xl font-medium">
                      {l.label}
                    </SmartLink>
                  </motion.li>
                ))}
              </ul>
            </div>
            <button
              onClick={() => {
                setMobileOpen(false);
                open();
              }}
              className="mt-6 w-full rounded-full bg-brand py-4 text-base font-semibold text-white"
            >
              Get a free growth audit
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Night mode switch: sun and moon swap with a turn; the theme wipes out from here. */
function ThemeToggle({ night, dark }: { night: boolean; dark: boolean }) {
  return (
    <button
      type="button"
      aria-label={night ? "Switch to day mode" : "Switch to night mode"}
      aria-pressed={night}
      data-cursor={night ? "Day" : "Night"}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        toggleNight({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      className={cn(
        "relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-full border transition-colors duration-500",
        dark
          ? "border-white/25 text-white hover:border-white focus-visible:border-white"
          : "border-ink/15 text-ink hover:border-ink focus-visible:border-ink",
      )}
    >
      <Sun
        size={18}
        aria-hidden
        className={cn(
          "absolute transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]",
          night ? "translate-y-6 rotate-90 opacity-0" : "translate-y-0 rotate-0 opacity-100",
        )}
      />
      <Moon
        size={18}
        aria-hidden
        className={cn(
          "absolute transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]",
          night ? "translate-y-0 rotate-0 opacity-100" : "-translate-y-6 -rotate-90 opacity-0",
        )}
      />
    </button>
  );
}
