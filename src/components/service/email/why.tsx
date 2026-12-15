"use client";

import { motion } from "motion/react";
import { useRef } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { useDarkZone } from "@/lib/page-theme";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { accent } from "@/components/ui/text/accent";
import { Mask, draw, expo } from "./kit";

/**
 * Email "why us", after Cuberto's "Benefits of working with us": a navy panel
 * with rounded top corners rising out of the page, a large white heading,
 * then one row per reason: a line glyph that draws itself, an uppercase label
 * set right, and the explanation from the middle of the page, with hairlines
 * between rows. Glyphs are drawn for this page only.
 */
export function EmailWhy({ page }: { page: ServicePage }) {
  const { why } = page;
  const ref = useRef<HTMLDivElement>(null);
  useDarkZone(ref);
  const reduce = useSafeReducedMotion();

  return (
    <section className="relative bg-surface text-white">
      <div ref={ref} data-surface="dark" className="relative rounded-t-[clamp(1.75rem,3vw,2.75rem)] bg-navy pt-[clamp(4.5rem,13svh,8.5rem)] max-md:pt-12 pb-[clamp(4rem,12svh,8rem)] max-md:pb-12">
        <div className="container-x">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-8">
            <div className="lg:col-span-7">
              <p className="mono-label text-ice">{why.label}</p>
              <h2 className="mt-5 font-display text-[clamp(2.25rem,4.6vw,4.75rem)] leading-[1.02] font-medium tracking-[-0.04em]">
                {why.lines.map((l, i) => (
                  <Mask key={l} delay={0.08 * i} duration={1}>
                    {accent(l, "em-serif text-ice")}
                  </Mask>
                ))}
              </h2>
            </div>
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: expo, delay: 0.2 }}
              className="max-w-[26rem] text-[16px] leading-relaxed text-white/75 lg:col-span-4 lg:col-start-9"
            >
              {why.body}
            </motion.p>
          </div>

          <ul className="mt-[clamp(3rem,9svh,5.5rem)] max-md:mt-8 border-b border-white/15">
            {why.items.map((it, i) => (
              <motion.li
                key={it.title}
                initial={reduce ? false : { opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -8% 0px" }}
                transition={{ duration: 0.8, ease: expo, delay: 0.05 * i }}
                className="group grid grid-cols-[2.75rem_1fr] items-start gap-x-5 gap-y-3 border-t border-white/15 py-[clamp(1.5rem,4svh,2.5rem)] max-md:gap-x-3 max-md:gap-y-0 max-md:py-4 md:grid-cols-[3.25rem_minmax(0,14rem)_1fr] lg:grid-cols-12 lg:gap-x-8"
              >
                <Glyph i={i} className="size-10 max-md:row-span-2 max-md:size-9 text-white/80 transition-colors duration-300 group-hover:text-ice lg:col-span-1" />
                <h3 className="mono-label pt-2 max-md:pt-0 text-white md:text-right lg:col-span-4">{it.title}</h3>
                <p className="col-span-2 max-md:col-span-1 max-md:col-start-2 max-md:mt-1 max-md:text-[15px] max-w-[34rem] text-[clamp(1.05rem,1.45vw,1.35rem)] leading-[1.4] text-white/80 transition-colors duration-300 group-hover:text-white md:col-span-1 lg:col-span-6 lg:col-start-7">
                  {it.text}
                </p>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Six simple line glyphs (40px grid, 1.25 stroke), one per reason, drawn on view. */
const glyphs: string[][] = [
  ["M20 4a16 16 0 1 1 0 32a16 16 0 1 1 0-32", "M20 10a10 10 0 1 1 0 20a10 10 0 1 1 0-20", "M20 17a3 3 0 1 1 0 6a3 3 0 1 1 0-6"],
  ["M20 7a6.5 6.5 0 1 1 0 13a6.5 6.5 0 1 1 0-13", "M7 35c1.8-7.5 6.8-11 13-11s11.2 3.5 13 11"],
  ["M31 23a11.5 11.5 0 1 1-2.6-11.2", "M30 5v7.5h-7.5", "M15 20l3.5 3.5L26 16"],
  ["M5 33h30", "M9 33V23", "M17 33V16", "M25 33V20", "M33 33V8"],
  ["M5 10h30v21H5z", "M5 10l15 12l15-12"],
  ["M15 10h20", "M15 20h20", "M15 30h20", "M5 10l2 2l3.5-4", "M5 20l2 2l3.5-4", "M5 30l2 2l3.5-4"],
];

function Glyph({ i, className }: { i: number; className?: string }) {
  const reduce = useSafeReducedMotion();
  const paths = glyphs[i % glyphs.length];
  return (
    <svg aria-hidden viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" className={className}>
      {paths.map((d, k) => (
        <motion.path
          key={k}
          d={d}
          initial={reduce ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          transition={{ duration: 1.2, ease: draw, delay: 0.15 + k * 0.12 }}
        />
      ))}
    </svg>
  );
}
