"use client";

import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useLenis } from "lenis/react";
import { RotateCw } from "lucide-react";
import { useRef, useState } from "react";
import { processSteps } from "@/lib/content";
import { dur, ease, inViewMargin } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { processGlyphs } from "@/components/visuals/process-glyphs";
import { SectionHead } from "@/components/ui/section-head";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

const HEADING = [
  "From digital challenges",
  <>
    to <span className="em-serif text-brand">measurable growth.</span>
  </>,
];
const INTRO =
  "Five steps, run in order and then on repeat. Every engagement moves through the same loop, so nothing ships on a hunch.";
const N = processSteps.length;
const STEP_DEG = 360 / N;
/** scroll progress at which the last step is reached; the rest closes the loop */
const LOOP_AT = 0.86;
const pad2 = (n: number) => String(n).padStart(2, "0");
/** the ledger's third column: each step in a few words (from the step copy) */
const SHORT = ["Business and market", "Gaps and barriers", "A practical roadmap", "Every relevant channel", "Measure and improve"];

/** "We discover." with the verb as the serif-italic emphasis */
function StepTitle({ title }: { title: string }) {
  return (
    <>
      We <span className="em-serif">{title.toLowerCase()}.</span>
    </>
  );
}

/**
 * 04 Process as a dial. The process is a loop, so it is drawn as one: five
 * steps sit on a ring that turns as you scroll, bringing each step up to a
 * fixed pointer while a brand arc fills the distance travelled. After the
 * fifth step the arc closes the circle and step one comes round again.
 * Mobile and reduced motion get a vertical list with a small static dial.
 */
export function Process() {
  return (
    <section id="process" className="relative bg-mist">
      <PinnedProcess />
      <StackedProcess />
    </section>
  );
}

/* ------------------------------------------------------------------------- */

function PinnedProcess() {
  const wrap = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.4 });
  // continuous step position: 0..N-1 through the steps, then N-1..N closes the loop
  const pos = useTransform(p, [0, LOOP_AT, 1], [0, N - 1, N]);
  const [active, setActive] = useState(0);
  const [looping, setLooping] = useState(false);

  useMotionValueEvent(pos, "change", (v) => {
    const l = v > N - 0.5;
    const a = l ? 0 : Math.min(N - 1, Math.max(0, Math.round(v)));
    setActive((prev) => (prev === a ? prev : a));
    setLooping((prev) => (prev === l ? prev : l));
  });

  const goTo = (i: number) => {
    const el = wrap.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    const y = top + (i / (N - 1)) * LOOP_AT * range;
    if (lenis) lenis.scrollTo(y, { duration: 1.4 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <div ref={wrap} className="relative hidden h-[300vh] lg:motion-safe:block">
      {/* one screen: 76px navbar + the stage */}
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden pt-[76px]">
        <div className="container-x pt-[clamp(0.75rem,2.4svh,1.75rem)]">
          <SectionHead index="04" label="Process" note="Five steps, on repeat" />
        </div>
        <div className="container-x grid min-h-0 flex-1 grid-cols-12 items-center gap-8 py-[clamp(0.5rem,2.4svh,2rem)] xl:gap-12">
          <div className="col-span-5 flex min-h-0 flex-col justify-center">
            <LineReveal
              lines={HEADING}
              className="text-[clamp(2rem,min(3.6vw,6.4svh),4.25rem)] leading-[1] tracking-[-0.04em] text-ink"
            />
            <p className="mt-[clamp(0.5rem,1.8svh,1.25rem)] max-w-[48ch] text-[clamp(0.95rem,2.2svh,1.0625rem)] leading-relaxed text-slate">
              {INTRO}
            </p>

            <ol className="mt-[clamp(1rem,3.2svh,2.25rem)] border-b border-line">
              {processSteps.map((step, i) => {
                const on = i === active && !looping;
                return (
                  <li key={step.title} className="relative border-t border-line">
                    <span
                      aria-hidden
                      className={cn(
                        "absolute -top-px left-0 h-[2px] w-full origin-left bg-brand transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        on ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-current={on ? "step" : undefined}
                      className={cn(
                        "grid w-full grid-cols-[3.25rem_minmax(0,1fr)_auto] items-baseline gap-3 py-[clamp(0.4rem,1.3svh,0.85rem)] text-left transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                        on ? "text-ink" : "text-slate hover:text-ink focus-visible:text-ink",
                      )}
                    >
                      <span className="mono-label tabular-nums">({pad2(i + 1)})</span>
                      <span className="font-display text-[clamp(1.0625rem,2.6svh,1.5rem)] leading-tight font-medium tracking-[-0.02em]">
                        {step.title}
                      </span>
                      <span className="mono-label hidden text-right xl:block">{SHORT[i]}</span>
                    </button>
                    {/* screen readers always get every step's description */}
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
              })}
            </ol>
          </div>

          <div className="col-span-7 flex min-h-0 items-center justify-center">
            <Dial pos={pos} active={active} looping={looping} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * The dial
 * ------------------------------------------------------------------------- */

const R = 150; // ring radius in the 400 viewBox
const RING = 2 * Math.PI * R;

function Dial({ pos, active, looping }: { pos: MotionValue<number>; active: number; looping: boolean }) {
  const rotate = useTransform(pos, (v) => -v * STEP_DEG);
  const upright = useTransform(rotate, (r) => -r);
  const arcLen = useTransform(pos, (v) => (v / N) * RING);
  const dash = useMotionTemplate`${arcLen} ${RING}`;
  // the centre numeral fills while a step is lined up with the pointer
  const empty = useTransform(pos, (v) => Math.min(1, Math.abs(v - Math.round(v)) * 2.4) * 100);
  const fillClip = useMotionTemplate`inset(${empty}% 0% 0% 0%)`;
  const step = processSteps[active];

  return (
    <div className="relative aspect-square w-[min(64svh,580px,40vw)]" aria-hidden>
      {/* fixed instrument ticks */}
      <svg viewBox="0 0 400 400" className="absolute inset-0 size-full">
        {Array.from({ length: 60 }, (_, i) => {
          const a = (i / 60) * Math.PI * 2;
          const long = i % 12 === 0;
          const r1 = long ? 178 : 188;
          return (
            <line
              key={i}
              // rounded: server and browser trig can differ in the last digits (hydration)
              x1={r2(200 + Math.cos(a) * r1)}
              y1={r2(200 + Math.sin(a) * r1)}
              x2={r2(200 + Math.cos(a) * 194)}
              y2={r2(200 + Math.sin(a) * 194)}
              stroke={long ? "#9AA8BC" : "#D5DCE6"}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
      </svg>

      {/* fixed pointer at 12 o'clock */}
      <svg viewBox="0 0 24 24" className="absolute top-[-1.5%] left-1/2 z-20 size-[5.5%] -translate-x-1/2">
        <path d="M4 4h16L12 18z" fill="#1F5FA6" />
      </svg>

      {/* the turning ring */}
      <motion.div className="absolute inset-0" style={{ rotate }}>
        <svg viewBox="0 0 400 400" className="absolute inset-0 size-full overflow-visible">
          <defs>
            <linearGradient id="dial-arc" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#3B9CBB" />
              <stop offset="1" stopColor="#1F5FA6" />
            </linearGradient>
          </defs>
          <circle cx={200} cy={200} r={R} fill="none" stroke="#DCE2EA" strokeWidth={2} strokeDasharray="2 8" strokeLinecap="round" />
          <motion.circle
            cx={200}
            cy={200}
            r={R}
            fill="none"
            stroke="url(#dial-arc)"
            strokeWidth={5}
            strokeLinecap="round"
            transform="rotate(-90 200 200)"
            style={{ strokeDasharray: dash }}
          />
        </svg>

        {processSteps.map((s, i) => {
          const a = ((-90 + i * STEP_DEG) * Math.PI) / 180;
          const on = i === active;
          const done = !looping && i < active;
          const Glyph = processGlyphs[i];
          return (
            <div
              key={s.title}
              className="absolute size-[18%] -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${r2(50 + (R / 4) * Math.cos(a))}%`, top: `${r2(50 + (R / 4) * Math.sin(a))}%` }}
            >
              <motion.div className="relative size-full" style={{ rotate: upright }}>
                {/* soft halo behind the active node (a plain translucent disc, no blur) */}
                <span
                  className={cn(
                    "absolute -inset-[22%] rounded-full bg-brand/10 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    on ? "scale-100" : "scale-0",
                  )}
                />
                <div
                  className={cn(
                    "relative grid size-full place-items-center rounded-full border bg-surface transition-[transform,border-color,box-shadow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    on
                      ? "scale-[1.22] border-2 border-brand shadow-[0_18px_40px_-18px_rgba(31,95,166,0.6)]"
                      : done
                        ? "border-brand/40"
                        : "border-line",
                  )}
                >
                  <Glyph active={on} className="size-[62%]" />
<span className="sr-only">{pad2(i + 1)}</span>
                </div>
                {/* mono label under the node, kept upright with it */}
                <span
                  className={cn(
                    "mono-label absolute top-[calc(100%+0.7rem)] left-1/2 -translate-x-1/2 rounded-full bg-mist/90 px-2 py-0.5 whitespace-nowrap transition-colors duration-500",
                    on ? "text-brand" : done ? "text-ink" : "text-slate",
                  )}
                >
                  {pad2(i + 1)} {s.title}
                </span>
              </motion.div>
            </div>
          );
        })}
      </motion.div>

      {/* centre readout */}
      <div className="absolute inset-[29%] z-10 grid place-items-center rounded-full text-center">
        <div className="flex flex-col items-center">
          <div className="relative font-display text-[clamp(3.25rem,min(10svh,6.5vw),7.5rem)] leading-[0.9] font-medium tracking-[-0.04em] tabular-nums">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={looping ? "loop" : active}
                className="relative block"
                initial={{ y: "60%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                // the old number clears quickly so two numbers never sit on top of each other
                exit={{ y: "-60%", opacity: 0, transition: { duration: 0.18, ease: ease.inOut } }}
                transition={{ duration: 0.55, ease: ease.out }}
              >
                {looping ? (
                  <RotateCw className="mx-auto size-[0.8em] text-brand" strokeWidth={1.5} />
                ) : (
                  <>
                    {/* both layers share one letter-spacing, so the fill sits exactly on the outline */}
                    <span
                      className="numeral block [-webkit-text-stroke-color:rgba(31,95,166,0.55)]"
                      style={{ letterSpacing: "-0.04em" }}
                    >
                      {pad2(active + 1)}
                    </span>
                    <motion.span
                      className="absolute inset-0 block text-brand"
                      style={{ clipPath: fillClip, letterSpacing: "-0.04em" }}
                    >
                      {pad2(active + 1)}
                    </motion.span>
                  </>
                )}
              </motion.span>
            </AnimatePresence>
          </div>
          <div className="mt-[clamp(0.5rem,1.6svh,1rem)] h-[clamp(1.6rem,4svh,2.4rem)] overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p
                key={looping ? "loop" : active}
                className="font-display text-[clamp(1.25rem,3svh,1.875rem)] leading-tight font-medium tracking-[-0.02em] text-ink"
                initial={{ y: "100%", clipPath: "inset(0% 0% 100% 0%)" }}
                animate={{ y: "0%", clipPath: "inset(0% 0% 0% 0%)" }}
                exit={{ y: "-100%", clipPath: "inset(100% 0% 0% 0%)" }}
                transition={{ duration: 0.6, ease: ease.out }}
              >
                {looping ? (
                  <>
                    And <span className="em-serif">repeat.</span>
                  </>
                ) : (
                  <StepTitle title={step.title} />
                )}
              </motion.p>
            </AnimatePresence>
          </div>
          <p className="mono-label mt-1 text-slate">
            {looping ? "Back to Discover" : `Step ${pad2(active + 1)} of ${pad2(N)}`}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Mobile / reduced motion: a small static dial and a vertical list.
 * ------------------------------------------------------------------------- */
function StaticDial({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <circle cx={100} cy={100} r={72} fill="none" stroke="#DCE2EA" strokeWidth={2} strokeDasharray="2 6" />
      <circle
        cx={100}
        cy={100}
        r={72}
        fill="none"
        stroke="#1F5FA6"
        strokeWidth={4}
        strokeLinecap="round"
        strokeDasharray={`${2 * Math.PI * 72 * 0.8} ${2 * Math.PI * 72}`}
        transform="rotate(-90 100 100)"
      />
      {processSteps.map((s, i) => {
        const a = ((-90 + i * STEP_DEG) * Math.PI) / 180;
        const x = r2(100 + 72 * Math.cos(a));
        const y = r2(100 + 72 * Math.sin(a));
        return (
          <g key={s.title}>
            <circle cx={x} cy={y} r={15} fill="#FFFFFF" stroke="#1F5FA6" strokeWidth={1.5} />
            <text x={x} y={y + 4.5} textAnchor="middle" fontSize={13} fontWeight={600} fill="#0B1220">
              {pad2(i + 1)}
            </text>
          </g>
        );
      })}
      <path d="M100 86 a14 14 0 1 1 -12 7" fill="none" stroke="#1F5FA6" strokeWidth={2} strokeLinecap="round" />
      <path d="M84 88 l4 6 l6 -4" fill="none" stroke="#1F5FA6" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StackedProcess() {
  const reduce = useSafeReducedMotion();
  return (
    <div className="container-x py-[clamp(5rem,14svh,10rem)] lg:motion-safe:hidden">
      <SectionHead index="04" label="Process" note="Five steps, on repeat" />
      <div className="mt-8 flex items-start justify-between gap-6">
        <div>
          <LineReveal
            lines={HEADING}
            className="text-[clamp(2.25rem,min(4.6vw,8svh),5rem)] leading-[1] tracking-[-0.04em] text-ink"
          />
        </div>
        <StaticDial className="size-28 shrink-0 sm:size-40" />
      </div>
      <p className="mt-5 max-w-[52ch] text-[17px] leading-relaxed text-slate">{INTRO}</p>

      <ol className="relative mt-12 space-y-4 pl-9 sm:pl-12">
        <motion.span
          aria-hidden
          className="absolute top-3 bottom-3 left-[7px] w-0.5 origin-top rounded-full bg-[linear-gradient(180deg,#3B9CBB,#1F5FA6)] sm:left-[11px]"
          initial={reduce ? false : { scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, margin: "-20%" }}
          transition={{ duration: 2, ease: ease.out }}
        />
        {processSteps.map((step, i) => {
          const Glyph = processGlyphs[i];
          return (
            <motion.li
              key={step.title}
              className="relative rounded-[20px] border border-line bg-surface p-6 sm:p-8"
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: inViewMargin }}
              transition={{ duration: dur.md, ease: ease.out }}
            >
              <span
                aria-hidden
                className="absolute top-9 -left-[33px] size-3 rounded-full border-2 border-mist bg-brand sm:-left-[45px] sm:size-4"
              />
              <div className="flex items-start justify-between gap-4">
                <span aria-hidden className="mono-label text-brand">
                  ({pad2(i + 1)}) {SHORT[i]}
                </span>
                <Glyph active className="size-14 shrink-0" />
              </div>
              <h3 className="mt-6 font-display text-[clamp(1.375rem,2vw,2rem)] leading-tight font-medium tracking-[-0.02em] text-ink">
                <span className="sr-only">Step {i + 1}: {step.title}. </span>
                <span aria-hidden>
                  <StepTitle title={step.title} />
                </span>
              </h3>
              <p className="mt-2 text-[17px] leading-relaxed text-slate">{step.text}</p>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}

/** 2-decimal rounding for SSR-stable SVG/CSS coordinates. */
function r2(n: number) {
  return Math.round(n * 100) / 100;
}
