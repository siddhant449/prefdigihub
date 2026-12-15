"use client";

import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { about } from "@/lib/about";
import { ChapterHead } from "@/components/ui/chapter-head";
import { accent } from "@/components/ui/text/accent";
import { useDarkZone } from "@/lib/page-theme";
import { cn } from "@/lib/utils";
import { ease } from "@/lib/motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Rise } from "@/components/service/parts";
import { PurposeVisual, PurposeVisualInView, type PurposeKind } from "./purpose-visuals";

/**
 * 03 Mission, vision, goal: the page's one navy chapter. On desktop it pins
 * for about a screen per statement and the three statements take the stage one after another
 * (the index on the left tracks progress), each with its own figure on the
 * right that draws itself once its statement arrives: business sizes for the mission, a
 * turning globe for the vision, the 3x return for the goal. Phones read them
 * stacked, each figure drawing once in view.
 */
export function AboutPurpose() {
  const ref = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const reduce = useSafeReducedMotion();
  const [active, setActive] = useState(0);
  const items = about.purpose;
  useDarkZone(ref);

  const { scrollYProgress } = useScroll({ target: pin, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(items.length - 1, Math.floor(v * items.length))));

  const cur = items[active];
  // each figure draws itself in full once its statement takes the stage (not scrubbed by the scroll), so it is always complete while you read
  const draw = useMotionValue(reduce ? 1 : 0);
  useEffect(() => {
    if (reduce) return;
    draw.set(0);
    const c = animate(draw, 1, { duration: 1.8, ease: [0.22, 1, 0.36, 1], delay: 0.5 });
    return () => c.stop();
  }, [active, reduce, draw]);

  return (
    <section ref={ref} data-surface="dark" className="relative bg-navy text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(50% 60% at 85% 20%, rgba(31,95,166,0.55), transparent 70%), radial-gradient(40% 50% at 5% 100%, rgba(59,156,187,0.25), transparent 70%)" }}
      />

      {/* desktop: pinned stage */}
      <div ref={pin} className="relative hidden lg:block" style={{ height: `${items.length * 130 + 40}svh` }}>
        <div className="sticky top-0 flex h-svh flex-col justify-center">
          <div className="container-x w-full">
            <ChapterHead index="03" label="What drives us" note="Mission · Vision · Goal" tone="dark" />
            <div className="mt-[clamp(2rem,6svh,4rem)] max-md:mt-7 grid grid-cols-12 items-center gap-x-10">
              <ol className="col-span-2 flex flex-col gap-4 self-start" aria-label="Mission, vision and goal">
                {items.map((it, i) => (
                  <li key={it.key} className="flex items-center gap-4">
                    <span aria-hidden className={cn("size-2 rounded-full border transition-colors duration-500", i === active ? "border-ice bg-ice" : "border-white/35 bg-transparent")} />
                    <span className={cn("mono-label transition-colors duration-500", i === active ? "text-white" : "text-white/45")}>{it.key}</span>
                  </li>
                ))}
              </ol>
              <div className="relative col-span-5 min-h-[clamp(16rem,40svh,22rem)] self-start" aria-live="polite">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={cur.key}
                    initial={reduce ? false : { opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -20 }}
                    transition={{ duration: 0.55, ease: ease.out }}
                  >
                    <p className="mono-label text-ice">({cur.key})</p>
                    <h3 className="mt-4 font-display text-[clamp(2.5rem,min(4.4vw,8.5svh),5.25rem)] leading-[0.98] font-medium tracking-[-0.05em]">
                      {accent(cur.lead, "em-serif text-ice")}
                    </h3>
                    <p className="mt-6 max-w-[32rem] text-[clamp(1.05rem,1.2vw,1.2rem)] leading-relaxed text-white/75">{cur.text}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="relative col-span-5 flex justify-end">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={cur.key}
                    className="w-full max-w-[min(100%,calc(100svh-17rem))]"
                    initial={reduce ? false : { opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reduce ? undefined : { opacity: 0, scale: 1.03 }}
                    transition={{ duration: 0.5, ease: ease.out }}
                  >
                    <PurposeVisual kind={cur.key as PurposeKind} progress={draw} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* phones and tablets: stacked */}
      <div className="container-x relative py-[clamp(4rem,12svh,7rem)] max-md:py-12 lg:hidden">
        <ChapterHead index="03" label="What drives us" note="Mission · Vision · Goal" tone="dark" />
        <div className="mt-10 flex flex-col gap-12 max-md:mt-6 max-md:gap-8">
          {items.map((it, i) => (
            <Rise key={it.key} delay={0.05 * i} className="border-t border-white/20 pt-6 max-md:pt-4">
              <p className="mono-label text-ice">({it.key})</p>
              <h3 className="mt-3 max-md:mt-2 max-md:text-[1.75rem] font-display text-[clamp(2rem,8vw,3.25rem)] leading-[1.02] font-medium tracking-[-0.045em]">
                {accent(it.lead, "em-serif text-ice")}
              </h3>
              <p className="mt-4 text-[16px] leading-relaxed text-white/75">{it.text}</p>
              <PurposeVisualInView kind={it.key as PurposeKind} className={cn("mx-auto mt-8 w-full max-w-[22rem] max-md:mt-5 max-md:max-w-[19rem]", it.key === "Vision" && "mb-16")} />
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
}
