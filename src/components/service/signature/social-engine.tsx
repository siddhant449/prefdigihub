"use client";

import Image from "next/image";
import { motion, useInView } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { ChapterHead } from "@/components/ui/chapter-head";
import { useDarkZone } from "@/lib/page-theme";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Heading, Rise } from "../parts";
import { SocialMark, type SocialKey } from "../social/marks";
import { PREVIEWS } from "./social-previews";

/**
 * Social signature, the page's navy chapter: "one idea, many formats", shown
 * rather than told. One sample idea sits on top; lines run from it to five
 * formats, and under each is the post it became, in that platform's own
 * layout. Every preview is alive at once; a highlight steps along the five.
 * From xl all five stand side by side. Below, they are a swipe row and the
 * five icons are its tabs; the row moves on by itself until it is touched.
 * Under it, the plan to repurpose loop as one line.
 */
const STEP = 3400;
const SHORT: Record<string, string> = {
  "LinkedIn post": "LinkedIn",
  "Instagram Reel": "Reel",
  "Instagram Story": "Story",
  "Instagram carousel": "Carousel",
  "YouTube Short": "Short",
};
const out = [0.16, 1, 0.3, 1] as const;

export function SocialEngineSignature({ page }: { page: ServicePage }) {
  const sig = page.signature;
  const formats = (sig.tokens ?? []).filter((f) => PREVIEWS[f]);
  const n = formats.length;
  const ref = useRef<HTMLElement>(null);
  useDarkZone(ref);

  const stage = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const inView = useInView(stage, { amount: 0.25 });
  const seen = useInView(stage, { once: true, amount: 0.15 });
  const reduce = useSafeReducedMotion();
  const live = inView && !reduce;
  const shown = seen || reduce;
  const [on, setOn] = useState(0);
  // once someone swipes the row, it is theirs: the highlight follows it instead
  const [held, setHeld] = useState(false);

  const show = useCallback(
    (i: number) => {
      const el = row.current;
      const card = el?.children[i] as HTMLElement | undefined;
      if (!el || !card || el.scrollWidth <= el.clientWidth + 4) return;
      el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
    },
    [reduce],
  );

  useEffect(() => {
    if (!live || held || n < 2) return;
    const t = setTimeout(() => {
      const next = (on + 1) % n;
      setOn(next);
      show(next);
    }, STEP);
    return () => clearTimeout(t);
  }, [live, held, on, n, show]);

  const follow = () => {
    const el = row.current;
    if (!el || !held) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    const d = [...el.children].map((c) => Math.abs((c as HTMLElement).offsetLeft + (c as HTMLElement).offsetWidth / 2 - mid));
    setOn(d.indexOf(Math.min(...d)));
  };

  return (
    <section ref={ref} data-surface="dark" className="relative overflow-hidden bg-navy py-[clamp(4rem,11svh,7rem)] max-md:py-12 text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(52%_46%_at_50%_44%,rgba(31,95,166,0.5),transparent_72%)]" />
      <div className="container-x relative">
        <ChapterHead label={sig.label} note={`One idea, ${n} formats`} tone="dark" />

        <div className="mt-[clamp(1.5rem,4svh,2.75rem)] grid gap-x-12 gap-y-4 max-md:mt-6 lg:grid-cols-12 lg:items-end">
          <Heading lines={sig.lines} accentClass="em-serif text-ice" className="text-[clamp(2.4rem,min(4.6vw,8svh),5rem)] lg:col-span-7" />
          <Rise delay={0.15} className="lg:col-span-5">
            <p className="max-w-[32rem] text-[18px] leading-relaxed text-white/75 max-md:text-[16px]">{sig.body}</p>
          </Rise>
        </div>

        <div ref={stage} className="mt-[clamp(2rem,5svh,3.25rem)] max-md:mt-7">
          {/* ---------- the idea ---------- */}
          <motion.div
            initial={false}
            animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: reduce ? 0 : 0.7, ease: out }}
            className="mx-auto flex w-fit max-w-full items-center gap-3.5 rounded-[20px] bg-white p-2 pr-6 text-[#0B1220] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.7)] max-md:pr-4"
          >
            <span className="relative size-14 shrink-0 overflow-hidden rounded-[14px]">
              <Image src="/media/engine-fold.webp" alt="" fill sizes="56px" className="object-cover" />
            </span>
            <span>
              <span className="block text-[14px] font-medium text-[#1F5FA6]">The idea</span>
              <span className="block font-display text-[clamp(1.1rem,1.5vw,1.4rem)] leading-tight font-medium tracking-[-0.03em]">Folded by hand, every morning</span>
            </span>
          </motion.div>

          {/* ---------- lines from the idea to each format ---------- */}
          <div aria-hidden className="relative mx-auto h-[clamp(2rem,4.5svh,2.75rem)]">
            <Line shown={shown} reduce={reduce} delay={0.35} className="left-1/2 h-1/2 w-px origin-top -translate-x-1/2" axis="y" />
            <Line shown={shown} reduce={reduce} delay={0.55} className="top-1/2 h-px" style={{ left: `${50 / n}%`, right: `${50 / n}%` }} axis="x" />
            {formats.map((f, i) => (
              <Line
                key={f}
                shown={shown}
                reduce={reduce}
                delay={0.65 + Math.abs(i - (n - 1) / 2) * 0.14}
                className="top-1/2 h-1/2 w-px origin-top"
                style={{ left: `${((i + 0.5) / n) * 100}%` }}
                axis="y"
                lit={i === on}
              />
            ))}
          </div>

          <ul className="grid grid-cols-5" aria-label="Formats">
            {formats.map((f, i) => {
              const active = i === on;
              return (
                <li key={f} className="flex justify-center">
                  <button
                    type="button"
                    aria-pressed={active}
                    aria-label={f}
                    onClick={() => {
                      setOn(i);
                      show(i);
                    }}
                    className="group flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl px-1 text-[14px] font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ice xl:flex-row xl:gap-2.5 xl:text-[16px]"
                  >
                    <span className={cn("grid size-11 place-items-center rounded-[14px] bg-white transition-shadow duration-500 xl:size-9 xl:rounded-[11px]", active ? "shadow-[0_0_0_3px_#A7E3F2]" : "shadow-[0_0_0_0_transparent] group-hover:shadow-[0_0_0_3px_rgba(255,255,255,0.35)]")}>
                      <SocialMark name={mark(f)} className="block size-6 xl:size-5" />
                    </span>
                    <span className={cn("transition-colors duration-500", active ? "text-ice" : "text-white/80 group-hover:text-white")}>
                      <span className="xl:hidden">{SHORT[f] ?? f}</span>
                      <span className="hidden xl:inline">{f}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* ---------- what it became ---------- */}
          <ul
            ref={row}
            aria-label={`The same idea as ${formats.join(", ")}`}
            onPointerDown={() => setHeld(true)}
            onWheel={(e) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && setHeld(true)}
            onScroll={follow}
            className="no-scrollbar relative -mx-[var(--container-pad)] mt-2 flex gap-4 overflow-x-auto overscroll-x-contain px-[var(--container-pad)] py-3 xl:mx-0 xl:mt-1 xl:grid xl:grid-cols-5 xl:gap-5 xl:overflow-visible xl:px-0"
          >
            {formats.map((f, i) => {
              const Preview = PREVIEWS[f];
              const active = i === on;
              return (
                <motion.li
                  key={f}
                  initial={false}
                  animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 48 }}
                  transition={{ duration: reduce ? 0 : 0.8, ease: out, delay: reduce ? 0 : 0.8 + Math.abs(i - (n - 1) / 2) * 0.12 }}
                  className="w-[min(16rem,72vw)] shrink-0 xl:w-auto"
                >
                  <span className="sr-only">{f}</span>
                  <div
                    aria-hidden
                    className={cn(
                      "keep-light aspect-[9/16] overflow-hidden rounded-[22px] select-none transition-[box-shadow,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                      active ? "-translate-y-1.5 shadow-[0_0_0_3px_#A7E3F2,0_40px_70px_-30px_rgba(0,0,0,0.8)]" : "shadow-[0_0_0_1px_rgba(255,255,255,0.16),0_30px_60px_-34px_rgba(0,0,0,0.7)]",
                    )}
                  >
                    <Preview live={live} />
                  </div>
                </motion.li>
              );
            })}
          </ul>
        </div>

        {/* plan once, then repurpose */}
        <ol className="mt-[clamp(2.5rem,7svh,4.5rem)] grid gap-x-6 gap-y-8 border-t border-white/20 pt-8 max-md:mt-6 max-sm:grid-cols-2 max-sm:gap-x-4 max-sm:gap-y-5 max-sm:pt-5 sm:grid-cols-2 lg:grid-cols-5" aria-label="How the engine runs">
          {sig.items.map((it, i) => (
            <li key={it.title}>
              <Rise delay={0.07 * i}>
                <span className="flex items-center gap-3">
                  <span className="mono-label text-ice">{i + 1}</span>
                  {i < sig.items.length - 1 && <ArrowRight aria-hidden size={16} className="hidden text-white/40 lg:block" />}
                </span>
                <h3 className="mt-3 max-sm:mt-1 max-sm:text-[1.2rem] font-display text-[clamp(1.35rem,1.9vw,1.75rem)] leading-[1.1] font-medium tracking-[-0.03em]">{it.title}</h3>
                <p className="mt-2 max-w-[18rem] text-[16px] leading-relaxed text-white/70 max-sm:mt-1 max-sm:leading-snug">{it.text}</p>
              </Rise>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const mark = (format: string): SocialKey => (format.startsWith("LinkedIn") ? "LinkedIn" : format.startsWith("YouTube") ? "YouTube" : "Instagram");

/** one segment of the branch, drawn outward from the idea; `lit` while its format is the highlighted one */
function Line({
  shown,
  reduce,
  delay,
  axis,
  lit,
  className,
  style,
}: {
  shown: boolean;
  reduce: boolean;
  delay: number;
  axis: "x" | "y";
  lit?: boolean;
  className: string;
  style?: React.CSSProperties;
}) {
  return (
    <span className={cn("absolute", className)} style={style}>
      <motion.span
        className={cn("block size-full transition-colors duration-500", axis === "y" ? "origin-top" : "origin-center", lit ? "bg-ice" : "bg-white/35")}
        initial={false}
        animate={shown ? { scaleX: 1, scaleY: 1 } : { scaleX: axis === "x" ? 0 : 1, scaleY: axis === "y" ? 0 : 1 }}
        transition={{ duration: reduce ? 0 : 0.45, ease: [0.65, 0, 0.35, 1], delay: reduce ? 0 : delay }}
      />
    </span>
  );
}
