"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ServicePageProps } from "../pages/types";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { cn } from "@/lib/utils";
import { Heading, Rise, pad2 } from "../parts";
import { Columns, Glow } from "@/components/ui/atmosphere";

/** how long each industry holds the stage before the next one takes it */
const HOLD = 4800;

/**
 * 05 Who we help, as an industry index: the eight kinds of business we work
 * with set as a numbered list on the left, and on the right, set large in
 * serif italic, the kind of question their customers ask an AI assistant.
 * The index advances on its own (a hairline under the active row fills as it
 * holds), and hovering, focusing or clicking a row takes over; leaving the
 * list lets it run again. The question rises word by word over a faint
 * oversized numeral. Reduced motion: still, rows switch on demand. Phones:
 * each industry stacked with its question.
 */
export function AiFocus({ page }: ServicePageProps) {
  const f = page.focus;
  const reduce = useSafeReducedMotion();
  const calm = useCalmMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px -20% 0px" });
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const n = f?.items.length ?? 0;
  const auto = inView && !held && !reduce && !calm;

  useEffect(() => {
    if (!auto || n === 0) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % n), HOLD);
    return () => clearTimeout(t);
  }, [auto, active, n]);

  if (!f) return null;
  const cur = f.items[active];

  const head = (
    <div className="grid gap-x-8 gap-y-5 lg:grid-cols-12 lg:items-end">
      <div className="lg:col-span-7">
        <Rise>
          <p className="mono-label text-slate">
            <span className="text-brand">05</span>&nbsp;&nbsp;{f.label}
          </p>
        </Rise>
        <Heading lines={f.lines} className="mt-5 text-[clamp(2rem,min(3.8vw,7svh),4.1rem)] leading-[1.04] tracking-[-0.035em]" />
      </div>
      {f.body && (
        <Rise delay={0.15} className="lg:col-span-4 lg:col-start-9">
          <p className="text-[17px] leading-relaxed max-md:text-[16px] text-slate">{f.body}</p>
        </Rise>
      )}
    </div>
  );

  if (calm) {
    return (
      <section className="relative overflow-clip bg-mist py-[clamp(4rem,11svh,7rem)] max-md:py-12 text-ink">
        <Glow tone="ice" className="top-[10%] -right-[30vw] size-[90vw]" />
        <div className="relative container-x">
          {head}
          <ol className="mt-10 border-t border-line max-md:mt-5 max-md:border-t-0 phone-rail">
            {f.items.map((it, i) => (
              <li key={it.title} className="border-b border-line py-5 max-md:rounded-[20px] max-md:border max-md:bg-surface max-md:p-5">
                <Rise delay={0.04 * (i % 3)}>
                  <p className="flex items-baseline gap-3">
                    <span className="mono-label text-brand tabular-nums">{pad2(i + 1)}</span>
                    <span className="font-display text-[clamp(1.25rem,5vw,1.6rem)] leading-tight font-medium tracking-[-0.025em]">{it.title}</span>
                  </p>
                  {it.text && <p className="em-serif mt-2 pl-[2.1rem] max-md:mt-4 max-md:pl-0 max-md:text-[1.35rem] text-[clamp(1.15rem,4.6vw,1.4rem)] leading-snug text-slate">&ldquo;{it.text}&rdquo;</p>}
                </Rise>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="relative overflow-clip bg-mist py-[clamp(4rem,11svh,7rem)] max-md:py-12 text-ink">
      <Glow tone="ice" className="-top-[10vw] right-[-14vw] size-[56vw]" drift={60} />
      <Glow tone="brand" className="-bottom-[22vw] left-[18vw] size-[44vw]" drift={50} />
      <Columns count={12} className="opacity-60" />

      <div className="relative container-x">
        {head}

        <div className="mt-[clamp(2.5rem,7svh,4.5rem)] max-md:mt-7 grid grid-cols-12 gap-x-8">
          {/* the index */}
          <ol
            aria-label={`${f.label}: industries`}
            className="col-span-5 border-t border-line"
            onPointerLeave={() => setHeld(false)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
            }}
          >
            {f.items.map((it, i) => {
              const on = i === active;
              return (
                <li key={it.title} className="relative border-b border-line">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      setActive(i);
                      setHeld(true);
                    }}
                    onFocus={() => {
                      setActive(i);
                      setHeld(true);
                    }}
                    onPointerEnter={(e) => {
                      if (e.pointerType !== "mouse") return;
                      setActive(i);
                      setHeld(true);
                    }}
                    className="group flex h-[clamp(2.75rem,5.8svh,3.6rem)] w-full items-center gap-4 text-left outline-none"
                  >
                    <span className={cn("mono-label w-6 tabular-nums transition-colors duration-300", on ? "text-brand" : "text-slate/70")}>
                      {pad2(i + 1)}
                    </span>
                    <span
                      className={cn(
                        "font-display text-[clamp(1.15rem,min(1.75vw,3.4svh),1.65rem)] leading-none font-medium tracking-[-0.025em] transition-[color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        on ? "translate-x-2 text-ink" : "text-slate/75 group-hover:text-ink group-focus-visible:text-ink",
                      )}
                    >
                      {it.title}
                    </span>
                    <span
                      aria-hidden
                      className={cn("ml-auto size-2 rounded-full bg-brand transition-[opacity,transform] duration-500", on ? "scale-100 opacity-100" : "scale-0 opacity-0")}
                    />
                  </button>
                  {/* the hold: a hairline under the active row fills while it has the stage */}
                  {on && (
                    <motion.span
                      key={`${active}-${auto}`}
                      aria-hidden
                      className="absolute inset-x-0 -bottom-px h-px origin-left bg-brand"
                      initial={{ scaleX: auto ? 0 : 1 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: auto ? HOLD / 1000 : 0.3, ease: "linear" }}
                    />
                  )}
                  <span className="sr-only">{it.text}</span>
                </li>
              );
            })}
          </ol>

          {/* the stage: the question their customers ask (decorative copy of the list's text) */}
          <div aria-hidden className="relative col-span-6 col-start-7 flex min-h-[clamp(18rem,42svh,26rem)] flex-col">
            <AnimatePresence initial={false}>
              <motion.span
                key={`n${active}`}
                className="pointer-events-none absolute -right-[0.04em] -bottom-[0.18em] font-display text-[clamp(9rem,min(20vw,38svh),19rem)] leading-none font-medium tracking-[-0.06em] text-ink/[0.045] tabular-nums"
                initial={reduce ? false : { opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -30 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                {pad2(active + 1)}
              </motion.span>
            </AnimatePresence>

            <p className="mono-label relative flex items-center justify-between gap-4 text-slate">
              <span className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-brand" />
                What their customers ask
              </span>
              <span className="tabular-nums">
                {pad2(active + 1)} / {pad2(n)}
              </span>
            </p>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                className="relative mt-[clamp(1.75rem,6svh,3.5rem)] max-md:mt-6"
                exit={reduce ? undefined : { opacity: 0, y: -14, transition: { duration: 0.3 } }}
              >
                <p className="em-serif text-[clamp(1.9rem,min(3.2vw,6.2svh),3.5rem)] leading-[1.1] text-ink">
                  {`“${cur.text}”`.split(" ").map((w, i) => (
                    <span key={i}>
                      <span className="-mx-[0.2em] -mb-[0.2em] inline-block overflow-hidden px-[0.2em] pb-[0.2em] align-top">
                        <motion.span
                          className="inline-block"
                          initial={reduce ? false : { y: "105%" }}
                          animate={{ y: "0%" }}
                          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.05 + i * 0.035 }}
                        >
                          {w}
                        </motion.span>
                      </span>{" "}
                    </span>
                  ))}
                </p>
                <motion.p
                  className="mono-label mt-6 text-brand"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                >
                  {cur.title}
                </motion.p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
