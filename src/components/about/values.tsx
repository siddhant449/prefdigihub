"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { about } from "@/lib/about";
import { ChapterHead } from "@/components/ui/chapter-head";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { cn } from "@/lib/utils";
import { Rise } from "@/components/service/parts";
import { Columns, Glow } from "@/components/ui/atmosphere";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * 04 Values as one sentence. The five values are set inline as a single giant
 * line of type; one value at a time comes forward (serif, brand) while the
 * others recede, and its meaning rises into the caption beneath. It steps on
 * its own while in view until someone hovers or focuses a word. Phones and
 * reduced motion get the plain list: each word with its meaning.
 */
export function AboutValues() {
  const values = about.values;
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "-25% 0px -25% 0px" });
  const calm = useCalmMotion();
  const [on, setOn] = useState(0);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!inView || touched || calm) return;
    const t = setInterval(() => setOn((o) => (o + 1) % values.length), 3200);
    return () => clearInterval(t);
  }, [inView, touched, calm, values.length]);

  const pick = (i: number) => {
    setTouched(true);
    setOn(i);
  };
  const cur = values[on];

  return (
    <section ref={ref} className="relative overflow-clip bg-mist py-[clamp(4rem,11svh,7rem)] max-md:py-12 text-ink">
      <Columns />
      <Glow tone="brand" className="top-[10%] -right-[22vw] size-[50vw]" />
      <div className="relative container-x">
        <ChapterHead index="04" label="Our values" note="How we behave" />

        {calm ? (
          <ul className="mt-10 max-md:mt-6">
            {values.map((v) => (
              <li key={v.title} className="border-t border-line py-5 last:border-b">
                <Rise>
                  <p className="font-display text-[clamp(2.25rem,9vw,3.5rem)] leading-none font-medium tracking-[-0.045em]">{v.title}</p>
                  <p className="mt-2 text-[16px] leading-relaxed text-slate">{v.text}</p>
                </Rise>
              </li>
            ))}
          </ul>
        ) : (
          <>
            <Rise>
              <p className="mt-[clamp(2.5rem,8svh,5rem)] max-md:mt-7 font-display text-[clamp(2.75rem,6.4vw,7rem)] leading-[1.04] font-medium tracking-[-0.05em]">
                {values.map((v, i) => {
                  const punct = i < values.length - 1 ? "," : ".";
                  return (
                  <span key={v.title}>
                    <button
                      type="button"
                      aria-pressed={i === on}
                      onMouseEnter={() => pick(i)}
                      onFocus={() => pick(i)}
                      onClick={() => pick(i)}
                      aria-label={v.title}
                      className="group relative inline-grid cursor-default rounded-sm text-left align-baseline focus-visible:outline-offset-4"
                    >
                      {/* both faces share one cell, so the word keeps the width of the wider face and the line never re-wraps when the active value changes */}
                      <span
                        aria-hidden
                        className={cn(
                          "[grid-area:1/1] transition-[opacity,color] duration-500 ease-[cubic-bezier(0.25,1,0.5,1)]",
                          i === on ? "opacity-0" : "text-ink/25 group-hover:text-ink/60",
                        )}
                      >
                        {v.title}
                        <span className="text-ink/25">{punct}</span>
                      </span>
                      <span
                        aria-hidden
                        className={cn(
                          "em-serif [grid-area:1/1] text-brand transition-opacity duration-500 ease-[cubic-bezier(0.25,1,0.5,1)]",
                          i === on ? "opacity-100" : "opacity-0",
                        )}
                      >
                        {v.title}
                        <span className="font-display not-italic text-ink/25">{punct}</span>
                      </span>
                    </button>{" "}
                  </span>
                  );
                })}
              </p>
            </Rise>

            {/* the meaning of the value in front; rises in, the previous one rises out */}
            <div className="mt-[clamp(2rem,6svh,3.5rem)] max-md:mt-7 grid gap-6 border-t border-line pt-6 md:grid-cols-12" aria-live="polite">
              <p className="mono-label text-slate md:col-span-3">
                {String(on + 1).padStart(2, "0")} of {String(values.length).padStart(2, "0")}
              </p>
              <div className="relative overflow-hidden pb-[0.28em] md:col-span-7 md:col-start-5">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={cur.title}
                    initial={{ y: "110%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    exit={{ y: "-60%", opacity: 0 }}
                    transition={{ duration: 0.6, ease }}
                    className="font-display text-[clamp(1.35rem,2.1vw,2rem)] leading-[1.2] tracking-[-0.025em]"
                  >
                    {cur.text}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
