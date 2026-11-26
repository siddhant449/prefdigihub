"use client";

import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
} from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { dur, ease, inViewMargin } from "@/lib/motion";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { CompareSerp } from "@/components/visuals/compare-serp";
import { CompareAi } from "@/components/visuals/compare-ai";
import { CompareDashboard } from "@/components/visuals/compare-dashboard";
import { Scramble } from "@/components/motion/scramble";
import { ClipReveal } from "@/components/motion/scroll-fx";

/**
 * 06 Comparison (v2): a draggable before/after split. The traditional results
 * page sits on top, clipped to the left of the handle; the AI answer view sits
 * underneath. Drag anywhere on the stage (touch keeps vertical scrolling), or
 * focus the handle and use the arrow keys. On first view the handle sweeps
 * once as a hint. The multi-platform analytics strip sits underneath.
 */
const clamp = (v: number) => Math.min(100, Math.max(0, v));

export function Comparison() {
  const reduce = useReducedMotion();

  return (
    <section id="comparison" className="relative scroll-mt-24 bg-mist py-[clamp(5rem,14svh,10rem)] text-ink">
      <div className="container-x">
        {/* header */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <motion.span
              aria-hidden
              className="numeral block text-[clamp(1.75rem,3vw,3rem)] leading-none"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: inViewMargin }}
              transition={{ duration: dur.md, ease: ease.out }}
            >
              <Scramble text="06" trigger="view" duration={700} />
            </motion.span>
            <LineReveal
              className="mt-5 text-[clamp(2.25rem,min(4.6vw,8svh),5rem)] leading-[1.02] tracking-[-0.04em]"
              lines={[
                "See the difference:",
                "traditional search vs.",
                <span key="3" className="text-brand">
                  AI search visibility
                </span>,
              ]}
            />
          </div>
          <motion.p
            className="max-w-[26rem] text-[17px] leading-relaxed text-slate lg:col-span-4 lg:justify-self-end"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: inViewMargin }}
            transition={{ duration: dur.md, ease: ease.out, delay: 0.2 }}
          >
            Real examples across Google Search, Google AI Mode, ChatGPT, Gemini and Perplexity, showing where your
            brand appears, how it is discovered, and the data behind that visibility.
          </motion.p>
        </div>

        <Split />

        <div className="mt-3 sm:mt-4">
          <CompareDashboard />
        </div>

        <LineReveal
          as="p"
          className="mt-[clamp(3rem,9svh,6rem)] font-display text-[clamp(1.375rem,2vw,2rem)] leading-tight font-medium tracking-[-0.02em]"
          lines={[
            <>
              Real search experiences. Real visibility. <span className="text-brand">Measurable results.</span>
            </>,
          ]}
        />
      </div>
    </section>
  );
}

function Split() {
  const reduce = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const seen = useInView(stage, { once: true, amount: 0.6 });
  const pos = useMotionValue(50);
  const [value, setValue] = useState(50);
  const touched = useRef(false);
  const sweep = useRef<AnimationPlaybackControls | null>(null);
  const dragging = useRef(false);

  useMotionValueEvent(pos, "change", (v) => setValue(Math.round(v)));

  // the top (traditional) layer is clipped to the left of the handle
  const right = useTransform(pos, (v) => 100 - v);
  const clip = useMotionTemplate`inset(0% ${right}% 0% 0%)`;
  const left = useMotionTemplate`${pos}%`;
  const leftLabel = useTransform(pos, [6, 28], [0.25, 1]);
  const rightLabel = useTransform(pos, [72, 94], [1, 0.25]);

  // one hint sweep the first time the stage is properly in view
  useEffect(() => {
    if (!seen || reduce || touched.current) return;
    sweep.current = animate(pos, [50, 28, 72, 50], {
      duration: 2.8,
      times: [0, 0.32, 0.72, 1],
      ease: ["easeInOut", "easeInOut", "easeInOut"],
      delay: 0.6,
    });
    return () => sweep.current?.stop();
  }, [seen, reduce, pos]);

  const takeOver = () => {
    touched.current = true;
    sweep.current?.stop();
  };

  const fromPointer = (clientX: number) => {
    const r = stage.current!.getBoundingClientRect();
    return clamp(((clientX - r.left) / r.width) * 100);
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    takeOver();
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const to = fromPointer(e.clientX);
    if (reduce) pos.set(to);
    else animate(pos, to, { type: "spring", stiffness: 420, damping: 40 });
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    pos.stop();
    pos.set(fromPointer(e.clientX));
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 5;
    const now = pos.get();
    const map: Record<string, number> = {
      ArrowLeft: now - step,
      ArrowDown: now - step,
      ArrowRight: now + step,
      ArrowUp: now + step,
      PageDown: now - 20,
      PageUp: now + 20,
      Home: 0,
      End: 100,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    takeOver();
    const to = clamp(map[e.key]);
    if (reduce) pos.set(to);
    else animate(pos, to, { type: "spring", stiffness: 420, damping: 40 });
  };

  return (
    <div className="mt-[clamp(2.5rem,7svh,5rem)]">
      {/* side labels: pinned to each side, fading as the handle covers them */}
      <div className="mb-3 flex items-end justify-between gap-4">
        <motion.p style={reduce ? undefined : { opacity: leftLabel }} className="flex items-baseline gap-2.5">
          <span className="font-display text-[14px] font-medium text-slate tabular-nums">01</span>
          <span className="font-display text-[clamp(1.125rem,1.6vw,1.5rem)] leading-tight font-medium tracking-[-0.02em] text-ink">
            Traditional search
          </span>
        </motion.p>
        <span className="hidden text-[13px] text-slate md:inline">Illustrative example. Drag to compare</span>
        <motion.p style={reduce ? undefined : { opacity: rightLabel }} className="flex items-baseline gap-2.5 text-right">
          <span className="font-display text-[clamp(1.125rem,1.6vw,1.5rem)] leading-tight font-medium tracking-[-0.02em] text-brand">
            AI search visibility
          </span>
          <span className="font-display text-[14px] font-medium text-slate tabular-nums">02</span>
        </motion.p>
      </div>

      <ClipReveal radius={28} inset={5} zoom={1.03}>
        <div
          ref={stage}
          data-cursor="Drag"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          className="relative h-[34rem] touch-pan-y overflow-hidden rounded-[28px] border border-line bg-white select-none sm:h-[36rem] lg:h-[clamp(26rem,min(62svh,44vw),40rem)]"
        >
          {/* after: AI answer view */}
          <div className="absolute inset-0">
            <CompareAi />
          </div>
          {/* before: results page, clipped left of the handle */}
          <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
            <CompareSerp />
          </motion.div>

          {/* handle */}
          <motion.div className="pointer-events-none absolute inset-y-0 z-10" style={{ left }}>
            <span aria-hidden className="absolute inset-y-0 -left-px w-[2px] bg-white shadow-[0_0_0_1px_rgba(11,18,32,0.12)]" />
            <div
              role="slider"
              tabIndex={0}
              aria-label="Compare traditional search with AI search visibility"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={value}
              aria-valuetext={`${value}% traditional search, ${100 - value}% AI search`}
              aria-orientation="horizontal"
              onKeyDown={onKey}
              className="pointer-events-auto absolute top-1/2 left-0 grid size-14 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full bg-white text-ink shadow-[0_12px_30px_-10px_rgba(6,22,63,0.55)] ring-1 ring-ink/10 outline-none focus-visible:ring-4 focus-visible:ring-brand/60"
            >
              <span aria-hidden className="flex items-center">
                <ChevronLeft size={18} />
                <ChevronRight size={18} className="-ml-1" />
              </span>
            </div>
          </motion.div>
        </div>
      </ClipReveal>
    </div>
  );
}
