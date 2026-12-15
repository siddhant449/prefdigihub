"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type AnimationPlaybackControls,
} from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { dur, ease, inViewMargin } from "@/lib/motion";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { CompareSerp } from "@/components/visuals/compare-serp";
import { CompareAi } from "@/components/visuals/compare-ai";
import { SectionHead } from "@/components/ui/section-head";
import { ClipReveal } from "@/components/motion/scroll-fx";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * 06 Comparison (v2): a draggable before/after split. The traditional results
 * page sits on top, clipped to the left of the handle; the AI platforms sit
 * underneath in a browser window that fills the space right of the handle and
 * lays itself out again as it widens, like a window being resized. Drag anywhere on the stage (touch keeps vertical scrolling), or
 * focus the handle and use the arrow keys. On first view the handle sweeps
 * once as a hint.
 */
const clamp = (v: number) => Math.min(100, Math.max(0, v));
/** where the handle rests: the results list stays readable and the AI page gets the room it needs */
const REST = 38;

export function Comparison() {
  const reduce = useSafeReducedMotion();

  return (
    <section id="comparison" className="relative scroll-mt-24 bg-mist py-[clamp(5rem,14svh,10rem)] max-md:py-12 text-ink">
      <div className="container-x">
        <SectionHead index="06" label="The difference" note="Illustrative example" />

        {/* header */}
        <div className="mt-[clamp(2rem,5svh,3.5rem)] max-md:mt-7 grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <LineReveal
              className="text-[clamp(2.25rem,min(4.6vw,8svh),5rem)] leading-[1.02] tracking-[-0.04em]"
              lines={[
                "See the difference:",
                "traditional search vs.",
                <span key="3" className="em-serif text-brand">
                  AI search visibility
                </span>,
              ]}
            />
          </div>
          <motion.p
            className="max-w-[26rem] text-[17px] leading-relaxed max-md:text-[16px] text-slate lg:col-span-4 lg:justify-self-end"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: inViewMargin }}
            transition={{ duration: dur.md, ease: ease.out, delay: 0.1 }}
          >
            Real examples across Google Search, Google AI Overviews, ChatGPT, Gemini and Perplexity, showing where your
            brand appears and how it is discovered.
          </motion.p>
        </div>

        <Split />
        <PhoneCompare />

        <LineReveal
          as="p"
          className="mt-[clamp(3rem,9svh,6rem)] max-md:mt-8 font-display text-[clamp(1.375rem,2vw,2rem)] leading-tight font-medium tracking-[-0.02em]"
          lines={[
            <>
              Real search experiences. Real visibility. <span className="em-serif text-brand">Measurable results.</span>
            </>,
          ]}
        />
      </div>
    </section>
  );
}

function Split() {
  const reduce = useSafeReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const seen = useInView(stage, { once: true, amount: 0.6 });
  const pos = useMotionValue(REST);
  const [value, setValue] = useState(REST);
  const touched = useRef(false);
  const sweep = useRef<AnimationPlaybackControls | null>(null);
  const dragging = useRef(false);

  useMotionValueEvent(pos, "change", (v) => setValue(Math.round(v)));

  // the top (traditional) layer is clipped to the left of the handle
  const right = useTransform(pos, (v) => 100 - v);
  const clip = useMotionTemplate`inset(0% ${right}% 0% 0%)`;
  const left = useMotionTemplate`${pos}%`;
  // the AI window starts at the handle, but never gets narrower than a phone
  const width = useMotionTemplate`max(21rem, ${right}%)`;
  const leftLabel = useTransform(pos, [6, 28], [0.25, 1]);
  const rightLabel = useTransform(pos, [72, 94], [1, 0.25]);

  // one hint sweep the first time the stage is properly in view
  useEffect(() => {
    if (!seen || reduce || touched.current) return;
    sweep.current = animate(pos, [REST, 20, 62, REST], {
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
    <div className="mt-[clamp(2.5rem,7svh,5rem)] max-md:mt-7 hidden sm:block">
      {/* side labels: pinned to each side, fading as the handle covers them */}
      <div className="mb-3 flex items-end justify-between gap-4">
        <motion.p style={reduce ? undefined : { opacity: leftLabel }} className="flex items-baseline gap-2.5">
          <span className="mono-label text-slate">(01)</span>
          <span className="font-display text-[clamp(1.125rem,1.6vw,1.5rem)] leading-tight font-medium tracking-[-0.02em] text-ink">
            Traditional search
          </span>
        </motion.p>
        <span className="mono-label hidden text-slate md:inline">Drag to compare</span>
        <motion.p style={reduce ? undefined : { opacity: rightLabel }} className="flex items-baseline gap-2.5 text-right">
          <span className="em-serif text-[clamp(1.25rem,1.8vw,1.75rem)] leading-tight text-brand">AI search visibility</span>
          <span className="mono-label text-slate">(02)</span>
        </motion.p>
      </div>

      <ClipReveal radius={28} inset={5} zoom={1.03}>
        <div
          ref={stage}
            onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          className="relative h-[34rem] touch-pan-y overflow-hidden rounded-[28px] border border-line bg-surface select-none sm:h-[36rem] lg:h-[clamp(28rem,min(68svh,46vw),42rem)]"
        >
          {/* after: AI answer view */}
          <motion.div className="absolute inset-y-0 right-0 [contain:strict]" style={{ width }}>
            <CompareAi />
          </motion.div>
          {/* before: results page, clipped left of the handle */}
          <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
            <CompareSerp />
          </motion.div>

          {/* handle */}
          <motion.div className="pointer-events-none absolute inset-y-0 z-10" style={{ left }}>
            <span aria-hidden className="absolute inset-y-0 -left-px w-[2px] bg-brand shadow-[0_0_24px_4px_rgba(6,22,63,0.22)]" />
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
              className="pointer-events-auto absolute top-1/2 left-0 grid size-14 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full bg-surface text-ink shadow-[0_12px_30px_-10px_rgba(6,22,63,0.55)] ring-1 ring-ink/10 outline-none focus-visible:ring-4 focus-visible:ring-brand/60"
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

/**
 * Phones: two full screens squeezed side by side were unreadable, so a calm
 * two-option toggle shows one example at a time, full width, with a soft fade.
 */
function PhoneCompare() {
  const reduce = useSafeReducedMotion();
  const [view, setView] = useState<"serp" | "ai">("serp");
  const tabs = [
    { key: "serp" as const, label: "Traditional search" },
    { key: "ai" as const, label: "AI search" },
  ];
  return (
    <div className="mt-8 max-md:mt-6 sm:hidden">
      <div role="tablist" aria-label="Compare search experiences" className="grid grid-cols-2 gap-1 rounded-full border border-line bg-surface p-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            id={`cmp-tab-${t.key}`}
            aria-selected={view === t.key}
            aria-controls="cmp-phone-panel"
            onClick={() => setView(t.key)}
            className={
              view === t.key
                ? "min-h-11 rounded-full bg-ink px-3 text-[15px] font-medium text-on-ink transition-colors"
                : "min-h-11 rounded-full px-3 text-[15px] font-medium text-slate transition-colors hover:text-ink focus-visible:text-ink"
            }
          >
            {t.label}
          </button>
        ))}
      </div>
      <div
        id="cmp-phone-panel"
        role="tabpanel"
        aria-labelledby={`cmp-tab-${view}`}
        className="relative mt-3 h-[37rem] overflow-hidden rounded-[24px] border border-line bg-surface"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={view}
            className="absolute inset-0"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6, transition: { duration: 0.15 } }}
            transition={{ duration: 0.35, ease: ease.out }}
          >
            {view === "serp" ? <CompareSerp /> : <CompareAi />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
