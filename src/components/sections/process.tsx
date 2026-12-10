"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Handshake, Navigation, Pause, Play, Search, Soup, Star, Target, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { processSteps } from "@/lib/content";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { SectionHead } from "@/components/ui/section-head";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { storyScenes } from "@/components/sections/story-scenes";

const HEADING = [
  "How digital ads connect",
  <>
    people with <span className="em-serif text-brand">businesses.</span>
  </>,
];
const INTRO =
  "Follow one hungry customer from a craving to a full table. This is the performance marketing journey we build for businesses every day.";
const N = processSteps.length;
const STEP_DEG = 360 / N;
/** seconds each chapter of the story stays on stage */
const STEP_S = 7;
const ICONS: LucideIcon[] = [Soup, Search, Star, Navigation, Handshake, Target];
const pad2 = (n: number) => String(n).padStart(2, "0");
const mod = (n: number) => ((n % N) + N) % N;

/**
 * 04 Process: the performance marketing journey, told as a story that plays
 * by itself. Six chapters (a craving, the search, the discovery, the visit,
 * the win-win, our role) sit on a dial that turns each chapter up to the
 * pointer while its scene plays in the round stage at the centre. A brand
 * arc runs ahead to the next chapter like a fuse. It plays only while on
 * screen, can be paused, and any step can be opened directly. Reduced motion:
 * no autoplay, each scene shown in its final state.
 */
export function Process() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduce = useSafeReducedMotion();
  // `tick` counts every turn of the dial (it keeps growing, so the ring always
  // turns forward); the chapter on stage is tick mod N
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);
  const active = mod(tick);
  /** continuous position: the chapter on stage plus how far through it we are */
  const pos = useMotionValue(0);
  const playing = inView && !paused && !reduce;

  const shown = useRef(-1);
  useEffect(() => {
    if (shown.current !== tick) {
      shown.current = tick;
      pos.set(active + (reduce ? 1 : 0));
    }
    if (!playing) return;
    const c = animate(pos, active + 1, {
      duration: STEP_S * Math.max(0, active + 1 - pos.get()),
      ease: "linear",
      onComplete: () => setTick((t) => t + 1),
    });
    return () => c.stop();
  }, [tick, active, playing, reduce, pos]);

  // open a chapter: turn the shortest way round
  const goTo = (i: number) => setTick((t) => t + (((i - mod(t) + N + 3) % N) - 3 || 0));

  return (
    <section id="process" ref={ref} className="relative overflow-hidden bg-mist">
      <div className="container-x flex min-h-svh flex-col pt-[calc(76px+clamp(0.75rem,2.4svh,1.75rem))] pb-[clamp(3rem,8svh,5rem)]">
        <SectionHead index="04" label="Process" note="The performance marketing journey" />
        <div className="grid flex-1 grid-cols-[minmax(0,1fr)] content-center items-center gap-x-10 gap-y-[clamp(1.5rem,4svh,2.5rem)] py-[clamp(1rem,3svh,2rem)] lg:grid-cols-12 xl:gap-x-14">
          <div className="lg:col-span-5 lg:self-end">
            <LineReveal
              lines={HEADING}
              className="text-[clamp(2rem,min(3.5vw,6.2svh),4.25rem)] leading-[1] tracking-[-0.04em] text-ink"
            />
            <p className="mt-[clamp(0.5rem,1.8svh,1.25rem)] max-w-[48ch] text-[clamp(0.95rem,2.1svh,1.0625rem)] leading-relaxed text-slate">
              {INTRO}
            </p>
          </div>

          <div className="flex justify-center lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
            <Dial pos={pos} tick={tick} active={active} still={reduce} />
          </div>

          <div className="lg:col-span-5 lg:self-start">
            <ol className="border-b border-line">
              {processSteps.map((step, i) => (
                <Row key={step.title} i={i} active={active} pos={pos} onOpen={() => goTo(i)} />
              ))}
            </ol>
            {!reduce && (
              <div className="mt-[clamp(0.75rem,2svh,1.25rem)] flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-pressed={paused}
                  className="mono-label inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-4 text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-mist focus-visible:border-ink focus-visible:bg-ink focus-visible:text-mist"
                >
                  {paused ? <Play className="size-3.5" strokeWidth={2.4} /> : <Pause className="size-3.5" strokeWidth={2.4} />}
                  {paused ? "Play the story" : "Pause the story"}
                </button>
                <span className="mono-label text-slate tabular-nums" aria-live="polite">
                  Step {pad2(active + 1)} of {pad2(N)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * The ledger: one row per chapter; the open one shows its text and a line
 * that fills while it plays. Finished chapters keep a full line.
 * ------------------------------------------------------------------------- */
function Row({ i, active, pos, onOpen }: { i: number; active: number; pos: MotionValue<number>; onOpen: () => void }) {
  const step = processSteps[i];
  const on = i === active;
  const fill = useTransform(pos, (v) => (i < active ? 1 : i === active ? Math.min(1, Math.max(0, v - i)) : 0));
  return (
    <li className="relative border-t border-line">
      <motion.span aria-hidden className="absolute -top-px left-0 h-[2px] w-full origin-left bg-brand" style={{ scaleX: fill }} />
      <button
        type="button"
        onClick={onOpen}
        aria-current={on ? "step" : undefined}
        className={cn(
          "grid w-full grid-cols-[3.25rem_minmax(0,1fr)_auto] items-baseline gap-3 py-[clamp(0.4rem,1.2svh,0.8rem)] text-left transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
          on ? "text-ink" : "text-slate hover:text-ink focus-visible:text-ink",
        )}
      >
        <span className="mono-label tabular-nums">({pad2(i + 1)})</span>
        <span className="font-display text-[clamp(1.0625rem,2.5svh,1.5rem)] leading-tight font-medium tracking-[-0.02em]">
          {step.title}
        </span>
        <span className="mono-label hidden text-right sm:block">{step.short}</span>
      </button>
      {!on && <span className="sr-only">{step.text}</span>}
      <AnimatePresence initial={false}>
        {on && (
          <motion.p
            className="overflow-hidden pl-[calc(3.25rem+0.75rem)] text-[clamp(14px,2svh,16px)] leading-relaxed text-slate"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: ease.out }}
          >
            <span className="block pb-[clamp(0.5rem,1.4svh,0.9rem)]">{step.text}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </li>
  );
}

/* ---------------------------------------------------------------------------
 * The dial: ticks, a turning ring of chapter nodes, the fuse arc and the
 * round stage where the scenes play.
 * ------------------------------------------------------------------------- */
const TURN = { duration: 1.2, ease: [0.65, 0, 0.35, 1] as const };

function Dial({ pos, tick, active, still }: { pos: MotionValue<number>; tick: number; active: number; still: boolean }) {
  // the arc runs from chapter one to just past the pointer (pathLength = 1)
  const arc = useTransform(pos, (v) => Math.min(1, v / N));
  const dash = useMotionTemplate`${arc} 1`;
  const Scene = storyScenes[active];
  const step = processSteps[active];

  return (
    <div
      className="relative aspect-square w-[min(calc(100vw-1rem),34rem)] shrink-0 [--r:45%] lg:w-[min(100%,74svh,44rem)] lg:[--r:40%]"
      role="img"
      aria-label={`Step ${active + 1} of ${N}, ${step.title}: ${step.text}`}
    >
      {/* fixed instrument ticks */}
      <svg viewBox="0 0 400 400" className="absolute inset-0 hidden size-full lg:block" aria-hidden>
        {Array.from({ length: 72 }, (_, i) => {
          const a = (i / 72) * Math.PI * 2;
          const long = i % 6 === 0;
          const r1 = long ? 186 : 191;
          return (
            <line
              key={i}
              x1={r2(200 + Math.cos(a) * r1)}
              y1={r2(200 + Math.sin(a) * r1)}
              x2={r2(200 + Math.cos(a) * 197)}
              y2={r2(200 + Math.sin(a) * 197)}
              className={long ? "stroke-slate/50" : "stroke-line"}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
      </svg>

      {/* fixed pointer at 12 o'clock */}
      <svg viewBox="0 0 24 24" className="absolute top-[-6%] left-1/2 z-20 size-[5%] -translate-x-1/2 lg:top-[-2%]" aria-hidden>
        <path d="M4 4h16L12 18z" className="fill-brand" />
      </svg>

      {/* the turning ring */}
      <motion.div className="absolute inset-0" initial={false} animate={{ rotate: -tick * STEP_DEG }} transition={still ? { duration: 0 } : TURN} aria-hidden>
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible">
          <defs>
            <linearGradient id="story-arc" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#3B9CBB" />
              <stop offset="1" stopColor="#1F5FA6" />
            </linearGradient>
          </defs>
          <circle cx={50} cy={50} r={40} className="[r:45px] lg:[r:40px] stroke-line" fill="none" strokeWidth={0.5} strokeDasharray="0.5 2" strokeLinecap="round" />
          <motion.circle
            cx={50}
            cy={50}
            r={40}
            className="[r:45px] lg:[r:40px]"
            fill="none"
            stroke="url(#story-arc)"
            strokeWidth={1.1}
            strokeLinecap="round"
            pathLength={1}
            transform="rotate(-90 50 50)"
            style={{ strokeDasharray: dash }}
          />
        </svg>

        {processSteps.map((s, i) => {
          const on = i === active;
          const Icon = ICONS[i];
          const deg = -90 + i * STEP_DEG;
          return (
            <div
              key={s.title}
              className="absolute size-[9%] -translate-x-1/2 -translate-y-1/2 lg:size-[11.5%]"
              style={{
                left: `calc(50% + var(--r) * ${r4(Math.cos((deg * Math.PI) / 180))})`,
                top: `calc(50% + var(--r) * ${r4(Math.sin((deg * Math.PI) / 180))})`,
              }}
            >
              <motion.div className="relative size-full" initial={false} animate={{ rotate: tick * STEP_DEG }} transition={still ? { duration: 0 } : TURN}>
                <span
                  className={cn(
                    "absolute -inset-[24%] rounded-full bg-brand/12 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    on ? "scale-100" : "scale-0",
                  )}
                />
                <div
                  className={cn(
                    "relative grid size-full place-items-center rounded-full border bg-surface transition-[transform,border-color,color,box-shadow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    on
                      ? "scale-[1.18] border-2 border-brand text-brand shadow-[0_18px_40px_-18px_rgba(31,95,166,0.6)]"
                      : "border-line text-slate",
                  )}
                >
                  <Icon className="size-[42%]" strokeWidth={1.8} />
                </div>
              </motion.div>
            </div>
          );
        })}
      </motion.div>

      {/* the stage: each chapter's scene opens from the pointer like a lens */}
      <div className="keep-light absolute inset-[11.5%] overflow-hidden rounded-full border border-line bg-mist shadow-[0_40px_80px_-50px_rgba(6,22,63,0.55)] [container-type:size] lg:inset-[19%]">
        <AnimatePresence initial={false}>
          <motion.div
            key={tick}
            className="absolute inset-0"
            initial={still ? { opacity: 0 } : { clipPath: "circle(0% at 50% 0%)" }}
            animate={still ? { opacity: 1 } : { clipPath: "circle(150% at 50% 0%)" }}
            exit={{ opacity: 0, transition: { delay: still ? 0 : 0.85, duration: 0.2 } }}
            transition={{ duration: still ? 0.3 : 1, ease: ease.inOut }}
          >
            <Scene still={still} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** Rounding for SSR-stable SVG/CSS coordinates (server and browser trig can differ). */
function r2(n: number) {
  return Math.round(n * 100) / 100;
}
function r4(n: number) {
  return Math.round(n * 10000) / 10000;
}
