"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { about } from "@/lib/about";
import { ChapterHead } from "@/components/ui/chapter-head";
import { cn } from "@/lib/utils";
import { ease } from "@/lib/motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { pad2 } from "@/components/service/parts";

/** 06 In their words: one quote at a time in large serif, slow to change, easy to steer. */
export function AboutTestimonials() {
  const list = about.testimonials;
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px -20% 0px" });
  const reduce = useSafeReducedMotion();
  const go = (d: number) => setI((v) => (v + d + list.length) % list.length);

  useEffect(() => {
    if (!inView || held || reduce) return;
    const t = setTimeout(() => setI((v) => (v + 1) % list.length), 8000);
    return () => clearTimeout(t);
  }, [i, inView, held, reduce, list.length]);

  const t = list[i];

  return (
    <section
      ref={ref}
      aria-roledescription="carousel"
      aria-label="What clients say"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocusCapture={() => setHeld(true)}
      className="relative bg-surface pb-[clamp(4rem,12svh,8rem)] text-ink"
    >
      <div className="container-x">
        <ChapterHead index="05" label="In their words" note={`${list.length} clients`} />
        <div className="mt-[clamp(2rem,6svh,4rem)] grid gap-10 lg:grid-cols-12">
          <div className="relative min-h-[clamp(16rem,40svh,22rem)] lg:col-span-10" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.figure
                key={t.client}
                initial={reduce ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -14 }}
                transition={{ duration: 0.6, ease: ease.out }}
              >
                <blockquote className="em-serif text-[clamp(1.9rem,3.6vw,3.6rem)] leading-[1.12] text-ink">
                  <span aria-hidden className="text-brand">“</span>
                  {t.quote}
                  <span aria-hidden className="text-brand">”</span>
                </blockquote>
                <figcaption className="mono-label mt-7 flex items-center gap-3 text-slate">
                  <span aria-hidden className="h-px w-10 bg-ink" />
                  <span className="text-ink">{t.client}</span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between gap-6 border-t border-line pt-5">
          <span className="mono-label text-ink tabular-nums">
            {pad2(i + 1)} <span className="text-slate">/ {pad2(list.length)}</span>
          </span>
          <div className="flex items-center gap-2">
            {[
              { label: "Previous testimonial", d: -1, Icon: ArrowLeft },
              { label: "Next testimonial", d: 1, Icon: ArrowRight },
            ].map(({ label, d, Icon }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                onClick={() => go(d)}
                className={cn(
                  "grid size-12 place-items-center rounded-full border border-ink/20 text-ink transition-colors duration-300",
                  "hover:border-ink hover:bg-ink hover:text-on-ink focus-visible:border-ink focus-visible:bg-ink focus-visible:text-on-ink",
                )}
              >
                <Icon size={18} aria-hidden />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
