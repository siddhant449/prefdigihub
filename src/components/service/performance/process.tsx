"use client";

import { motion } from "motion/react";
import type { ServicePageProps } from "../pages/types";
import { Glow } from "@/components/ui/atmosphere";
import { accent } from "@/components/ui/text/accent";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { inViewMargin } from "@/lib/motion";
import { pad2 } from "../parts";

/**
 * Performance process (Darkroom changelog recipe): a small serif heading with
 * its paragraph beside it, then a full-width ledger, one row per stage: stage
 * number in mono, the stage name, what happens. Rows arrive 0.04s apart; a
 * row fills with brand blue on hover (0.2s), like a highlighted log line.
 */
export function PerformanceProcess({ page }: ServicePageProps) {
  const p = page.process;
  const reduce = useSafeReducedMotion();
  return (
    <section id="process" className="relative scroll-mt-24 overflow-hidden bg-surface py-[clamp(4rem,11svh,7rem)] max-md:py-12 text-ink">
      <Glow tone="teal" className="top-[20%] -left-[18vw] size-[46vw]" />
      <div className="relative container-x">
        <div className="grid gap-x-10 gap-y-5 md:grid-cols-12 md:items-end">
          <h2 className="font-display text-[clamp(2.4rem,4.4vw,4.25rem)] leading-[1] font-medium tracking-[-0.035em] md:col-span-7">
            {p.lines.map((l) => (
              <span key={l} className="block">
                {accent(l, "em-serif text-brand")}
              </span>
            ))}
          </h2>
          <div className="md:col-span-4 md:col-start-9">
            <p className="mono-label text-brand">{p.label}</p>
            <p className="mt-3 text-[17px] leading-relaxed max-md:text-[16px] text-slate">{p.body}</p>
          </div>
        </div>

        <ol className="mt-[clamp(2.5rem,8svh,5rem)] max-md:mt-7 border-b border-line">
          {p.steps.map((s, i) => (
            <motion.li
              key={s.title}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: inViewMargin }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.04 * i }}
              className="group grid gap-x-8 gap-y-1 border-t border-line px-3 max-md:px-0 max-md:py-3 py-[clamp(1rem,2.6svh,1.4rem)] transition-colors duration-200 hover:bg-brand hover:text-white md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,2fr)] md:items-baseline"
            >
              <span className="mono-label text-brand transition-colors duration-200 group-hover:text-white">Stage {pad2(i + 1)}</span>
              <span className="font-display text-[clamp(1.2rem,1.6vw,1.5rem)] font-medium tracking-[-0.02em]">{s.title}</span>
              <span className="text-[16px] leading-relaxed text-slate transition-colors duration-200 group-hover:text-white/90">{s.text}</span>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
