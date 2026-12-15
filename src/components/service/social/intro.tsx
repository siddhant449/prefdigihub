"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import type { ServicePageProps } from "../pages/types";
import { plain } from "@/components/ui/text/accent";
import { useCalmMotion, useCalmValue } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { inViewMargin } from "@/lib/motion";
import { Glow } from "@/components/ui/atmosphere";

/**
 * Social intro (14islands values recipe): a small label column on the left,
 * and in the right half one continuous list where each item's title and its
 * text are the same size, the title muted and the text in ink. Items rise
 * 48px into place (1s, expo out) and drift a little with scroll.
 */
export function SocialIntro({ page }: ServicePageProps) {
  const { intro } = page;
  const items = [{ title: plain(intro.lines.join(" ")), text: intro.body }, ...intro.points];
  return (
    <section className="relative overflow-clip bg-surface py-[clamp(4rem,12svh,7.5rem)] max-md:py-12 text-ink">
      <Glow tone="ice" className="-top-[18vw] -left-[20vw] size-[56vw]" />
      <Glow tone="brand" className="-right-[22vw] -bottom-[20vw] size-[46vw]" drift={60} />
      <div className="relative container-x grid gap-y-8 lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-5">
          {/* the label set as the section's title, held while the list scrolls past */}
          <div className="lg:sticky lg:top-28">
            <p className="mono-label text-brand">01</p>
            <h2 className="em-serif mt-3 text-[clamp(2.6rem,4.8vw,5rem)] leading-[0.95] tracking-[-0.02em] text-ink">{intro.label}</h2>
          </div>
        </div>
        <ol className="flex flex-col gap-[clamp(1.75rem,5svh,3rem)] max-md:gap-6 lg:col-span-7">
          {items.map((it, i) => (
            <Item key={it.title} index={i} title={it.title} text={it.text} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function Item({ title, text, index }: { title: string; text: string; index: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const reduce = useSafeReducedMotion();
  const calm = useCalmMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // a small parallax that grows down the list (10px for the first, ~17px for the last)
  const drift = useCalmValue(useTransform(scrollYProgress, [0, 1], [10 + index * 1.5, -(10 + index * 1.5)]), 0, calm);
  return (
    <motion.li ref={ref} style={{ y: drift }}>
      <motion.p
        initial={reduce ? false : { opacity: 0, y: 48 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: inViewMargin }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.05 * index }}
        className="font-display text-[clamp(1.4rem,1.9vw,1.85rem)] leading-[1.3] font-medium tracking-[-0.035em]"
      >
        <span className="text-ink/50">{title.replace(/\.$/, "")}. </span>
        {text}
      </motion.p>
    </motion.li>
  );
}
