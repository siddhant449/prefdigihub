"use client";

import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { processSteps } from "@/lib/content";
import { dur, ease, inViewMargin } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { processGlyphs } from "@/components/visuals/process-glyphs";
import { Scramble } from "@/components/motion/scramble";
import { useVelocitySkew } from "@/lib/scroll-velocity";

const HEADING = ["From digital challenges", "to measurable growth."];
const INTRO =
  "Five steps, run in order and then on repeat. Every engagement moves through the same loop, so nothing ships on a hunch.";
const WAVE_H = 56;
const pad2 = (n: number) => String(n).padStart(2, "0");

/**
 * 04 Process. Light section. On large screens vertical scroll drives a pinned
 * horizontal track of five white step cards, with a brand path that draws
 * itself above them. Mobile and reduced motion get a vertical list.
 */
export function Process() {
  return (
    <section id="process" className="relative bg-mist">
      <PinnedProcess />
      <StackedProcess />
    </section>
  );
}

function Numeral({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("numeral block text-[clamp(1.75rem,3vw,3rem)] leading-none", className)}>
      <Scramble text="04" trigger="view" duration={700} />
    </span>
  );
}

/* ------------------------------------------------------------------------- */

function PinnedProcess() {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const [dims, setDims] = useState({ distance: 0, width: 0 });
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const measure = () => {
      const el = track.current;
      if (!el) return;
      // offsetWidth ignores the absolutely positioned path, so this is stable
      const width = el.offsetWidth;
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
  // the track leans a little into the direction of travel
  const skewX = useVelocitySkew(2.5);
  const headX = useMotionValue(24);
  const headY = useMotionValue(WAVE_H / 2);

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

  // a calm wave across the track, one crest every ~280px, starting just inside the edge
  const seg = 280;
  const mid = WAVE_H / 2;
  const n = Math.max(2, Math.ceil(dims.width / seg));
  let d = `M24 ${mid} Q ${24 + seg / 2} 4 ${24 + seg} ${mid}`;
  for (let i = 2; i <= n; i++) d += ` T ${24 + i * seg} ${mid}`;

  return (
    <div ref={wrap} className="relative hidden h-[420vh] lg:motion-safe:block">
      {/* Stage is exactly one screen: 76px navbar + header + track (flex-1, min-h-0). */}
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden pt-[76px]">
        <div className="container-x flex shrink-0 items-end justify-between gap-10 pt-[clamp(1rem,4svh,3rem)]">
          <div>
            <LineReveal
              lines={HEADING}
              className="text-[clamp(2rem,min(4vw,6.5svh),4.25rem)] leading-[1] tracking-[-0.04em] text-ink [&>span:last-child>span]:text-brand"
            />
            <p className="mt-[clamp(0.5rem,1.6svh,1.25rem)] max-w-[56ch] text-[clamp(0.95rem,2.2svh,1.0625rem)] leading-relaxed text-slate">
              {INTRO}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-[clamp(0.75rem,3svh,2rem)]">
            <Numeral />
            <div className="flex items-center gap-4" aria-hidden>
              <span className="font-display text-[15px] font-medium text-slate tabular-nums">
                Step {pad2(active + 1)} / {pad2(processSteps.length)}
              </span>
              <div className="flex gap-1.5">
                {processSteps.map((s, i) => (
                  <span
                    key={s.title}
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-500",
                      i === active ? "w-8 bg-brand" : i < active ? "w-4 bg-brand/40" : "w-4 bg-line",
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center">
          <motion.div
            ref={track}
            style={{ x, skewX, paddingTop: WAVE_H + 16 }}
            className="relative flex w-max items-stretch gap-6 pr-[18vw] pb-[clamp(1rem,3svh,2.5rem)] pl-[max(var(--container-pad),calc((100vw-var(--container-max))/2+var(--container-pad)))] will-change-transform"
          >
            {/* the path the progress travels along */}
            <svg
              aria-hidden
              className="pointer-events-none absolute top-0 left-0 overflow-visible"
              width={Math.max(1, dims.width)}
              height={WAVE_H}
              viewBox={`0 0 ${Math.max(1, dims.width)} ${WAVE_H}`}
            >
              <defs>
                <linearGradient id="process-path" gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={Math.max(1, dims.width)} y2={0}>
                  <stop offset="0" stopColor="#3B9CBB" />
                  <stop offset="1" stopColor="#1F5FA6" />
                </linearGradient>
              </defs>
              <path d={d} fill="none" stroke="#C5CFDC" strokeWidth={1.5} strokeDasharray="3 7" strokeLinecap="round" />
              <motion.path
                ref={path}
                d={d}
                fill="none"
                stroke="url(#process-path)"
                strokeWidth={2.5}
                strokeLinecap="round"
                style={{ pathLength: progress }}
              />
              <motion.circle cx={headX} cy={headY} r={14} fill="#1F5FA6" fillOpacity={0.14} />
              <motion.circle cx={headX} cy={headY} r={6} fill="#1F5FA6" stroke="#FFFFFF" strokeWidth={2} />
            </svg>

            {processSteps.map((step, i) => (
              <StepCard key={step.title} index={i} active={i === active} done={i < active} />
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function StepCard({ index, active, done }: { index: number; active: boolean; done: boolean }) {
  const step = processSteps[index];
  const Glyph = processGlyphs[index];
  return (
    <article
      className={cn(
        "relative flex h-[clamp(14rem,42svh,30rem)] w-[min(34vw,480px)] shrink-0 flex-col justify-between overflow-hidden rounded-[24px] border bg-white p-[clamp(1.25rem,3.4svh,2.25rem)] transition-[border-color,box-shadow] duration-700",
        active ? "border-brand/30 shadow-[var(--shadow-soft)]" : "border-line",
      )}
    >
      {/* active marker along the top edge */}
      <span
        aria-hidden
        className={cn(
          "absolute inset-x-0 top-0 h-1 origin-left bg-[linear-gradient(90deg,#3B9CBB,#1F5FA6)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
          active ? "scale-x-100" : "scale-x-0",
        )}
      />
      <div className="flex items-start justify-between gap-4">
        <span
          aria-hidden
          className={cn(
            "font-display text-[clamp(3.5rem,min(7.5vw,13svh),7.5rem)] leading-[0.8] font-medium tracking-[-0.04em] transition-colors duration-700",
            active ? "text-brand" : "text-transparent",
          )}
          style={{
            WebkitTextStroke: active
              ? "1px transparent"
              : done
                ? "1px rgba(31,95,166,0.55)"
                : "1px color-mix(in oklab, #4A5568 45%, transparent)",
          }}
        >
          {pad2(index + 1)}
        </span>
        <Glyph active={active} className="size-[clamp(3.5rem,9svh,5.5rem)] shrink-0" />
      </div>
      <div>
        <h3 className="font-display text-[clamp(1.375rem,2vw,2rem)] leading-tight font-medium tracking-[-0.02em] text-ink">
          <span className="sr-only">Step {index + 1}: </span>
          {step.title}
        </h3>
        <p className="mt-[clamp(0.375rem,1.2svh,0.75rem)] max-w-[36ch] text-[clamp(0.95rem,2.1svh,1.0625rem)] leading-relaxed text-slate">
          {step.text}
        </p>
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------------------
 * Mobile / reduced motion: a vertical list with a line that draws itself.
 * ------------------------------------------------------------------------- */
function StackedProcess() {
  const reduce = useReducedMotion();
  return (
    <div className="container-x py-[clamp(5rem,14svh,10rem)] lg:motion-safe:hidden">
      <Numeral />
      <LineReveal
        lines={HEADING}
        className="mt-6 text-[clamp(2.25rem,min(4.6vw,8svh),5rem)] leading-[1] tracking-[-0.04em] text-ink [&>span:last-child>span]:text-brand"
      />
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
              className="relative rounded-[20px] border border-line bg-white p-6 sm:p-8"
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
                <span aria-hidden className="font-display text-[3.5rem] leading-[0.85] font-medium tracking-[-0.04em] text-brand">
                  {pad2(i + 1)}
                </span>
                <Glyph active className="size-14 shrink-0" />
              </div>
              <h3 className="mt-6 font-display text-[clamp(1.375rem,2vw,2rem)] leading-tight font-medium tracking-[-0.02em] text-ink">
                <span className="sr-only">Step {i + 1}: </span>
                {step.title}
              </h3>
              <p className="mt-2 text-[17px] leading-relaxed text-slate">{step.text}</p>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
