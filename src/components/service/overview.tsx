"use client";

import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { serviceHref, services } from "@/lib/content";
import { servicePages } from "@/lib/service-pages";
import { accent } from "@/components/ui/text/accent";
import { useIntroReady } from "@/components/providers/intro";
import { SmartLink } from "@/components/ui/smart-link";
import { dur, ease } from "@/lib/motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Heading, Rise, pad2 } from "./parts";

/** /services hero: the promise, and a numbered index that jumps to each chapter. */
export function ServicesHero() {
  const ready = useIntroReady();
  const reduce = useSafeReducedMotion();
  const enter = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: dur.md, ease: ease.out, delay },
  });
  return (
    <section id="top" className="relative bg-mist pt-[clamp(6.5rem,15svh,9rem)] pb-[clamp(2.5rem,7svh,4rem)] text-ink">
      <div className="container-x">
        <motion.div {...enter(0)} className="mono-label flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-slate">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-baseline gap-2">
              <li>
                <SmartLink href="/" className="transition-colors hover:text-ink focus-visible:text-ink">
                  Home
                </SmartLink>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-ink">
                Services
              </li>
            </ol>
          </nav>
          <p className="hidden sm:block">Seven disciplines · One system</p>
        </motion.div>

        <div className="mt-[clamp(2.5rem,8svh,5rem)] grid gap-10 lg:grid-cols-12 lg:items-end">
          <Heading
            as="h1"
            play={ready}
            lines={["Seven services,", "one *growth system*"]}
            className="text-[clamp(3rem,min(8vw,14svh),9.5rem)] leading-[0.92] tracking-[-0.055em] lg:col-span-8"
          />
          <motion.p {...enter(0.35)} className="max-w-[26rem] text-[clamp(1.05rem,1.25vw,1.2rem)] leading-relaxed text-slate lg:col-span-4 lg:justify-self-end">
            Search, social, paid media, email, web and lead generation, planned together and measured against the
            same goal: customers.
          </motion.p>
        </div>

        <motion.ol {...enter(0.5)} className="mt-[clamp(2rem,6svh,3.5rem)] flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-4">
          {services.map((s, i) => (
            <li key={s.key}>
              <a href={`#svc-${s.key}`} className="mono-label inline-flex min-h-10 items-center gap-2 text-ink transition-colors hover:text-brand focus-visible:text-brand">
                <span className="text-slate">{pad2(i + 1)}</span>
                {s.title}
              </a>
            </li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}

/**
 * The seven services as equal, text-led chapters: a serif chapter numeral,
 * the service name, its own promise (from its page) and what it includes as a
 * plain hairline list. No product visuals: those belong to the home page.
 */
export function ServicesChapters() {
  return (
    <section aria-label="All services" className="relative bg-mist pb-[clamp(4rem,12svh,8rem)] text-ink">
      <div className="container-x">
        {services.map((s, i) => {
          const page = servicePages[s.key];
          const href = serviceHref[s.key];
          const includes = (page?.offerings.items.map((o) => o.label) ?? s.features).slice(0, 6);
          return (
            <article
              key={s.key}
              id={`svc-${s.key}`}
              className="group/ch grid scroll-mt-28 gap-x-12 gap-y-6 border-t border-line py-[clamp(2.75rem,9svh,5.5rem)] lg:grid-cols-12"
            >
              <Rise className="flex items-baseline gap-5 lg:col-span-2 lg:block">
                <span aria-hidden className="em-serif block text-[clamp(3.25rem,7vw,7.5rem)] leading-[0.8] text-brand">
                  {pad2(i + 1)}
                </span>
                <span className="mono-label text-slate lg:mt-4 lg:block">{s.tag}</span>
              </Rise>

              <div className="lg:col-span-6">
                <h2 className="font-display text-[clamp(2.25rem,4.4vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em]">
                  <SmartLink href={href} className="transition-colors duration-300 hover:text-brand focus-visible:text-brand">
                    {s.title}
                  </SmartLink>
                </h2>
                {page && (
                  <Rise delay={0.08}>
                    <p className="mt-5 max-w-[34rem] font-display text-[clamp(1.3rem,1.9vw,1.75rem)] leading-[1.2] tracking-[-0.025em] text-ink/80">
                      {accent(page.hero.lines.join(" "), "em-serif text-brand")}
                    </p>
                  </Rise>
                )}
                <Rise delay={0.14}>
                  <SmartLink
                    href={href}
                    className="group mt-8 inline-flex items-center gap-3 text-[16px] font-semibold text-ink"
                  >
                    <span className="relative">
                      Explore {s.title}
                      <span aria-hidden className="absolute -bottom-1 left-0 h-px w-full origin-left bg-current transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-x-0 group-focus-visible:scale-x-0" />
                    </span>
                    <span className="grid size-10 place-items-center rounded-full border border-ink transition-colors duration-300 group-hover:bg-ink group-hover:text-on-ink group-focus-visible:bg-ink group-focus-visible:text-on-ink">
                      <ArrowUpRight size={17} aria-hidden className="transition-transform duration-300 group-hover:rotate-45" />
                    </span>
                  </SmartLink>
                </Rise>
              </div>

              <Rise delay={0.1} className="lg:col-span-4">
                <p className="mono-label text-slate">Includes</p>
                <ul className="mt-3" aria-label={`${s.title} includes`}>
                  {includes.map((f) => (
                    <li key={f} className="flex items-center gap-3 border-t border-line py-2.5 text-[16px] text-ink last:border-b">
                      <span aria-hidden className="size-1 rounded-full bg-teal" />
                      {f}
                    </li>
                  ))}
                </ul>
              </Rise>
            </article>
          );
        })}
      </div>
    </section>
  );
}
