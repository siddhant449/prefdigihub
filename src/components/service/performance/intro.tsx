"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import type { ServicePageProps } from "../pages/types";
import { Glow } from "@/components/ui/atmosphere";
import { plain } from "@/components/ui/text/accent";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { inViewMargin } from "@/lib/motion";
import { pad2 } from "../parts";

/**
 * Performance intro (Rejouice tagline recipe): one large statement whose first
 * line is indented by two columns, with the small label sitting in that
 * indent. The statement fades in (0.4s) while every word rises one line height
 * out of its mask (0.7s, cubic-bezier(.52,0,0,1), 0.03s per word). The four
 * points follow as numbered notes in four columns under a hairline.
 */
export function PerformanceIntro({ page }: ServicePageProps) {
  const { intro } = page;
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, margin: inViewMargin });
  const reduce = useSafeReducedMotion();
  const statement = `${plain(intro.lines.join(" "))} ${intro.body}`;
  const words = statement.split(/\s+/);

  return (
    <section className="relative overflow-hidden bg-surface py-[clamp(4rem,11svh,7rem)] max-md:py-12 text-ink">
      <Glow tone="teal" className="-bottom-[20vw] -left-[14vw] size-[50vw]" />
      <div className="relative container-x">
        <p className="mono-label mb-5 text-brand sm:hidden">{intro.label}</p>
        <motion.p
          ref={ref}
          initial={reduce ? false : { opacity: 0 }}
          animate={inView ? { opacity: 1 } : undefined}
          transition={{ duration: 0.4 }}
          className="font-display text-[clamp(1.75rem,3.6vw,3.9rem)] leading-[1.08] font-medium tracking-[-0.025em]"
        >
          {/* the indent: two columns wide, carrying the label */}
          <span className="relative hidden w-[16.66%] min-w-[11rem] align-baseline sm:inline-block">
            <span className="mono-label absolute bottom-[0.35em] left-0 text-brand">{intro.label}</span>
          </span>
          <span className="sr-only">{statement}</span>
          {words.map((w, i) => (
            <span key={i} aria-hidden className="-mx-[0.2em] -mb-[0.28em] inline-block overflow-hidden px-[0.2em] pb-[0.28em] align-top">
              <motion.span
                className={i < plain(intro.lines.join(" ")).split(/\s+/).length ? "inline-block text-ink" : "inline-block text-ink/70"}
                initial={reduce ? false : { y: "110%" }}
                animate={inView ? { y: "0%" } : undefined}
                transition={{ duration: 0.7, ease: [0.52, 0, 0, 1], delay: 0.1 + i * 0.03 }}
              >
                {w}
              </motion.span>
              {" "}
            </span>
          ))}
        </motion.p>

        <ol className="mt-[clamp(2.5rem,7svh,4.5rem)] max-md:mt-7 grid gap-x-10 gap-y-8 border-t border-line pt-[clamp(1.75rem,4svh,2.5rem)] sm:grid-cols-2 lg:grid-cols-4">
          {intro.points.map((p, i) => (
            <motion.li
              key={p.title}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: inViewMargin }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.3 + i * 0.08 }}
              className="grid grid-cols-[2.25rem_1fr] gap-x-2"
            >
              <span className="mono-label pt-1 text-brand">({pad2(i + 1)})</span>
              <div>
                <h3 className="text-[17px] font-semibold tracking-[-0.01em]">{p.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-slate">{p.text}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
