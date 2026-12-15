"use client";

import { motion } from "motion/react";
import type { ServicePageProps } from "../pages/types";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { inViewMargin } from "@/lib/motion";
import { Heading, Rise, pad2 } from "../parts";
import { Glow } from "@/components/ui/atmosphere";

/**
 * 06 Why us, after Darkroom's "What clients say" columns: a serif heading
 * with its paragraph to the right, then the reasons as three columns of
 * display statements, each signed off by its title the way a quote is signed
 * by its author. Columns fade in one after another.
 */
export function AiWhy({ page }: ServicePageProps) {
  const { why } = page;
  const reduce = useSafeReducedMotion();
  return (
    <section className="relative overflow-clip bg-surface py-[clamp(4rem,11svh,7rem)] max-md:py-12 text-ink">
      <Glow tone="teal" className="-bottom-[22vw] -left-[20vw] size-[50vw]" />
      <div className="relative container-x">
        <Rise>
          <p className="mono-label text-slate">
            <span className="text-brand">06</span>&nbsp;&nbsp;{why.label}
          </p>
        </Rise>
        <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end">
          <Heading
            lines={why.lines}
            accentClass="text-brand"
            className="em-serif text-[clamp(2.5rem,5vw,5.25rem)] leading-[0.95] tracking-[-0.02em] lg:col-span-7"
          />
          <Rise delay={0.15} className="lg:col-span-4 lg:col-start-9">
            <p className="text-[17px] leading-relaxed max-md:text-[16px] text-slate">{why.body}</p>
          </Rise>
        </div>

        <ul className="mt-[clamp(3rem,9svh,5.5rem)] max-md:mt-8 grid gap-x-4 gap-y-[clamp(2.5rem,7svh,4rem)] max-md:gap-y-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {why.items.map((it, i) => (
            <motion.li
              key={it.title}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: inViewMargin }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.1 * (i % 3) }}
              className="flex flex-col justify-between gap-5 pr-6 max-md:flex-col-reverse max-md:justify-end max-md:gap-1 max-md:border-t max-md:border-line max-md:pt-3 max-md:pr-0"
            >
              <p className="font-display text-[clamp(1.15rem,1.45vw,1.4rem)] max-md:text-[1.0625rem] leading-[1.35] font-medium tracking-[-0.015em] text-ink">{it.text}</p>
              <p className="flex items-baseline gap-3">
                <span className="mono-label text-[13px] text-slate tabular-nums">{pad2(i + 1)}</span>
                <span className="mono-label text-brand">{it.title}</span>
              </p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
