"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { about } from "@/lib/about";
import { ChapterHead } from "@/components/ui/chapter-head";
import { accent } from "@/components/ui/text/accent";
import { useDarkZone } from "@/lib/page-theme";
import { cn } from "@/lib/utils";
import { ease } from "@/lib/motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Rise } from "@/components/service/parts";

/**
 * 03 Mission, vision, goal: the page's one navy chapter. On desktop it pins
 * for a few screens and the three statements take the stage one after another
 * (the index on the left tracks progress). Phones read them stacked.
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

  return (
    <section ref={ref} data-surface="dark" className="relative bg-navy text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(50% 60% at 85% 20%, rgba(31,95,166,0.55), transparent 70%), radial-gradient(40% 50% at 5% 100%, rgba(59,156,187,0.25), transparent 70%)" }}
      />

      {/* desktop: pinned stage */}
      <div ref={pin} className="relative hidden lg:block" style={{ height: `${items.length * 100}svh` }}>
        <div className="sticky top-0 flex h-svh flex-col justify-center">
          <div className="container-x w-full">
            <ChapterHead index="03" label="What drives us" note="Mission · Vision · Goal" tone="dark" />
            <div className="mt-[clamp(2.5rem,8svh,5rem)] grid grid-cols-12 gap-10">
              <ol className="col-span-3 flex flex-col gap-4" aria-label="Mission, vision and goal">
                {items.map((it, i) => (
                  <li key={it.key} className="flex items-center gap-4">
                    <span aria-hidden className="relative h-px w-12 overflow-hidden bg-white/20">
                      <span className={cn("absolute inset-0 origin-left bg-ice transition-transform duration-700", i === active ? "scale-x-100" : "scale-x-0")} />
                    </span>
                    <span className={cn("mono-label transition-colors duration-500", i === active ? "text-white" : "text-white/45")}>{it.key}</span>
                  </li>
                ))}
              </ol>
              <div className="relative col-span-9 min-h-[clamp(16rem,44svh,24rem)]" aria-live="polite">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={cur.key}
                    initial={reduce ? false : { opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -20 }}
                    transition={{ duration: 0.55, ease: ease.out }}
                  >
                    <p className="mono-label text-ice">({cur.key})</p>
                    <h3 className="mt-4 font-display text-[clamp(2.75rem,min(5.4vw,10svh),6.25rem)] leading-[0.98] font-medium tracking-[-0.05em]">
                      {accent(cur.lead, "em-serif text-ice")}
                    </h3>
                    <p className="mt-6 max-w-[40rem] text-[clamp(1.05rem,1.3vw,1.25rem)] leading-relaxed text-white/75">{cur.text}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* phones and tablets: stacked */}
      <div className="container-x relative py-[clamp(4rem,12svh,7rem)] lg:hidden">
        <ChapterHead index="03" label="What drives us" note="Mission · Vision · Goal" tone="dark" />
        <div className="mt-10 flex flex-col gap-12">
          {items.map((it, i) => (
            <Rise key={it.key} delay={0.05 * i} className="border-t border-white/20 pt-6">
              <p className="mono-label text-ice">({it.key})</p>
              <h3 className="mt-3 font-display text-[clamp(2rem,8vw,3.25rem)] leading-[1.02] font-medium tracking-[-0.045em]">
                {accent(it.lead, "em-serif text-ice")}
              </h3>
              <p className="mt-4 text-[16px] leading-relaxed text-white/75">{it.text}</p>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
}
