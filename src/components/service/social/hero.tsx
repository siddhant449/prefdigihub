"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import type { ServicePageProps } from "../pages/types";
import { useAudit } from "@/components/providers/audit-modal";
import { useIntroReady } from "@/components/providers/intro";
import { Button } from "@/components/ui/button";
import { useCalmMotion, useCalmValue } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { dur, ease } from "@/lib/motion";
import { Crumbs, WordRise } from "./kit";
import { Glow } from "@/components/ui/atmosphere";

/**
 * Social hero (Cuberto services recipe): a small centered label, the promise
 * centered in big type with every word rising out of its own mask (120px,
 * 0.8s, expo out, staggered), the actions, then a full-width rounded band.
 * The band carries the platforms as a slow marquee and opens out to the
 * screen edges (inset and corner radius shrink) as you scroll away.
 */
export function SocialHero({ service, page }: ServicePageProps) {
  const ready = useIntroReady();
  const reduce = useSafeReducedMotion();
  const calm = useCalmMotion();
  const { open } = useAudit();
  const { hero } = page;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // starts aligned with the container edges (--gx), opens to the screen edges by mid-scroll
  const opening = useTransform(scrollYProgress, (p) => {
    const k = Math.max(0, 1 - p / 0.55);
    return `inset(0px calc(${k} * var(--gx)) 0px calc(${k} * var(--gx)) round ${Math.round(28 * k)}px)`;
  });
  const clip = useCalmValue(opening, "none", calm);
  const enter = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: dur.md, ease: ease.out, delay },
  });

  return (
    <section ref={ref} id="top" className="relative overflow-clip bg-mist pt-[clamp(6.5rem,15svh,9rem)] max-md:pt-24 pb-[clamp(2.5rem,6svh,4rem)] max-md:pb-9 text-ink">
      <Glow tone="ice" className="-top-[20vw] left-1/2 size-[72vw] -translate-x-1/2" />
      <Glow tone="brand" className="-bottom-[30vw] -left-[20vw] size-[50vw]" drift={60} />
      <div className="relative container-x">
        <motion.div {...enter(0)} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <Crumbs title={service.title} />
          <p className="mono-label hidden text-slate md:block">{hero.tags.join("  ·  ")}</p>
        </motion.div>

        <div className="mt-[clamp(1.75rem,6svh,4rem)] max-md:mt-6 flex flex-col items-center text-center">
          <motion.p {...enter(0.1)} className="text-[clamp(1rem,1.25vw,1.15rem)] font-medium text-slate">
            {service.title}
          </motion.p>
          <WordRise
            as="h1"
            play={ready}
            lines={hero.lines}
            delay={0.2}
            stagger={0.12}
            duration={0.8}
            ease={ease.out}
            y={120}
            className="mt-[clamp(0.75rem,2svh,1.25rem)] max-w-[16ch] font-display text-[clamp(2.6rem,min(6vw,10.5svh),7rem)] leading-[1.02] font-medium tracking-[-0.035em] text-balance sm:max-w-none"
          />
          <motion.p
            {...enter(0.7)}
            className="mt-[clamp(1rem,3svh,1.75rem)] max-w-[40rem] text-[clamp(1rem,1.2vw,1.15rem)] leading-relaxed text-slate"
          >
            {hero.sub}
          </motion.p>
          <motion.div {...enter(0.8)} className="mt-[clamp(1.25rem,3.5svh,2rem)] flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" icon={<ArrowUpRight size={18} />} onClick={() => open(service.title)}>
              {hero.primary}
            </Button>
            <Button variant="outline" href="#process" icon={<ArrowDown size={16} />}>
              See the process
            </Button>
          </motion.div>
        </div>
      </div>

      {/* the band: full-bleed element clipped to the container, opening out on scroll */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 40 }}
        animate={ready ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: dur.lg, ease: ease.out, delay: 0.9 }}
        className="mt-[clamp(1.75rem,5svh,3.25rem)] max-md:mt-6"
      >
        <motion.div
          style={{ clipPath: clip }}
          className="relative mx-[var(--container-pad)] overflow-hidden rounded-[22px] bg-[linear-gradient(100deg,var(--color-navy)_0%,var(--color-navy-2)_45%,var(--color-brand)_100%)] text-white [--gx:max(var(--container-pad),calc((100vw_-_var(--container-max))/2_+_var(--container-pad)))] lg:mx-0 lg:rounded-none"
        >
          <Marquee items={hero.chips} calm={calm} />
        </motion.div>
      </motion.div>
    </section>
  );
}

/** The platforms in large type drifting left, forever; still and wrapped when calm. */
function Marquee({ items, calm }: { items: string[]; calm: boolean }) {
  const row = (hidden?: boolean) => (
    <ul aria-hidden={hidden || undefined} aria-label={hidden ? undefined : "Platforms we work on"} className="flex shrink-0 items-center">
      {items.map((c) => (
        <li key={c} className="flex items-center gap-[clamp(1.25rem,2.6vw,2.5rem)] pr-[clamp(1.25rem,2.6vw,2.5rem)]">
          <span className="font-display text-[clamp(1.6rem,3.4vw,3.25rem)] leading-none font-medium tracking-[-0.03em] whitespace-nowrap">{c}</span>
          <span aria-hidden className="size-2 rounded-full bg-ice" />
        </li>
      ))}
    </ul>
  );

  if (calm) {
    return (
      <ul aria-label="Platforms we work on" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-5 py-6">
        {items.map((c) => (
          <li key={c} className="flex items-center gap-2 font-display text-[clamp(1.1rem,4.6vw,1.5rem)] font-medium">
            <span aria-hidden className="size-1.5 rounded-full bg-ice" />
            {c}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="flex py-[clamp(1.75rem,5svh,3rem)]">
      <motion.div
        className="flex"
        animate={{ x: ["0%", "-25%"] }}
        transition={{ duration: 30, ease: "linear", repeat: Infinity }}
      >
        {/* four copies so even a 1920px screen never sees the end of the strip */}
        {row()}
        {row(true)}
        {row(true)}
        {row(true)}
      </motion.div>
    </div>
  );
}
