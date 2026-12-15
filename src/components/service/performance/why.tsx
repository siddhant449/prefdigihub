"use client";

import { motion } from "motion/react";
import type { ServicePageProps } from "../pages/types";
import { Glow } from "@/components/ui/atmosphere";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { inViewMargin } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { WordRise } from "../social/kit";
import { LiveCard, Photo } from "@/components/ui/photo";
import { ShoppingBag } from "lucide-react";

/** where each block sits on the 12-column grid (desktop); a calm, uneven scatter */
const spots = [
  "lg:col-start-8 lg:col-span-4 lg:row-start-1 lg:self-end",
  "lg:col-start-1 lg:col-span-4 lg:row-start-2",
  "lg:col-start-5 lg:col-span-4 lg:row-start-2 lg:mt-[clamp(3rem,8svh,5rem)]",
  "lg:col-start-9 lg:col-span-4 lg:row-start-2 lg:mt-[clamp(1rem,3svh,2rem)]",
  "lg:col-start-5 lg:col-span-4 lg:row-start-3 lg:mt-[clamp(0rem,1svh,1rem)]",
  "lg:col-start-9 lg:col-span-4 lg:row-start-3 lg:mt-[clamp(2.5rem,7svh,4.5rem)]",
];

/**
 * Performance "why" (Dogstudio studio recipe): the heading large at top left,
 * then the reasons as small editorial blocks scattered across the grid, each
 * a tracked label over a paragraph at 70% ink. Blocks rise 50px: opacity
 * 0.8s cubic-bezier(.215,.61,.355,1) +0.1s, transform 0.75s
 * cubic-bezier(.165,.84,.44,1) +0.3s, 0.1s apart. The last row opens with a
 * photo of an order being packed, a "New order" card looping over it.
 * Phones: a plain stack, the photo last.
 */
export function PerformanceWhy({ page }: ServicePageProps) {
  const why = page.why;
  const reduce = useSafeReducedMotion();
  return (
    <section className="relative overflow-hidden bg-surface py-[clamp(4rem,11svh,7rem)] max-md:py-12 text-ink">
      <Glow tone="ice" className="top-[10%] -right-[16vw] size-[54vw]" />
      <Glow tone="brand" className="-bottom-[18vw] left-[10vw] size-[40vw]" drift={50} />
      <div className="relative container-x grid gap-y-10 max-md:gap-y-6 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-[clamp(2rem,6svh,3.5rem)]">
        <div className="lg:col-span-6 lg:row-start-1">
          <WordRise
            as="h2"
            lines={why.lines}
            stagger={0.05}
            duration={0.8}
            ease={[0.16, 1, 0.3, 1]}
            className="font-display text-[clamp(2.6rem,min(6vw,11svh),6.5rem)] leading-[0.95] font-medium tracking-[-0.045em]"
          />
          <p className="mt-5 max-w-[26rem] text-[18px] leading-relaxed max-md:text-[16px] text-slate">{why.body}</p>
        </div>

        {why.items.map((it, i) => (
          <motion.article
            key={it.title}
            initial={reduce ? false : { opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: inViewMargin }}
            transition={{
              opacity: { duration: 0.8, ease: [0.215, 0.61, 0.355, 1], delay: 0.1 + (i % 2) * 0.1 },
              y: { duration: 0.75, ease: [0.165, 0.84, 0.44, 1], delay: 0.3 + (i % 2) * 0.1 },
            }}
            className={cn("max-w-[26rem]", spots[i % spots.length])}
          >
            <h3 className="text-[14px] font-semibold tracking-[0.18em] text-brand uppercase">{it.title}</h3>
            <p className="mt-3 max-md:mt-1 max-md:text-[1rem] font-display text-[clamp(1.15rem,1.55vw,1.4rem)] leading-[1.5] tracking-[-0.01em] text-ink/75">{it.text}</p>
          </motion.article>
        ))}

        <Photo
          src="/media/perf-order.webp"
          alt="A shop owner packing an order into a box"
          ratio="4/3"
          position="60% 50%"
          sizes="(min-width: 1024px) 30vw, 100vw"
          className="max-md:aspect-[16/10]! lg:col-span-4 lg:col-start-1 lg:row-start-3 lg:self-start"
        >
          <LiveCard className="right-3 bottom-3">
            <span className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-full bg-brand text-white">
                <ShoppingBag size={15} strokeWidth={2} />
              </span>
              <span>
                <span className="block font-semibold">New order</span>
                <span className="block text-slate">From your ad campaign</span>
              </span>
            </span>
          </LiveCard>
        </Photo>
      </div>
    </section>
  );
}
