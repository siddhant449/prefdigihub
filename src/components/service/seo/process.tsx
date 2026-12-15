"use client";

import { motion } from "motion/react";
import type { ServicePageProps } from "../pages/types";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { inViewMargin } from "@/lib/motion";
import { Heading, Rise, pad2 } from "../parts";
import { Columns, Glow } from "@/components/ui/atmosphere";

/** Rejouice "Our approach" rule: grows from 38% to full width as its row arrives. */
function Rule({ delay = 0 }: { delay?: number }) {
  const reduce = useSafeReducedMotion();
  return (
    <motion.span
      aria-hidden
      className="absolute inset-x-0 top-0 block h-px origin-left bg-ink/25"
      initial={reduce ? false : { scaleX: 0.38 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: inViewMargin }}
      transition={{ duration: 1, ease: [0.645, 0.045, 0.355, 1], delay }}
    />
  );
}

/**
 * 04 SEO process, after Rejouice's approach list: a wide heading, then one
 * key-value row per step on a 12-column grid (step name across six columns,
 * its sentence across four), each row's rule drawing out as it arrives.
 * Hovering a row nudges its name forward.
 */
export function SeoProcess({ page }: ServicePageProps) {
  const p = page.process;
  return (
    <section id="process" className="relative scroll-mt-24 overflow-clip bg-surface py-[clamp(4rem,11svh,7rem)] max-md:py-12 text-ink">
      <Columns />
      <Glow tone="teal" className="-top-[14vw] -right-[18vw] size-[48vw]" />
      <div className="relative container-x">
        <Rise>
          <p className="mono-label text-slate">
            <span className="text-brand">04</span>&nbsp;&nbsp;{p.label}
          </p>
        </Rise>
        <Heading lines={p.lines} className="mt-6 max-w-[62rem] text-[clamp(2.25rem,min(4.3vw,8svh),4.75rem)] leading-[1.06] tracking-[-0.035em]" />
        <Rise delay={0.15}>
          <p className="mt-5 max-w-[34rem] text-[17px] leading-relaxed max-md:text-[16px] text-slate">{p.body}</p>
        </Rise>

        <ol className="relative mt-[clamp(3rem,9svh,5.5rem)] max-md:mt-8">
          {p.steps.map((s, i) => (
            <li key={s.title} className="group relative">
              <Rule delay={0.05 * i} />
              <Rise delay={0.08 + 0.05 * i} className="grid gap-x-5 gap-y-3 max-md:gap-y-1 max-md:py-3.5 py-[clamp(1.5rem,4svh,2.5rem)] lg:grid-cols-12">
                <div className="flex items-baseline gap-5 max-md:gap-3 lg:col-span-6">
                  <span className="mono-label text-brand tabular-nums">{pad2(i + 1)}</span>
                  <h3 className="font-display text-[clamp(1.6rem,2.6vw,2.75rem)] max-md:text-[1.35rem] leading-[1.05] font-medium tracking-[-0.035em] transition-[transform,color] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:translate-x-2 group-hover:text-brand">
                    {s.title}
                  </h3>
                </div>
                <p className="max-w-[28rem] text-[17px] leading-relaxed text-slate max-md:pl-8 max-md:text-[15px] max-md:leading-normal lg:col-span-4 lg:col-start-8">{s.text}</p>
              </Rise>
            </li>
          ))}
          <li aria-hidden className="relative h-px">
            <Rule delay={0.05 * p.steps.length} />
          </li>
        </ol>
      </div>
    </section>
  );
}
