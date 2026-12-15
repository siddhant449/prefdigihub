"use client";

import { motion } from "motion/react";
import type { ServicePageProps } from "../pages/types";
import { accent } from "@/components/ui/text/accent";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Columns, Glow } from "@/components/ui/atmosphere";

/**
 * 06 Why Pref Digi Hub, as 14islands' two-tone values list: a small label in
 * the left column, the points in the right half, each title and its sentence
 * set at the same size, the title muted and the sentence in ink, so every
 * point reads as one continuous thought. Items lift 48px into place (~1s).
 */
export function LeadsWhy({ page }: ServicePageProps) {
  const { why } = page;
  const reduce = useSafeReducedMotion();

  return (
    <section aria-label={why.label} className="relative overflow-clip bg-mist py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-ink">
      <Columns />
      <Glow tone="teal" className="top-[20%] -left-[18vw] size-[48vw]" />
      <div className="relative container-x grid gap-10 max-md:gap-6 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[clamp(6rem,16svh,9rem)]">
            <p className="mono-label text-ink">{why.label}</p>
            <p className="mt-6 max-w-[30rem] font-display text-[clamp(2.1rem,3.6vw,3.75rem)] leading-[1.02] font-medium tracking-[-0.04em]">
              {accent(why.lines.join(" "))}
            </p>
            <p className="mt-4 max-w-[24rem] text-[16px] leading-relaxed text-slate">{why.body}</p>
          </div>
        </div>

        <ol className="flex flex-col gap-[clamp(2rem,5.5svh,3.25rem)] max-md:gap-4 lg:col-span-6 lg:col-start-7">
          {why.items.map((it) => (
            <motion.li
              key={it.title}
              initial={reduce ? false : { opacity: 0, y: 48 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[clamp(1.5rem,1.85vw,1.9rem)] max-md:text-[1.125rem] leading-[1.3] tracking-[-0.03em]"
            >
              <span className="block text-ink/55">{it.title}</span>
              <span className="block text-ink">{it.text}</span>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
