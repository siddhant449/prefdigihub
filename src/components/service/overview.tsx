"use client";

import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { serviceHref, services } from "@/lib/content";
import { useIntroReady } from "@/components/providers/intro";
import { SectionHead } from "@/components/ui/section-head";
import { SmartLink } from "@/components/ui/smart-link";
import { ServiceVisual } from "@/components/visuals/service-visuals";
import { dur, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";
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
        <motion.div {...enter(0)} className="mono-label flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-line pb-3 text-slate">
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

/** The seven services as equal chapters: copy on one side, the live product screen on the other, alternating. */
export function ServicesChapters() {
  return (
    <section aria-label="All services" className="relative bg-mist pb-[clamp(4rem,12svh,8rem)] text-ink">
      <div className="container-x">
        {services.map((s, i) => {
          const flip = i % 2 === 1;
          return (
            <article
              key={s.key}
              id={`svc-${s.key}`}
              className="grid scroll-mt-28 gap-8 border-t border-line py-[clamp(2.5rem,8svh,5rem)] lg:grid-cols-12 lg:items-center lg:gap-12"
            >
              <div className={cn("lg:col-span-5", flip && "lg:order-2 lg:col-start-8")}>
                <SectionHead index={pad2(i + 1)} label={s.tag} />
                <h2 className="mt-6 font-display text-[clamp(2.25rem,4.4vw,4.25rem)] leading-[0.98] font-medium tracking-[-0.045em]">
                  <SmartLink href={serviceHref[s.key]} className="transition-colors hover:text-brand focus-visible:text-brand">
                    {s.title}
                  </SmartLink>
                </h2>
                <Rise delay={0.1}>
                  <p className="mt-4 max-w-[32rem] text-[17px] leading-relaxed text-slate">{s.summary}</p>
                  <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${s.title} includes`}>
                    {s.features.map((f) => (
                      <li key={f} className="rounded-full border border-line bg-surface px-3 py-1 text-[14px] text-ink">
                        {f}
                      </li>
                    ))}
                  </ul>
                  <SmartLink
                    href={serviceHref[s.key]}
                    className="mt-7 inline-flex items-center gap-2 rounded-full bg-ink py-2.5 pr-2.5 pl-5 text-[15px] font-semibold text-on-ink transition-colors hover:bg-brand hover:text-white focus-visible:bg-brand focus-visible:text-white"
                  >
                    Explore {s.title}
                    <span className="grid size-8 place-items-center rounded-full bg-on-ink/15">
                      <ArrowUpRight size={15} aria-hidden />
                    </span>
                  </SmartLink>
                </Rise>
              </div>
              <Rise delay={0.05} y={28} className={cn("lg:col-span-7", flip && "lg:order-1 lg:col-start-1")}>
                <div className="keep-light relative h-[clamp(16rem,32vw,24rem)] overflow-hidden rounded-[28px] border border-line bg-mist">
                  <ServiceVisual service={s.key} />
                </div>
              </Rise>
            </article>
          );
        })}
      </div>
    </section>
  );
}
