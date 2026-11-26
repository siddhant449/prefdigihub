"use client";

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { processSteps } from "@/lib/content";
import { cn, easeOutExpo } from "@/lib/utils";
import { SplitReveal } from "@/components/ui/split-reveal";
import { processGlyphs } from "@/components/visuals/process-glyphs";

const HEADING = ["From digital challenges", "to measurable growth"];
const INTRO =
  "Five steps, run in order and then on repeat. Every engagement moves through the same loop, so nothing ships on a hunch.";

export function Process() {
  return (
    <section id="process" className="relative isolate bg-ink text-white">
      <PinnedProcess />
      <StackedProcess />
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * Desktop: vertical scroll drives a horizontal track of five step panels.
 * A wave path drawn across the track follows progress, with a Signal dot
 * riding its head. Hidden on small screens and for reduced motion.
 * ------------------------------------------------------------------------- */
function PinnedProcess() {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const [dims, setDims] = useState({ distance: 0, width: 0 });
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const measure = () => {
      if (!track.current) return;
      const width = track.current.scrollWidth;
      setDims({ width, distance: Math.max(0, width - window.innerWidth) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.35 });
  const x = useTransform(progress, (v) => -v * dims.distance);
  const headX = useMotionValue(0);
  const headY = useMotionValue(60);

  useMotionValueEvent(progress, "change", (v) => {
    const p = path.current;
    if (p) {
      const pt = p.getPointAtLength(Math.max(0, Math.min(1, v)) * p.getTotalLength());
      headX.set(pt.x);
      headY.set(pt.y);
    }
    const next = Math.min(processSteps.length - 1, Math.max(0, Math.round(v * (processSteps.length - 1))));
    setActive((a) => (a === next ? a : next));
  });

  // A smooth wave across the full track width, one crest per ~260px.
  const seg = 260;
  const n = Math.max(2, Math.ceil(dims.width / seg));
  let d = `M0 60 Q ${seg / 2} 0 ${seg} 60`;
  for (let i = 2; i <= n; i++) d += ` T ${i * seg} 60`;

  return (
    <div ref={wrap} className="relative hidden h-[460vh] lg:motion-safe:block">
      {/* Stage is exactly one screen: 76px navbar + header + card row (flex-1, min-h-0). */}
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden pt-[76px]">
        <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 -z-10 opacity-40 [mask-image:linear-gradient(180deg,transparent,#000_30%,#000_70%,transparent)]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-48 left-1/3 -z-10 size-[640px] rounded-full bg-cobalt/25 blur-[140px]" />

        <div className="container-x flex shrink-0 items-end justify-between gap-10 pt-[clamp(1rem,3svh,2.5rem)]">
          <div>
            <SplitReveal lines={HEADING} className="text-[clamp(1.75rem,min(3.4vw,5.6svh),3.6rem)] font-bold" />
            <p className="mt-[clamp(0.5rem,1.6svh,1.25rem)] max-w-[52ch] text-[clamp(0.95rem,1.9svh,1.0625rem)] text-haze">{INTRO}</p>
          </div>
          <div className="hidden shrink-0 items-center gap-4 xl:flex" aria-hidden>
            <span className="font-display text-[15px] text-haze">
              Step {active + 1} of {processSteps.length}
            </span>
            <div className="flex gap-1.5">
              {processSteps.map((s, i) => (
                <span
                  key={s.title}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-500",
                    i <= active ? "w-8 bg-signal" : "w-4 bg-white/20",
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center">
          <motion.div
            ref={track}
            style={{ x }}
            className="relative flex w-max items-center gap-8 py-[clamp(1rem,3svh,2.5rem)] pr-[18vw] pl-[max(var(--container-pad),calc((100vw-var(--container-max))/2+var(--container-pad)))] will-change-transform"
          >
            {/* the wave the progress travels along */}
            <svg
              aria-hidden
              className="pointer-events-none absolute top-0 left-0 h-[120px] overflow-visible"
              width={dims.width}
              height={120}
              viewBox={`0 0 ${Math.max(1, dims.width)} 120`}
            >
              <path d={d} fill="none" stroke="white" strokeOpacity={0.12} strokeWidth={1.5} strokeDasharray="4 8" />
              <motion.path
                ref={path}
                d={d}
                fill="none"
                stroke="#FFE94A"
                strokeWidth={2}
                strokeLinecap="round"
                style={{ pathLength: progress }}
              />
              <motion.circle cx={headX} cy={headY} r={16} fill="#FFE94A" fillOpacity={0.18} />
              <motion.circle cx={headX} cy={headY} r={6} fill="#FFE94A" />
            </svg>

            {processSteps.map((step, i) => (
              <StepPanel key={step.title} index={i} active={i === active} done={i < active} />
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function StepPanel({ index, active, done }: { index: number; active: boolean; done: boolean }) {
  const step = processSteps[index];
  const Glyph = processGlyphs[index];
  return (
    <article
      className={cn(
        "relative flex h-[clamp(15rem,50svh,32rem)] w-[min(40vw,520px)] shrink-0 flex-col justify-between overflow-hidden rounded-[32px] border p-[clamp(1.5rem,3.5svh,2.25rem)] transition-[border-color,background-color,transform] duration-700",
        index % 2 === 0 ? "translate-y-[clamp(0.75rem,2svh,1.5rem)]" : "-translate-y-[clamp(0.75rem,2svh,1.5rem)]",
        active ? "border-signal/50 bg-ink-3/80" : "border-white/10 bg-ink-2/70",
      )}
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute -top-40 -right-40 size-96 rounded-full bg-[radial-gradient(closest-side,rgba(43,43,255,0.55),rgba(43,43,255,0.18)_50%,transparent)] transition-opacity duration-700",
          active ? "opacity-100" : "opacity-0",
        )}
      />
      <div className="relative flex items-start justify-between">
        <span
          className={cn(
            "font-display text-[clamp(4rem,min(9vw,14svh),8.5rem)] leading-[0.8] font-extrabold transition-colors duration-700",
            active ? "text-signal" : done ? "text-white/80" : "text-transparent",
          )}
          style={{ WebkitTextStroke: active || done ? "0px transparent" : "1.5px rgba(255,255,255,0.35)" }}
        >
          {index + 1}
        </span>
        <Glyph active={active} className="size-[clamp(4rem,10svh,6rem)] transition-opacity duration-700" />
      </div>
      <div className="relative">
        <h3 className="text-[clamp(1.5rem,2.2vw,2.1rem)] font-bold">{step.title}</h3>
        <p className="mt-[clamp(0.5rem,1.4svh,0.75rem)] max-w-[34ch] text-[clamp(0.95rem,1.9svh,1.0625rem)] text-haze">{step.text}</p>
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------------------
 * Mobile / reduced motion: a vertical list with a line that draws itself.
 * ------------------------------------------------------------------------- */
function StackedProcess() {
  return (
    <div className="container-x py-24 lg:motion-safe:hidden">
      <SplitReveal lines={HEADING} className="text-[clamp(1.9rem,7vw,3rem)] font-bold" />
      <p className="mt-5 max-w-[52ch] text-haze">{INTRO}</p>

      <ol className="relative mt-14 space-y-6 pl-10">
        <motion.span
          aria-hidden
          className="absolute top-2 bottom-2 left-[11px] w-px origin-top bg-gradient-to-b from-signal via-signal/60 to-cobalt"
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, margin: "-20%" }}
          transition={{ duration: 2, ease: easeOutExpo }}
        />
        {processSteps.map((step, i) => {
          const Glyph = processGlyphs[i];
          return (
            <motion.li
              key={step.title}
              className="relative rounded-3xl border border-white/10 bg-ink-2/70 p-6"
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ duration: 0.8, ease: easeOutExpo }}
            >
              <span aria-hidden className="absolute top-8 -left-[35px] size-3 rounded-full bg-signal shadow-[0_0_14px_#FFE94A]" />
              <div className="flex items-start justify-between gap-4">
                <span className="font-display text-6xl leading-none font-extrabold text-signal">{i + 1}</span>
                <Glyph active className="size-16" />
              </div>
              <h3 className="mt-5 text-2xl font-bold">{step.title}</h3>
              <p className="mt-2 text-haze">{step.text}</p>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
