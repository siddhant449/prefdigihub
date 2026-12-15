"use client";

import { motion } from "motion/react";
import type { ServicePageProps } from "../pages/types";
import { Columns, Glow } from "@/components/ui/atmosphere";
import { plain } from "@/components/ui/text/accent";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { inViewMargin } from "@/lib/motion";
import { WordRise } from "../social/kit";

/**
 * Performance industries (Exo Ape "partners" recipe): a small label in the
 * margin, one statement in large type set two columns in, and under it the
 * business models as a ruled list in four columns. The statement's words rise; the list
 * fades in line by line.
 */
export function PerformanceFocus({ page }: ServicePageProps) {
  const f = page.focus;
  const reduce = useSafeReducedMotion();
  if (!f) return null;
  return (
    <section aria-label={f.label} className="relative overflow-hidden bg-mist py-[clamp(4rem,11svh,7rem)] max-md:py-12 text-ink">
      <Columns />
      <Glow tone="brand" className="-right-[18vw] -bottom-[16vw] size-[48vw]" />
      <div className="relative container-x grid gap-y-6 lg:grid-cols-12 lg:gap-x-10">
        <p className="mono-label text-slate lg:col-span-2 lg:pt-4">{f.label}</p>
        <div className="lg:col-span-8">
          <WordRise
            as="h2"
            lines={[`${plain(f.lines.join(" "))}.`, ...(f.body ? [f.body] : [])]}
            stagger={0.02}
            className="font-display text-[clamp(1.7rem,3.6vw,3.25rem)] leading-[1.23] font-medium tracking-[-0.03em] [&>span:nth-child(3)]:text-ink/60"
          />
          <ul className="mt-[clamp(2rem,6svh,3.5rem)] max-md:mt-7 grid grid-cols-2 gap-x-8 border-t border-line md:grid-cols-4" aria-label="Business models">
            {f.items.map((it, i) => (
              <motion.li
                key={it.title}
                initial={reduce ? false : { opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: inViewMargin }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.05 * i }}
                className="border-b border-line py-3 font-display text-[clamp(1.05rem,1.5vw,1.35rem)] font-medium tracking-[-0.02em] text-ink"
              >
                {it.title}
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
