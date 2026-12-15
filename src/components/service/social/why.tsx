"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import type { ServicePageProps } from "../pages/types";
import { useCalmMotion, useCalmValue } from "@/components/ui/use-calm-motion";
import { cn } from "@/lib/utils";
import { pad2 } from "../parts";
import { WordRise } from "./kit";
import { Glow } from "@/components/ui/atmosphere";

/** per-column scroll drift (px over the section) and starting step down */
const cols = [
  { drift: [30, -30], step: "lg:pt-0" },
  { drift: [55, -55], step: "lg:pt-[clamp(5rem,16svh,10rem)]" },
  { drift: [80, -80], step: "lg:pt-[clamp(10rem,32svh,20rem)]" },
] as const;

/**
 * Social "why" (Exo Ape "How we work" recipe): a centered heading with a small
 * label above it, then the six reasons on a diagonal staircase: three columns,
 * each starting lower than the last, each drifting with the scroll at its own
 * speed. No rules, no boxes. Calm: a plain two-column stack.
 */
export function SocialWhy({ page }: ServicePageProps) {
  const why = page.why;
  const calm = useCalmMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const perCol = Math.ceil(why.items.length / cols.length);

  return (
    <section ref={ref} className="relative overflow-hidden bg-mist py-[clamp(4rem,12svh,7.5rem)] max-md:py-12 text-ink">
      <Glow tone="ice" className="top-[4%] left-1/2 size-[64vw] -translate-x-1/2" />
      <Glow tone="brand" className="-bottom-[24vw] -right-[18vw] size-[46vw]" drift={60} />
      <div className="relative container-x">
        <div className="mx-auto flex max-w-[52rem] flex-col items-center text-center">
          <p className="mono-label text-slate">{why.label}</p>
          <WordRise
            as="h2"
            lines={why.lines}
            stagger={0.05}
            duration={0.8}
            ease={[0.16, 1, 0.3, 1]}
            className="mt-4 font-display text-[clamp(2.1rem,min(4.6vw,8svh),5rem)] leading-[1.02] font-medium tracking-[-0.04em]"
          />
          <p className="mt-5 max-w-[30rem] text-[17px] leading-relaxed max-md:text-[16px] text-slate">{why.body}</p>
        </div>

        <div className="mt-[clamp(3rem,10svh,6rem)] max-md:mt-8 grid gap-x-[clamp(1.5rem,4vw,4rem)] gap-y-10 max-md:gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {cols.map((c, ci) => {
            const items = why.items.slice(ci * perCol, ci * perCol + perCol);
            return (
              <Column key={ci} progress={scrollYProgress} drift={c.drift} calm={calm} className={c.step}>
                {items.map((it, k) => {
                  const i = ci * perCol + k;
                  return (
                    <li key={it.title} className="grid grid-cols-[2.5rem_1fr] gap-x-3">
                      <span className="mono-label pt-[0.45em] text-brand">{pad2(i + 1)}</span>
                      <div>
                        <WordRise
                          as="h3"
                          lines={[it.title]}
                          stagger={0.03}
                          className="font-display text-[clamp(1.5rem,2.3vw,2.25rem)] max-md:text-[1.25rem] leading-[1.08] font-medium tracking-[-0.03em]"
                        />
                        <p className="mt-3 max-md:mt-1 max-w-[22rem] text-[15px] leading-relaxed text-slate">{it.text}</p>
                      </div>
                    </li>
                  );
                })}
              </Column>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Column({
  progress,
  drift,
  calm,
  className,
  children,
}: {
  progress: MotionValue<number>;
  drift: readonly [number, number];
  calm: boolean;
  className: string;
  children: React.ReactNode;
}) {
  const y = useCalmValue(useTransform(progress, [0, 1], [...drift]), 0, calm);
  return (
    <motion.ol style={{ y }} className={cn("flex flex-col gap-[clamp(2.5rem,8svh,5rem)] max-md:gap-5", !calm && className)}>
      {children}
    </motion.ol>
  );
}
