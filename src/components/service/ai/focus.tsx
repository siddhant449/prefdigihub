"use client";

import { motion } from "motion/react";
import type { ServicePageProps } from "../pages/types";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { inViewMargin } from "@/lib/motion";
import { Heading, Rise } from "../parts";
import { Glow } from "@/components/ui/atmosphere";

const COLS = 4;

/**
 * 05 Who we help, after Dogstudio's client grid: a centered heading, then the
 * industries in an open grid with "+" marks only at the intersections (no
 * boxes). Cells fade up along a diagonal; the marks turn 90 degrees as the
 * grid arrives; hovering a cell fills it with ink. Phones: two columns with
 * hairlines, no marks.
 */
export function AiFocus({ page }: ServicePageProps) {
  const f = page.focus;
  const reduce = useSafeReducedMotion();
  if (!f) return null;
  const rows = Math.ceil(f.items.length / COLS);

  return (
    <section className="relative overflow-clip bg-mist py-[clamp(4rem,11svh,7rem)] text-ink">
      <Glow tone="ice" className="top-[12%] left-1/2 size-[64vw] -translate-x-1/2" drift={60} />
      <div className="relative container-x">
        <div className="flex flex-col items-center text-center">
          <Rise>
            <p className="mono-label text-slate">
              <span className="text-brand">05</span>&nbsp;&nbsp;{f.label}
            </p>
          </Rise>
          <Heading lines={f.lines} className="mt-5 text-[clamp(2rem,min(3.8vw,7svh),4.1rem)] leading-[1.04] tracking-[-0.035em]" />
          {f.body && (
            <Rise delay={0.15}>
              <p className="mx-auto mt-5 max-w-[36rem] text-[17px] leading-relaxed text-slate">{f.body}</p>
            </Rise>
          )}
        </div>

        <div className="relative mt-[clamp(3rem,9svh,5.5rem)]">
          {/* crosshairs at every intersection (desktop) */}
          <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
            {Array.from({ length: (rows + 1) * (COLS + 1) }, (_, k) => {
              const r = Math.floor(k / (COLS + 1));
              const c = k % (COLS + 1);
              return (
                <motion.span
                  key={k}
                  className="absolute z-10 -mt-[7px] -ml-[7px] block size-[14px] text-ink/45"
                  style={{ left: `${(c / COLS) * 100}%`, top: `${(r / rows) * 100}%` }}
                  initial={reduce ? false : { rotate: 0, opacity: 0 }}
                  whileInView={{ rotate: 90, opacity: 1 }}
                  viewport={{ once: true, margin: inViewMargin }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: (r + c) * 0.07 }}
                >
                  <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-current" />
                  <span className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-current" />
                </motion.span>
              );
            })}
          </div>

          <ul className="grid grid-cols-2 border-t border-l border-line lg:grid-cols-4 lg:border-0">
            {f.items.map((it, i) => {
              const r = Math.floor(i / COLS);
              const c = i % COLS;
              return (
                <motion.li
                  key={it.title}
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: inViewMargin }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 + (r + c) * 0.07 }}
                  className="group relative flex min-h-[clamp(7rem,17svh,10.5rem)] flex-col items-center justify-center border-r border-b border-line px-4 py-6 text-center transition-colors duration-300 hover:bg-ink lg:border-0"
                >
                  <span className="font-display text-[clamp(1.1rem,1.6vw,1.5rem)] leading-[1.2] font-medium tracking-[-0.02em] transition-colors duration-300 group-hover:text-on-ink">
                    {it.title}
                  </span>
                  {it.text && (
                    <span className="mt-2 max-w-[16rem] text-[14px] leading-snug text-slate transition-colors duration-300 group-hover:text-on-ink/80">
                      {it.text}
                    </span>
                  )}
                </motion.li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
