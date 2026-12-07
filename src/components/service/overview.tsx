"use client";

import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { serviceHref, services } from "@/lib/content";
import { servicePages } from "@/lib/service-pages";
import { plain } from "@/components/ui/text/accent";
import { cn } from "@/lib/utils";
import { useIntroReady } from "@/components/providers/intro";
import { SmartLink } from "@/components/ui/smart-link";
import { dur, ease } from "@/lib/motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Heading, Rise, pad2 } from "./parts";
import { Columns, Glow } from "@/components/ui/atmosphere";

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
    <section id="top" className="relative overflow-hidden bg-mist pt-[clamp(6.5rem,15svh,9rem)] pb-[clamp(2.5rem,7svh,4rem)] text-ink">
      <Glow tone="ice" className="-top-[20vw] -right-[12vw] size-[60vw]" />
      <Glow tone="brand" className="top-[30%] -left-[24vw] size-[48vw]" drift={60} />
      <div className="relative container-x">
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
 * The seven services as big paragraphs (Basement services): two columns, every
 * other block stepped down half a block (Exo Ape staircase). Each block is one
 * large sentence: the service name as the link, then its promise in a quieter
 * tone. Lines rise out of masks on view; the name's underline sweeps on hover.
 * Equal weight for all seven; no cards, no visuals, no index table.
 */
export function ServicesChapters() {
  return (
    <section aria-label="All services" className="relative overflow-clip border-t border-line bg-surface pt-[clamp(3.5rem,10svh,6rem)] pb-[clamp(6rem,18svh,11rem)] text-ink">
      <Columns count={6} />
      <Glow tone="teal" className="top-[35%] -right-[22vw] size-[48vw]" />
      <Glow tone="ice" className="-bottom-[14vw] -left-[18vw] size-[46vw]" drift={70} />
      <div className="relative container-x">
        <div className="grid gap-x-[clamp(2rem,5vw,6rem)] gap-y-[clamp(3.5rem,10svh,6.5rem)] md:grid-cols-2">
          {services.map((s, i) => {
            const page = servicePages[s.key];
            const href = serviceHref[s.key];
            const promise = page ? page.hero.lines.join(" ") : s.summary;
            return (
              <article key={s.key} id={`svc-${s.key}`} className={cn("scroll-mt-28", i % 2 === 1 && "md:translate-y-[clamp(4rem,12svh,9rem)]")}>
                <Rise>
                  <p className="mono-label flex items-baseline gap-3 text-slate">
                    <span className="text-brand">{pad2(i + 1)}</span>
                    {s.tag}
                  </p>
                </Rise>
                <Rise delay={0.08}>
                  <h2 className="mt-4 font-display text-[clamp(1.9rem,2.9vw,3rem)] leading-[1.02] font-semibold tracking-[-0.04em]">
                    <SmartLink href={href} className="group/n relative text-ink">
                      {s.title}
                      <span aria-hidden className="absolute -bottom-0.5 left-0 h-[2px] w-full origin-left scale-x-0 bg-brand transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover/n:scale-x-100 group-focus-visible/n:scale-x-100" />
                    </SmartLink>{" "}
                    <span className="text-ink/45">{plain(promise)}</span>
                  </h2>
                </Rise>
                <Rise delay={0.14}>
                  <SmartLink
                    href={href}
                    className="group mt-6 inline-flex items-center gap-2.5 text-[15px] font-semibold text-ink transition-colors duration-300 hover:text-brand focus-visible:text-brand"
                  >
                    Explore {s.title}
                    <ArrowUpRight size={17} aria-hidden className="transition-transform duration-300 group-hover:rotate-45 group-focus-visible:rotate-45" />
                  </SmartLink>
                </Rise>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
