"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { useCalmMotion, useCalmValue } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { accent } from "@/components/ui/text/accent";
import { cn } from "@/lib/utils";
import { pad2 } from "../parts";
import { Mask } from "../email/kit";
import { Columns, Glow } from "@/components/ui/atmosphere";

/**
 * Web process, after Dogstudio's studio page: the heading on the left and the
 * steps scattered across the grid as small editorial blocks at different
 * columns and heights, read like a page being laid out. Each block lifts 50px
 * (opacity .8s cubic-bezier(.215,.61,.355,1) +.1s, transform .75s
 * cubic-bezier(.165,.84,.44,1) +.3s, 0.1s apart) and a hairline across the
 * top grows with scroll. Phones: one plain column.
 */
const spots = [
  "lg:col-span-4 lg:col-start-8 lg:row-start-1 lg:self-end",
  "lg:col-span-4 lg:col-start-1 lg:row-start-2 lg:mt-[clamp(2.5rem,7svh,4rem)]",
  "lg:col-span-4 lg:col-start-5 lg:row-start-2 lg:mt-[clamp(5rem,14svh,8rem)]",
  "lg:col-span-4 lg:col-start-9 lg:row-start-2 lg:mt-[clamp(1rem,3svh,2rem)]",
  "lg:col-span-4 lg:col-start-7 lg:row-start-3 lg:mt-[clamp(1.5rem,4svh,2.5rem)]",
  "lg:col-span-4 lg:col-start-1 lg:row-start-3 lg:mt-[clamp(1.5rem,4svh,2.5rem)]",
];

export function WebProcess({ page }: { page: ServicePage }) {
  const p = page.process;
  const ref = useRef<HTMLElement>(null);
  const calm = useCalmMotion();
  const reduce = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 60%"] });
  const grow = useCalmValue(useSpring(scrollYProgress, { stiffness: 120, damping: 30 }), 1, calm);

  return (
    <section ref={ref} id="process" className="relative overflow-clip scroll-mt-24 bg-mist py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-ink">
      <Columns />
      <Glow tone="ice" className="top-[30%] -right-[20vw] size-[54vw]" />
      <div className="relative container-x">
        <motion.span
          aria-hidden
          className="block h-px origin-left bg-brand/60"
          style={{ scaleX: grow }}
        />
        <div className="mt-[clamp(2.5rem,7svh,4rem)] max-md:mt-7 grid gap-12 max-md:gap-6 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-0">
          <div className="lg:col-span-5 lg:row-start-1">
            <p className="mono-label text-slate">{p.label}</p>
            <h2 className="mt-5 font-display text-[clamp(2.4rem,min(4.6vw,8.5svh),4.75rem)] leading-[1] font-medium tracking-[-0.045em]">
              {p.lines.map((l, i) => (
                <Mask key={l} delay={0.08 * i} duration={1}>
                  {accent(l, "em-serif text-brand")}
                </Mask>
              ))}
            </h2>
            <p className="mt-5 max-w-[24rem] text-[16px] leading-relaxed text-slate">{p.body}</p>
          </div>
          <ol className="contents">
          {p.steps.map((s, i) => (
            <motion.li
              key={s.title}
              className={cn("relative max-md:pl-14", spots[i % spots.length])}
              initial={reduce ? false : { opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -8% 0px" }}
              transition={{
                opacity: { duration: 0.8, ease: [0.215, 0.61, 0.355, 1], delay: 0.1 + 0.1 * i },
                y: { duration: 0.75, ease: [0.165, 0.84, 0.44, 1], delay: 0.3 + 0.1 * i },
              }}
            >
              <p className="flex items-baseline gap-3 max-md:hidden">
                <span className="em-serif text-[clamp(2.5rem,3.6vw,3.5rem)] leading-none text-brand">{pad2(i + 1)}</span>
                <span className="mono-label text-slate">Step {i + 1}</span>
              </p>
              <h3 className="mt-4 font-display text-[clamp(1.4rem,1.9vw,1.85rem)] leading-[1.1] font-medium tracking-[-0.03em] max-md:mt-0 max-md:text-[1.25rem]">
                <span aria-hidden className="em-serif absolute top-0 left-0 text-[2rem] leading-[0.8] text-brand md:hidden">
                  {pad2(i + 1)}
                </span>
                {s.title}
              </h3>
              <p className="mt-3 max-md:mt-1 max-md:max-w-none max-md:text-[15px] max-w-[22rem] text-[clamp(1rem,1.2vw,1.15rem)] leading-[1.55] text-slate">{s.text}</p>
            </motion.li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
