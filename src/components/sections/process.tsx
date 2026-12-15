"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useLenis } from "lenis/react";
import { Pause, Play } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { processSteps } from "@/lib/content";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { SectionHead } from "@/components/ui/section-head";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { storyScenes } from "@/components/sections/story-scenes";
import { storyIcons } from "@/components/sections/story-icons";

const HEADING = [
  "How digital ads connect",
  <>
    people with <span className="em-serif text-brand">businesses.</span>
  </>,
];
const INTRO =
  "One hungry customer, six steps from a craving to a full table. This is the performance marketing journey we build and measure for every client.";
const NOTE = "The performance marketing journey";
const N = processSteps.length;
const STEP_DEG = 360 / N;
/** seconds a chapter stays on stage before the story moves on by itself */
const DWELL_S = 7;
/** share of each chapter's scroll distance where the dial rests on it */
const HOLD = 0.6;
const pad2 = (n: number) => String(n).padStart(2, "0");
const clampStep = (v: number) => Math.min(N - 1, Math.max(0, Math.round(v)));

// scroll progress → dial position, resting on each chapter before turning
const SCROLL_IN: number[] = [];
const SCROLL_OUT: number[] = [];
for (let i = 0; i < N; i++) {
  SCROLL_IN.push(i / N, (i + HOLD) / N);
  SCROLL_OUT.push(i, i);
}
SCROLL_IN.push(1);
SCROLL_OUT.push(N - 1);

/**
 * 04 Process: the performance marketing journey as a story on a dial.
 * The section pins while you scroll through it: each chapter turns up to the
 * pointer and its scene plays in the round stage. Rest on a chapter and the
 * story moves on by itself once the scene has played (the open ledger row and
 * a ring round the node count down). Scrolling, keys or touch hand control
 * straight back, and it can be paused. Reduced motion: no pin and no
 * autoplay, each scene shown in its final state, chapters opened by click.
 */
export function Process() {
  const reduce = useSafeReducedMotion();
  return (
    <section id="process" className="relative bg-mist">
      {reduce ? <StillStory /> : <ScrollStory />}
    </section>
  );
}

function Head({ className }: { className?: string }) {
  return (
    <div className={className}>
      <LineReveal
        lines={HEADING}
        className="text-[clamp(2rem,min(3.5vw,6svh),4.25rem)] leading-[1] tracking-[-0.04em] text-ink"
      />
      <p className="mt-[clamp(0.5rem,1.6svh,1.25rem)] max-w-[48ch] text-[clamp(0.95rem,2.1svh,1.0625rem)] leading-relaxed text-slate">
        {INTRO}
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Scroll + autoplay
 * ------------------------------------------------------------------------- */
function ScrollStory() {
  const wrap = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const pos = useTransform(smooth, SCROLL_IN, SCROLL_OUT);
  /** 0..1 countdown to the next chapter while resting on this one */
  const timer = useMotionValue(0);
  const [active, setActive] = useState(0);
  const [engaged, setEngaged] = useState(false);
  const [paused, setPaused] = useState(false);
  const [nudge, setNudge] = useState(0);

  useMotionValueEvent(pos, "change", (v) => {
    const a = clampStep(v);
    setActive((prev) => (prev === a ? prev : a));
  });

  // engaged = the stage is pinned and filling the screen
  const check = useCallback(() => {
    const r = wrap.current?.getBoundingClientRect();
    if (!r) return;
    const e = r.top <= 2 && r.bottom >= window.innerHeight - 2;
    setEngaged((prev) => (prev === e ? prev : e));
  }, []);
  useMotionValueEvent(scrollYProgress, "change", check);
  useEffect(check, [check]);

  const goTo = useCallback(
    (i: number) => {
      const el = wrap.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const range = el.offsetHeight - window.innerHeight;
      const y = top + ((i + HOLD / 2) / N) * range;
      if (lenis) lenis.scrollTo(y, { duration: 1.3 });
      else window.scrollTo({ top: y, behavior: "smooth" });
    },
    [lenis],
  );

  // any hand on the controls restarts the countdown
  useEffect(() => {
    if (!engaged) return;
    let last = 0;
    const bump = () => {
      const now = performance.now();
      if (now - last < 300) return;
      last = now;
      setNudge((n) => n + 1);
    };
    const evs = ["wheel", "touchstart", "keydown"] as const;
    evs.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    return () => evs.forEach((e) => window.removeEventListener(e, bump));
  }, [engaged]);

  // the autoplay countdown
  const seen = useRef({ active: -1, nudge: -1 });
  useEffect(() => {
    if (seen.current.active !== active || seen.current.nudge !== nudge) {
      seen.current = { active, nudge };
      timer.set(0);
    }
    if (!engaged || paused) return;
    const c = animate(timer, 1, {
      duration: DWELL_S * (1 - timer.get()),
      ease: "linear",
      onComplete: () => {
        if (active < N - 1) goTo(active + 1);
      },
    });
    return () => c.stop();
  }, [active, nudge, engaged, paused, timer, goTo]);

  const controls = (
    <div className="flex items-center justify-between gap-4">
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        className="mono-label inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-4 text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-mist focus-visible:border-ink focus-visible:bg-ink focus-visible:text-mist"
      >
        {paused ? <Play className="size-3.5" strokeWidth={2.4} /> : <Pause className="size-3.5" strokeWidth={2.4} />}
        {paused ? "Play" : "Pause"}
      </button>
      <span className="mono-label text-slate tabular-nums" aria-live="polite">
        Step {pad2(active + 1)} of {pad2(N)}
      </span>
    </div>
  );

  return (
    <>
      {/* phones: the heading scrolls in above the pinned stage */}
      <div className="container-x pt-[clamp(5rem,12svh,7rem)] pb-6 max-md:pt-12 max-md:pb-2 lg:hidden">
        <SectionHead index="04" label="Process" note={NOTE} />
        <Head className="mt-6" />
      </div>

      <div ref={wrap} className="relative h-[620vh] max-md:h-[380vh]">
        <div className="sticky top-0 flex h-svh flex-col overflow-hidden pt-[76px] max-lg:[@media(max-height:600px)]:pt-5">
          <div className="container-x flex min-h-0 flex-1 flex-col pt-4 max-lg:[@media(max-height:780px)]:pt-1 pb-[calc(5.75rem+env(safe-area-inset-bottom))] lg:pt-[clamp(0.75rem,2.4svh,1.75rem)] lg:pb-0">
            <div className="hidden lg:block">
              <SectionHead index="04" label="Process" note={NOTE} />
            </div>
            <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-12 lg:items-center lg:gap-x-10 lg:py-[clamp(0.5rem,2.4svh,2rem)] xl:gap-x-14">
              {/* desktop: heading, ledger, controls */}
              <div className="hidden min-h-0 flex-col justify-center lg:col-span-5 lg:flex">
                <Head />
                <Ledger className="mt-[clamp(1rem,3svh,2rem)]" active={active} timer={timer} onOpen={goTo} />
                <div className="mt-[clamp(0.75rem,2svh,1.25rem)]">{controls}</div>
              </div>
              {/* phones: the open chapter above the stage */}
              <div className="relative lg:hidden">
                <Caption active={active} timer={timer} />
                {/* beside the label, not under the dial: on a phone with the browser bars showing, that row is the dial's size */}
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Play the story" : "Pause the story"}
                  className="absolute top-2 right-0 grid size-10 place-items-center rounded-full border border-line text-ink transition-colors duration-300 after:absolute after:-inset-1 focus-visible:border-ink focus-visible:bg-ink focus-visible:text-mist"
                >
                  {paused ? <Play className="size-3.5" strokeWidth={2.4} aria-hidden /> : <Pause className="size-3.5" strokeWidth={2.4} aria-hidden />}
                </button>
                <span className="sr-only" aria-live="polite">
                  Step {active + 1} of {N}
                </span>
              </div>
              {/* phones: the dial, with the pointer above it, takes the height left under the caption */}
              <div className="flex min-h-0 flex-1 items-center justify-center max-lg:[container-type:size] lg:col-span-7 lg:col-start-6 lg:row-start-1">
                <Dial pos={pos} active={active} timer={timer} still={false} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/** Phones: the open chapter's label, title and text above the stage. */
function Caption({ active, timer }: { active: number; timer: MotionValue<number> }) {
  return (
    <div className="relative grid border-t border-line pt-3">
      <motion.span aria-hidden className="absolute -top-px left-0 h-[2px] w-full origin-left bg-brand" style={{ scaleX: timer }} />
      {/* every step laid out unseen in the same cell: the caption keeps the height of the longest, so the dial below never jumps */}
      {processSteps.map((_, i) => (
        <div key={i} aria-hidden className="invisible [grid-area:1/1]">
          <CaptionText i={i} />
        </div>
      ))}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={active}
          className="[grid-area:1/1]"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: ease.out }}
        >
          <CaptionText i={active} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function CaptionText({ i }: { i: number }) {
  const step = processSteps[i];
  return (
    <>
      <p className="mono-label text-brand">
        ({pad2(i + 1)}) {step.short}
      </p>
      <h3 className="mt-1.5 font-display text-[1.5rem] leading-tight font-medium tracking-[-0.02em] text-ink">{step.title}</h3>
      {/* short phones: a slightly tighter text leaves the dial its size */}
      <p className="mt-1.5 text-[15px] leading-relaxed text-slate max-lg:[@media(max-height:780px)]:text-[14px] max-lg:[@media(max-height:780px)]:leading-normal">{step.text}</p>
    </>
  );
}

/* ---------------------------------------------------------------------------
 * Reduced motion: no pin, no autoplay; open any chapter by click.
 * ------------------------------------------------------------------------- */
function StillStory() {
  const [active, setActive] = useState(0);
  const pos = useMotionValue(0);
  const full = useMotionValue(1);
  useEffect(() => pos.set(active), [active, pos]);
  return (
    <div className="container-x py-[clamp(5rem,12svh,8rem)] max-md:py-12">
      <SectionHead index="04" label="Process" note={NOTE} />
      <div className="mt-8 max-md:mt-6 grid grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-10 max-md:gap-y-6 lg:grid-cols-12 xl:gap-x-14">
        <div className="lg:col-span-5">
          <Head />
          <Ledger className="mt-8 max-md:mt-6" active={active} timer={full} onOpen={setActive} />
        </div>
        <div className="flex justify-center lg:col-span-7 lg:col-start-6">
          <Dial pos={pos} active={active} timer={full} still />
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * The ledger: one row per chapter; the open one shows its text and a line
 * that counts down to the next chapter. Finished chapters keep a quiet line.
 * ------------------------------------------------------------------------- */
function Ledger({
  active,
  timer,
  onOpen,
  className,
}: {
  active: number;
  timer: MotionValue<number>;
  onOpen: (i: number) => void;
  className?: string;
}) {
  return (
    <ol className={cn("border-b border-line", className)}>
      {processSteps.map((step, i) => {
        const on = i === active;
        return (
          <li key={step.title} className="relative border-t border-line">
            {i < active && <span aria-hidden className="absolute -top-px left-0 h-px w-full bg-brand/45" />}
            {on && <motion.span aria-hidden className="absolute -top-px left-0 h-[2px] w-full origin-left bg-brand" style={{ scaleX: timer }} />}
            <button
              type="button"
              onClick={() => onOpen(i)}
              aria-current={on ? "step" : undefined}
              className={cn(
                "grid w-full grid-cols-[3.25rem_minmax(0,1fr)_auto] items-baseline gap-3 py-[clamp(0.4rem,1.2svh,0.8rem)] text-left transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                on ? "text-ink" : "text-slate hover:text-ink focus-visible:text-ink",
              )}
            >
              <span className={cn("mono-label tabular-nums", on && "text-brand")}>({pad2(i + 1)})</span>
              <span className="font-display text-[clamp(1.0625rem,2.5svh,1.5rem)] leading-tight font-medium tracking-[-0.02em]">
                {step.title}
              </span>
              <span className="mono-label hidden text-right sm:block">{step.short}</span>
            </button>
            {/* the open row's text: a grid-rows transition (0fr to 1fr), so the row opening and the
                row closing start on the same frame with the same curve. Every open row is as tall as
                the longest step (all texts share one cell, the others unseen), so the two cancel out
                and the column never jiggles. */}
            <div
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="min-h-0 overflow-hidden">
                <p className="pl-[calc(3.25rem+0.75rem)] text-[clamp(14px,2svh,16px)] leading-relaxed text-slate">
                  <span className="grid pb-[clamp(0.5rem,1.4svh,0.9rem)]">
                    {processSteps.map((s) => (
                      <span key={s.title} aria-hidden className="invisible [grid-area:1/1]">
                        {s.text}
                      </span>
                    ))}
                    <span className="[grid-area:1/1]">{step.text}</span>
                  </span>
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------------------------------------------------------------------
 * The dial: ticks, a turning ring of chapter nodes, the progress arc and the
 * round stage where the scenes play.
 * ------------------------------------------------------------------------- */
function Dial({
  pos,
  active,
  timer,
  still,
}: {
  pos: MotionValue<number>;
  active: number;
  timer: MotionValue<number>;
  still: boolean;
}) {
  const ringRotate = useTransform(pos, (v) => -v * STEP_DEG);
  const upright = useTransform(pos, (v) => v * STEP_DEG);
  // the arc runs from chapter one round to the chapter at the pointer
  const arc = useTransform(pos, (v) => Math.max(0.0001, v / N));
  const dash = useMotionTemplate`${arc} 1`;
  const countdown = useMotionTemplate`${timer} 1`;
  const Scene = storyScenes[active];
  const step = processSteps[active];
  const gradient = `story-arc-${useId().replace(/:/g, "")}`;

  return (
    <div
      className="relative aspect-square w-[min(calc(100vw-1rem),34rem,calc(94cqh-0.75rem))] shrink-0 translate-y-[3%] [--r:45%] lg:translate-y-0 lg:w-[min(100%,calc(100svh-13rem),44rem)] lg:[--r:40%]"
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
      <motion.div className="absolute inset-0" style={{ rotate: ringRotate }} aria-hidden>
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible">
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#3B9CBB" />
              <stop offset="1" stopColor="#1F5FA6" />
            </linearGradient>
          </defs>
          <circle cx={50} cy={50} r={40} className="stroke-line [r:45px] lg:[r:40px]" fill="none" strokeWidth={0.5} strokeDasharray="0.5 2" strokeLinecap="round" />
          <motion.circle
            cx={50}
            cy={50}
            r={40}
            className="[r:45px] lg:[r:40px]"
            fill="none"
            stroke={`url(#${gradient})`}
            strokeWidth={1.1}
            strokeLinecap="round"
            pathLength={1}
            transform="rotate(-90 50 50)"
            style={{ strokeDasharray: dash }}
          />
        </svg>

        {processSteps.map((s, i) => {
          const on = i === active;
          const done = i < active;
          const Icon = storyIcons[i];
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
              <motion.div className="relative size-full" style={{ rotate: upright }}>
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
                      ? "scale-[1.18] border-brand/30 text-brand shadow-[0_18px_40px_-18px_rgba(31,95,166,0.6)]"
                      : done
                        ? "border-brand/40 text-brand/80"
                        : "border-line text-slate",
                  )}
                >
                  {/* countdown to the next chapter round the open node */}
                  {on && (
                    <svg viewBox="0 0 40 40" className="absolute -inset-px size-[calc(100%+2px)] -rotate-90">
                      <motion.circle
                        cx={20}
                        cy={20}
                        r={19}
                        fill="none"
                        className="stroke-brand"
                        strokeWidth={2}
                        strokeLinecap="round"
                        pathLength={1}
                        style={{ strokeDasharray: countdown }}
                      />
                    </svg>
                  )}
                  <Icon play={on && !still} className="size-[46%]" />
                </div>
              </motion.div>
            </div>
          );
        })}
      </motion.div>

      {/* the stage: each chapter's scene opens from the pointer like a lens */}
      <div className="absolute inset-[11.5%] overflow-hidden rounded-full border border-line bg-surface shadow-[0_40px_80px_-50px_rgba(6,22,63,0.55)] [container-type:size] lg:inset-[19%]">
        <AnimatePresence initial={false}>
          <motion.div
            key={active}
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
