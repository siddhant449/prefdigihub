"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useId, useRef } from "react";
import { useAudit } from "@/components/providers/audit-modal";
import { useIntroReady } from "@/components/providers/intro";
import { Button } from "@/components/ui/button";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { accent, plain } from "@/components/ui/text/accent";
import type { ServicePageProps } from "../pages/types";
import { Crumbs, expo } from "../email/kit";
import { SiteBuild } from "./site-build";
import { Glow } from "@/components/ui/atmosphere";

/**
 * Web Development hero, after Exo Ape's studio page: three very large, light
 * lines stacked at the bottom left (line-height .76), each rising about 44px
 * into place 150ms apart and settling over almost two seconds. The sub and
 * the action sit under them; a ring of type turns in the bottom right where
 * Exo Ape writes "Scroll to explore". On scroll the lines part sideways.
 * Under the hero, a sample business site builds itself on a loop in a
 * browser window and reflows to tablet and phone (see SiteBuild).
 */
export function WebHero({ service, page }: ServicePageProps) {
  const ready = useIntroReady();
  const reduce = useSafeReducedMotion();
  const calm = useCalmMotion();
  const { open } = useAudit();
  const { hero } = page;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const xs = [
    useTransform(scrollYProgress, [0, 1], ["0vw", "-5vw"]),
    useTransform(scrollYProgress, [0, 1], ["0vw", "3vw"]),
    useTransform(scrollYProgress, [0, 1], ["0vw", "-2vw"]),
  ];
  const enter = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 20 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 1.1, ease: expo, delay },
  });

  return (
    <>
    <section ref={ref} id="top" className="relative overflow-hidden bg-mist pt-[clamp(6.5rem,15svh,9rem)] max-md:pt-24 pb-[clamp(3rem,8svh,5rem)] max-md:pb-9 text-ink">
      <Glow tone="ice" className="-top-[22vw] -right-[12vw] size-[60vw]" />
      <Glow tone="brand" className="top-[25%] -left-[24vw] size-[46vw]" drift={60} />
      <div className="relative container-x">
        <motion.div {...enter(0)}>
          <Crumbs title={service.title} tags={hero.tags} />
        </motion.div>

        <h1 className="mt-[clamp(2.25rem,8svh,5rem)] max-md:mt-7 font-sans text-[clamp(2.6rem,min(10vw,15svh),10rem)] leading-[0.86] font-light tracking-[-0.045em] lg:leading-[0.76]">
          <span className="sr-only">{plain(hero.lines.join(" "))}</span>
          {hero.lines.map((l, i) => (
            <motion.span key={l} aria-hidden className="-mx-[0.2em] block overflow-hidden px-[0.2em] pb-[0.28em] -mb-[0.28em]" style={calm ? undefined : { x: xs[i % xs.length] }}>
              <motion.span
                className="block"
                initial={reduce ? false : { y: 44, opacity: 0 }}
                animate={ready ? { y: 0, opacity: 1 } : undefined}
                transition={{ duration: 1.8, ease: expo, delay: 0.1 + i * 0.15 }}
              >
                {accent(l, "em-serif text-brand")}
              </motion.span>
            </motion.span>
          ))}
        </h1>

        <div className="mt-[clamp(1.75rem,5svh,3rem)] max-md:mt-6 grid items-end gap-8 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-6">
            <motion.p {...enter(0.55)} className="max-w-[34rem] text-[clamp(1.02rem,1.15vw,1.15rem)] leading-[1.55] text-slate">
              {hero.sub}
            </motion.p>
            <motion.div {...enter(0.65)} className="mt-6 flex flex-wrap items-center gap-3">
              <Button variant="primary" icon={<ArrowUpRight size={18} />} onClick={() => open(service.title)}>
                {hero.primary}
              </Button>
              <Button variant="outline" href="#process" icon={<ArrowDown size={16} />} className="lg:hidden">
                See the process
              </Button>
            </motion.div>
          </div>
          <motion.ul {...enter(0.75)} aria-label={`${service.title} is`} className="flex flex-wrap gap-x-6 gap-y-2 lg:col-span-4 lg:col-start-7 lg:flex-col lg:gap-y-1.5">
            {hero.chips.map((c) => (
              <li key={c} className="mono-label flex items-center gap-2 text-ink">
                <span aria-hidden className="size-1.5 rounded-full bg-teal" />
                {c}
              </li>
            ))}
          </motion.ul>
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.85, rotate: -40 }}
            animate={ready ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
            transition={{ duration: 1.2, ease: expo, delay: 0.7 }}
            className="hidden justify-end lg:col-span-2 lg:flex"
          >
            <ProcessRing />
          </motion.div>
        </div>
      </div>
    </section>
    <SiteBuild />
    </>
  );
}

/** A ring of type that turns slowly around an arrow; jumps to the process. */
function ProcessRing() {
  const id = useId();
  const calm = useCalmMotion();
  return (
    <a
      href="#process"
      aria-label="See the process"
      className="group relative grid size-[clamp(8.5rem,10vw,10rem)] place-items-center rounded-full border border-line text-ink transition-colors duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] hover:border-ink hover:bg-ink hover:text-on-ink focus-visible:bg-ink focus-visible:text-on-ink"
    >
      <svg aria-hidden viewBox="0 0 100 100" className={calm ? "absolute inset-0 size-full" : "absolute inset-0 size-full animate-[spin_22s_linear_infinite]"}>
        <defs>
          <path id={id} d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text className="fill-current font-mono text-[9.6px] tracking-[0.1em] uppercase">
          <textPath href={`#${id}`} textLength={2 * Math.PI * 38 - 2}>
            {"See how we build  ·  See how we build  ·  "}
          </textPath>
        </text>
      </svg>
      <ArrowDown aria-hidden size={22} className="transition-transform duration-300 group-hover:translate-y-1" />
    </a>
  );
}
