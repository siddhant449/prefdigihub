"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { CalendarDays, ChartNoAxesColumnIncreasing, Clapperboard, Megaphone, MessagesSquare } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { ServicePageProps } from "../pages/types";
import { Glow } from "@/components/ui/atmosphere";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { cn } from "@/lib/utils";
import { Heading, Rise, pad2 } from "../parts";
import { ActivityMini, ActivityScene } from "./activity-scenes";
import { SocialMark, type SocialKey } from "./marks";

/**
 * 01 Social intro: what social media marketing is, in one sentence with the
 * platforms' own marks set in it, over its five activities. The activities
 * are five joined panels that run from ice to navy; the open one is wide and
 * plays its scene, the closed ones hold a small picture of theirs. Panels open in turn while on screen, and any can be
 * picked. Below xl the same five are rows, one open at a time, so the height
 * of the section never changes.
 */
const STEP = 5000;
const ICONS = [CalendarDays, Clapperboard, Megaphone, MessagesSquare, ChartNoAxesColumnIncreasing];
const dark = "text-[#06163F] night:text-white";
const PANELS = [
  cn("bg-[linear-gradient(170deg,#E4F6FB,#CFEDF7)] night:bg-[linear-gradient(170deg,#123047,#13364F)]", dark),
  cn("bg-[linear-gradient(170deg,#C9EAF6,#AEDCEF)] night:bg-[linear-gradient(170deg,#143B58,#154263)]", dark),
  cn("bg-[linear-gradient(170deg,#A3D5EC,#7FBFE0)] night:bg-[linear-gradient(170deg,#164A70,#17517D)]", dark),
  "bg-[linear-gradient(170deg,#2B6FB8,#1F5FA6)] text-white",
  "bg-[linear-gradient(170deg,#0F2F6B,#06163F)] text-white night:bg-[linear-gradient(170deg,#2F78C4,#2468B2)]",
];
const MOVE = "duration-[800ms] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none";

export function SocialIntro({ page }: ServicePageProps) {
  const { intro } = page;
  const points = intro.points;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduce = useSafeReducedMotion();
  const [at, setAt] = useState(0);
  const id = useId();

  useEffect(() => {
    if (!inView || reduce) return;
    const t = setTimeout(() => setAt((a) => (a + 1) % points.length), STEP);
    return () => clearTimeout(t);
  }, [inView, reduce, at, points.length]);

  return (
    <section className="relative overflow-clip bg-surface py-[clamp(4rem,11svh,7rem)] text-ink max-md:py-12">
      <Glow tone="ice" className="-top-[18vw] -left-[20vw] size-[56vw]" />
      <Glow tone="brand" className="-right-[22vw] -bottom-[20vw] size-[46vw]" drift={60} />
      <div className="relative container-x">
        <div className="grid gap-x-12 gap-y-4 lg:grid-cols-12 lg:items-end">
          <Heading lines={intro.lines} className="text-[clamp(2.1rem,min(4.2vw,7.5svh),4.75rem)] leading-[1] tracking-[-0.04em] lg:col-span-6" />
          <Rise delay={0.15} className="lg:col-span-6">
            <p className="max-w-[42rem] text-[17px] leading-relaxed text-slate max-md:text-[16px]">
              <Definition text={intro.body} />
            </p>
          </Rise>
        </div>

        <div ref={ref} className="mt-[clamp(1.75rem,5svh,3rem)] max-md:mt-6">
          {/* ---------- wide: five joined panels ---------- */}
          <ol className="hidden h-[clamp(24rem,56svh,30rem)] gap-2.5 xl:flex">
            {points.map((p, i) => {
              const Icon = ICONS[i % ICONS.length];
              const on = i === at;
              const [a, b] = split(p.title);
              return (
                <li
                  key={p.title}
                  className={cn("relative min-w-0 basis-0 overflow-hidden rounded-[24px] transition-[flex-grow] [contain:paint]", MOVE, PANELS[i % PANELS.length], on ? "grow-[3.1]" : "grow")}
                >
                  <div className="pointer-events-none absolute inset-x-5 top-5 flex items-start justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl bg-white text-[#1F5FA6] shadow-[0_12px_24px_-14px_rgba(6,22,63,0.6)]">
                      <Icon size={22} strokeWidth={1.75} aria-hidden />
                    </span>
                    <span className="mono-label text-[13px] tabular-nums">{pad2(i + 1)}</span>
                  </div>
                  <div aria-hidden className="pointer-events-none absolute inset-x-0 top-5 bottom-[8.25rem]">
                    <div className={cn("absolute inset-y-0 left-1/2 flex w-[9rem] -translate-x-1/2 items-center justify-center pt-12 transition-opacity motion-reduce:transition-none", on ? "opacity-0 duration-200" : "opacity-100 delay-300 duration-500")}>
                      <ActivityMini i={i} />
                    </div>
                    <Scene on={on} i={i} still={reduce} className="absolute inset-y-0 left-1/2 flex w-[22rem] -translate-x-1/2 items-center justify-center" />
                  </div>
                  <div className="pointer-events-none absolute inset-x-5 bottom-5">
                    <h3 className="font-display text-[clamp(1.1rem,1.4vw,1.5rem)] leading-[1.12] font-medium tracking-[-0.03em] whitespace-nowrap">
                      {a} <br />
                      {b}
                    </h3>
                    <div id={`${id}w${i}`} className={cn("grid transition-[grid-template-rows,opacity]", MOVE, on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                      <div className="overflow-hidden">
                        <p className="w-[28rem] pt-2 text-[15px] leading-snug">{p.text}</p>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-expanded={on}
                    aria-controls={`${id}w${i}`}
                    aria-label={p.title}
                    onClick={() => setAt(i)}
                    className={cn("absolute inset-0 rounded-[24px] transition-colors duration-300 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current", !on && "cursor-pointer hover:bg-white/15")}
                  />
                </li>
              );
            })}
          </ol>

          {/* ---------- phones and tablets: five rows, one open ---------- */}
          <ol className="flex flex-col gap-2 xl:hidden">
            {points.map((p, i) => {
              const Icon = ICONS[i % ICONS.length];
              const on = i === at;
              return (
                <li key={p.title} className={cn("overflow-hidden rounded-[18px]", PANELS[i % PANELS.length])}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={on}
                      aria-controls={`${id}n${i}`}
                      onClick={() => setAt(i)}
                      className="flex min-h-14 w-full cursor-pointer items-center gap-3 px-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-[#1F5FA6]">
                        <Icon size={18} strokeWidth={1.75} aria-hidden />
                      </span>
                      <span className="flex-1 font-display text-[1.1rem] leading-tight font-medium tracking-[-0.025em]">{p.title}</span>
                      <span className="mono-label pr-1 text-[13px] tabular-nums">{pad2(i + 1)}</span>
                    </button>
                  </h3>
                  <div id={`${id}n${i}`} inert={!on} className={cn("grid transition-[grid-template-rows]", MOVE, on ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                    <div className="overflow-hidden">
                      <div aria-hidden className="relative h-[17rem] px-3">
                        <Scene on={on} i={i} still={reduce} className="flex size-full items-center justify-center py-2" />
                      </div>
                      {/* two lines for every row, so opening another never moves the page */}
                      <p className="min-h-[4.25rem] px-4 pt-1 pb-4 text-[15px] leading-snug md:min-h-0">{p.text}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Scene({ on, i, still, className }: { on: boolean; i: number; still: boolean; className?: string }) {
  return (
    <AnimatePresence>
      {on && (
        <motion.div
          className={className}
          initial={still ? false : { opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.4, delay: 0.3 } }}
          exit={{ opacity: 0, transition: { duration: still ? 0 : 0.25 } }}
        >
          <ActivityScene i={i} still={still} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** "Strategy & Planning" in two lines, the "&" ending the first; two plain words split between them */
function split(title: string) {
  const words = title.split(" ");
  return [words.slice(0, -1).join(" "), words[words.length - 1]];
}

/** the definition, with each platform's mark set before its name */
function Definition({ text }: { text: string }) {
  return text.split(/(Instagram|Facebook|LinkedIn|YouTube)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="font-medium whitespace-nowrap text-ink">
        <SocialMark name={part as SocialKey} className="mr-[0.3em] inline-block size-[1.05em] align-[-0.16em]" />
        {part}
      </span>
    ) : (
      part
    ),
  );
}
