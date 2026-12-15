"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";
import { about } from "@/lib/about";
import { ChapterHead } from "@/components/ui/chapter-head";
import { cn } from "@/lib/utils";
import { ease } from "@/lib/motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { pad2 } from "@/components/service/parts";
import { Glow } from "@/components/ui/atmosphere";

/**
 * 05 In their words: one quote at a time in large serif. Words rise out of
 * masks; a full-width rule fills over the 8 seconds before the next quote.
 */
export function AboutTestimonials() {
  const list = about.testimonials;
  const [i, setI] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px -20% 0px" });
  const reduce = useSafeReducedMotion();
  const go = (d: number) => setI((v) => (v + d + list.length) % list.length);

  useEffect(() => {
    if (!inView || reduce) return;
    const t = setTimeout(() => setI((v) => (v + 1) % list.length), 8000);
    return () => clearTimeout(t);
  }, [i, inView, reduce, list.length]);

  const t = list[i];

  return (
    <section
      ref={ref}
      aria-roledescription="carousel"
      aria-label="What clients say"
      className="relative overflow-clip bg-surface py-[clamp(4rem,11svh,7rem)] max-md:py-12 text-ink"
    >
      <Glow tone="ice" className="-top-[20vw] -left-[18vw] size-[56vw]" />
      <Glow
        tone="teal"
        className="-right-[16vw] -bottom-[22vw] size-[42vw]"
        drift={50}
      />
      <div className="relative container-x">
        <ChapterHead
          index="05"
          label="In their words"
          note={`${list.length} clients`}
        />
        <div className="mt-[clamp(2rem,6svh,4rem)] max-md:mt-7 grid gap-10 max-md:gap-6 lg:grid-cols-12">
          <div
            className="relative min-h-[clamp(13rem,30svh,18rem)] lg:col-span-10"
            aria-live="polite"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.figure
                key={t.client}
                initial={reduce ? false : { opacity: 1 }}
                animate={{ opacity: 1 }}
                exit={reduce ? undefined : { opacity: 0, y: -14 }}
                transition={{ duration: 0.6, ease: ease.out }}
              >
                <blockquote className="em-serif text-[clamp(1.9rem,3.6vw,3.6rem)] leading-[1.12] text-ink">
                  <span className="sr-only">{t.quote}</span>
                  {/* each word rises out of its own mask (Rejouice line rise), 0.025s apart */}
                  <span aria-hidden>
                    {`“${t.quote}”`.split(" ").map((w, k) => (
                      <Fragment key={k}>
                        <span className="-mx-[0.2em] -mb-[0.28em] inline-block overflow-hidden px-[0.2em] pb-[0.28em] align-top">
                          <motion.span
                            className="inline-block"
                            initial={reduce ? false : { y: "110%" }}
                            animate={{ y: "0%" }}
                            transition={{
                              duration: 0.8,
                              ease: [0.16, 1, 0.3, 1],
                              delay: k * 0.025,
                            }}
                          >
                            {w}
                          </motion.span>
                        </span>{" "}
                      </Fragment>
                    ))}
                  </span>
                </blockquote>
                <figcaption className="mono-label mt-7 flex items-center gap-3 text-slate">
                  <span className="text-ink">{t.client}</span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
        </div>

        {/* the timer: a full-width rule that fills while the quote is shown */}
        <div aria-hidden className="relative mt-8 max-md:mt-6 h-px w-full bg-line">
          {inView && !reduce && (
            <motion.span
              key={i}
              className="absolute inset-0 origin-left bg-ink"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 8, ease: "linear" }}
            />
          )}
        </div>
        <div className="flex items-center justify-between gap-6 pt-5">
          <span className="mono-label text-ink tabular-nums">
            {pad2(i + 1)}{" "}
            <span className="text-slate">/ {pad2(list.length)}</span>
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
