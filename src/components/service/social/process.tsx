"use client";

import { animate, motion, useInView, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { BarChart3, ClipboardCheck, Compass, MessageCircle, PenTool, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ServicePageProps } from "../pages/types";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { cn } from "@/lib/utils";
import { pad2 } from "../parts";
import { WordRise } from "./kit";
import { Glow } from "@/components/ui/atmosphere";

/** one glyph per step, in step order (Discover, Audit, Strategize, Create, Engage, Optimize) */
const GLYPHS = [Search, ClipboardCheck, Compass, PenTool, MessageCircle, BarChart3];

/** seconds each step holds the spotlight */
const HOLD = 3.6;

/**
 * Social process as a story sequence: all six steps sit side by side, always
 * readable, each under its own segment of a stories-style progress bar. Once
 * the row is in view the bars fill one after another on their own, lighting
 * each step as its turn comes, and the sequence loops. Every word stays
 * visible the whole time, so nothing needs pausing; clicking (or focusing) a
 * step jumps there. Nothing moves with the scroll.
 * Phones and reduced motion: the same steps stacked, every bar full.
 */
export function SocialProcess({ page }: ServicePageProps) {
  const p = page.process;
  const n = p.steps.length;
  const calm = useCalmMotion();
  const reduce = useSafeReducedMotion();
  const row = useRef<HTMLOListElement>(null);
  const inView = useInView(row, { margin: "0px 0px -15% 0px" });
  const [active, setActive] = useState(0);
  const fill = useMotionValue(0);
  const still = calm || reduce;

  // fill the active bar, then hand over to the next step
  useEffect(() => {
    if (still || !inView) return;
    const c = animate(fill, 1, {
      duration: HOLD * (1 - fill.get()),
      ease: "linear",
      onComplete: () => {
        fill.set(0);
        setActive((a) => (a + 1) % n);
      },
    });
    return () => c.stop();
  }, [active, inView, still, fill, n]);

  const jump = (i: number) => {
    fill.set(0);
    setActive(i);
  };

  return (
    <section id="process" className="relative scroll-mt-24 overflow-hidden bg-mist py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-ink">
      <Glow tone="brand" className="top-[20%] -left-[22vw] size-[52vw]" />
      <Glow tone="ice" className="-right-[18vw] -bottom-[16vw] size-[46vw]" drift={60} />
      <div className="relative container-x flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <p className="mono-label text-slate">({p.label})</p>
          <WordRise
            as="h2"
            lines={p.lines}
            stagger={0.04}
            className="mt-4 font-display text-[clamp(2.1rem,min(4.3vw,7.5svh),4.5rem)] leading-[1.05] font-medium tracking-[-0.03em]"
          />
        </div>
        <p className="max-w-[24rem] text-[17px] leading-relaxed max-md:text-[16px] text-slate">{p.body}</p>
      </div>

      <div className="relative container-x mt-[clamp(2.5rem,7svh,4.5rem)] max-md:mt-7">
        <ol
          ref={row}
          className="grid gap-x-[clamp(1rem,1.8vw,1.75rem)] gap-y-10 max-sm:grid-cols-2 max-sm:gap-y-6 sm:grid-cols-2 lg:grid-cols-6"
        >
          {p.steps.map((s, i) => (
            <Step
              key={s.title}
              i={i}
              title={s.title}
              text={s.text}
              state={still ? "done" : i === active ? "active" : i < active ? "done" : "next"}
              fill={fill}
              onPick={() => jump(i)}
              interactive={!still}
            />
          ))}
        </ol>
        {!still && (
          <p className="mono-label mt-8 max-md:mt-6 text-slate" aria-hidden>
            {pad2(active + 1)} / {pad2(n)}
          </p>
        )}
      </div>
    </section>
  );
}

function Step({
  i,
  title,
  text,
  state,
  fill,
  onPick,
  interactive,
}: {
  i: number;
  title: string;
  text: string;
  state: "active" | "done" | "next";
  fill: MotionValue<number>;
  onPick: () => void;
  interactive: boolean;
}) {
  const Glyph = GLYPHS[i % GLYPHS.length];
  const width = useTransform(fill, (v) => `${v * 100}%`);
  const on = state === "active";
  return (
    <li>
      <button
        type="button"
        disabled={!interactive}
        onClick={onPick}
        onFocus={onPick}
        aria-current={on ? "step" : undefined}
        className="group block w-full text-left outline-none disabled:cursor-default"
      >
        {/* the story segment */}
        <span aria-hidden className="block h-[3px] w-full overflow-hidden rounded-full bg-ink/12">
          {state === "active" ? (
            <motion.span className="block h-full rounded-full bg-brand" style={{ width }} />
          ) : (
            <span className={cn("block h-full rounded-full bg-brand transition-[width] duration-500", state === "done" ? "w-full" : "w-0")} />
          )}
        </span>

        <span className="mt-5 max-sm:mt-3 flex items-center justify-between">
          <span
            className={cn(
              "em-serif text-[clamp(2.75rem,3.6vw,3.75rem)] max-sm:text-[2.1rem] leading-none transition-colors duration-500",
              on ? "text-brand" : "text-ink/35",
            )}
          >
            {pad2(i + 1)}
          </span>
          <span
            aria-hidden
            className={cn(
              "grid size-11 max-sm:size-9 place-items-center rounded-full border transition-all duration-500",
              on ? "scale-110 border-brand bg-brand text-white" : "border-line bg-surface text-slate",
            )}
          >
            <Glyph size={18} strokeWidth={1.7} />
          </span>
        </span>
        <span
          className={cn(
            "mt-4 max-sm:mt-2 max-sm:text-[1.2rem] block font-display text-[clamp(1.35rem,1.7vw,1.75rem)] leading-[1.08] font-medium tracking-[-0.03em] transition-colors duration-500",
            on ? "text-brand" : "text-ink",
          )}
        >
          {title}
        </span>
        <span className="mt-2.5 block text-[15px] max-sm:mt-1 max-sm:leading-snug leading-relaxed text-slate group-focus-visible:text-ink">{text}</span>
      </button>
    </li>
  );
}
