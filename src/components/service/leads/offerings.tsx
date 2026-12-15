"use client";

import { motion } from "motion/react";
import type { ServicePageProps } from "../pages/types";
import { Heading } from "../parts";
import { PhoneList } from "../phone-list";
import { inViewMargin } from "@/lib/motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Glow } from "@/components/ui/atmosphere";

/**
 * 02 What we do, as Basement's big-prose services grid: two columns of large,
 * heavy paragraphs, each under a muted label and a hairline. The right column
 * starts lower, so the blocks step down in a loose staircase. Opens with the
 * heading alone at display size, no label. On phones the two columns fold into
 * one list, kept in number order. Each block: the hairline grows
 * (Rejouice: scaleX .38 to 1, 1s), then the label and prose lift in.
 */
export function LeadsOfferings({ page }: ServicePageProps) {
  const { offerings } = page;
  const left = offerings.items.filter((_, i) => i % 2 === 0);
  const right = offerings.items.filter((_, i) => i % 2 === 1);

  return (
    <section aria-label={offerings.label} className="relative overflow-clip bg-surface py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-ink">
      <Glow tone="ice" className="top-[5%] -left-[20vw] size-[54vw]" />
      <Glow tone="brand" className="-bottom-[14vw] -right-[18vw] size-[46vw]" drift={60} />
      <div className="relative container-x">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <Heading
            lines={offerings.lines}
            className="text-[clamp(2.75rem,min(7vw,12svh),7.5rem)] leading-[0.95] tracking-[-0.05em] lg:col-span-9"
          />
          <p className="max-w-[24rem] text-[16px] leading-relaxed text-slate lg:col-span-3 lg:justify-self-end">{offerings.body}</p>
        </div>

        <PhoneList items={offerings.items} className="mt-6" />
        <div className="mt-[clamp(3rem,10svh,6rem)] max-md:hidden grid gap-x-[clamp(2rem,4vw,4.5rem)] gap-y-[clamp(2.5rem,7svh,4.5rem)] md:grid-cols-2">
          <Column items={left} start={0} />
          <Column items={right} start={1} className="md:pt-[clamp(4rem,14svh,9rem)]" />
        </div>
      </div>
    </section>
  );
}

function Column({
  items,
  start,
  className,
}: {
  items: ServicePageProps["page"]["offerings"]["items"];
  start: number;
  className?: string;
}) {
  return (
    <ol className={className} start={start + 1}>
      {items.map((it, k) => (
        <Block key={it.label} item={it} n={start + k * 2 + 1} last={k === items.length - 1} />
      ))}
    </ol>
  );
}

function Block({ item, n, last }: { item: ServicePageProps["page"]["offerings"]["items"][number]; n: number; last: boolean }) {
  const reduce = useSafeReducedMotion();
  const view = { once: true, margin: inViewMargin };
  return (
    <motion.li
      initial={reduce ? false : "hidden"}
      whileInView="shown"
      viewport={view}
      style={{ order: n }}
      className={last ? "" : "md:mb-[clamp(2.5rem,7svh,4.5rem)]"}
    >
      <div className="flex items-baseline justify-between gap-4 pb-2.5">
        <motion.h3
          variants={{ hidden: { opacity: 0, y: 10 }, shown: { opacity: 1, y: 0 } }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          className="font-display text-[clamp(1.05rem,1.55vw,1.45rem)] font-semibold tracking-[-0.03em] text-slate"
        >
          {item.label}
        </motion.h3>
        <span aria-hidden className="font-mono text-[13px] text-slate">
          {String(n).padStart(2, "0")}
        </span>
      </div>
      <motion.span
        aria-hidden
        className="block h-px w-full origin-left bg-line"
        variants={{ hidden: { scaleX: 0.38 }, shown: { scaleX: 1 } }}
        transition={{ duration: 1, ease: [0.645, 0.045, 0.355, 1] }}
      />
      <div className="overflow-hidden pt-4 pb-[0.28em] -mb-[0.28em]">
        <motion.p
          variants={{ hidden: { y: "35%", opacity: 0 }, shown: { y: "0%", opacity: 1 } }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          className="font-display text-[clamp(1.6rem,2.6vw,2.6rem)] leading-[0.98] font-semibold tracking-[-0.04em]"
        >
          {item.title}
        </motion.p>
      </div>
      <motion.p
        variants={{ hidden: { opacity: 0 }, shown: { opacity: 1 } }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="mt-3 max-w-[32rem] text-[15px] leading-relaxed text-slate"
      >
        {item.text}
      </motion.p>
    </motion.li>
  );
}
