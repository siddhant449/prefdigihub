"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ServicePageProps } from "../pages/types";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { cn } from "@/lib/utils";
import { ease } from "@/lib/motion";
import { Heading, Rise, pad2 } from "../parts";
import { Glow } from "@/components/ui/atmosphere";

/**
 * 05 What we report, as one centered line of giant words. The active word
 * underlines itself and its meaning appears beneath; they step along on
 * their own while in view until someone picks one. Opens centered, unlike
 * the sections around it.
 */
export function SeoFocus({ page }: ServicePageProps) {
  const f = page.focus;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px -20% 0px" });
  const calm = useCalmMotion();
  const reduce = useSafeReducedMotion();
  const [on, setOn] = useState(0);
  const [picked, setPicked] = useState(false);
  const n = f?.items.length ?? 0;

  useEffect(() => {
    if (!inView || calm || picked || !n) return;
    const t = setInterval(() => setOn((o) => (o + 1) % n), 3200);
    return () => clearInterval(t);
  }, [inView, calm, picked, n]);

  if (!f) return null;
  const cur = f.items[on];

  return (
    <section className="relative overflow-clip bg-mist py-[clamp(4rem,11svh,7rem)] text-ink">
      <Glow tone="ice" className="top-[18%] left-1/2 size-[70vw] -translate-x-1/2" drift={60} />
      <Glow tone="brand" className="-bottom-[30vw] -left-[20vw] size-[46vw]" drift={40} breathe={false} />
      <div className="relative container-x flex flex-col items-center text-center">
        <Rise>
          <p className="mono-label text-slate">
            <span className="text-brand">05</span>&nbsp;&nbsp;{f.label}
          </p>
        </Rise>
        <Heading lines={f.lines} className="mt-5 text-[clamp(2rem,min(3.6vw,6.5svh),3.9rem)] leading-[1.05] tracking-[-0.035em]" />
        {f.body && (
          <Rise delay={0.15}>
            <p className="mx-auto mt-5 max-w-[36rem] text-[17px] leading-relaxed text-slate">{f.body}</p>
          </Rise>
        )}

        <div ref={ref} className="mt-[clamp(3rem,9svh,5.5rem)] w-full">
          <div role="group" aria-label={f.label} className="grid grid-cols-2 items-baseline justify-items-start gap-x-6 gap-y-4 sm:flex sm:flex-wrap sm:justify-center sm:gap-x-[clamp(1.25rem,3vw,3rem)] sm:gap-y-2">
            {f.items.map((it, i) => (
              <button
                key={it.title}
                type="button"
                aria-pressed={on === i}
                onClick={() => {
                  setOn(i);
                  setPicked(true);
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse") return;
                  setOn(i);
                  setPicked(true);
                }}
                className={cn(
                  "group relative pb-2 font-display text-[clamp(1.9rem,6.2vw,6.75rem)] leading-[0.95] font-medium tracking-[-0.05em] transition-colors duration-300",
                  on === i ? "text-ink" : "text-slate/70 hover:text-ink focus-visible:text-ink",
                )}
              >
                <sup className="mono-label mr-1 align-top text-[13px] text-brand">{pad2(i + 1)}</sup>
                {it.title}
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-[3px] origin-left rounded-full bg-brand transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    on === i ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </button>
            ))}
          </div>

          <div className="relative mx-auto mt-[clamp(1.75rem,5svh,2.75rem)] min-h-[5.5rem] max-w-[34rem]" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={on}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.4, ease: ease.out }}
                className="text-[clamp(1.05rem,1.3vw,1.2rem)] leading-relaxed text-slate"
              >
                <span className="font-medium text-ink">{cur.title}.</span> {cur.text}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
