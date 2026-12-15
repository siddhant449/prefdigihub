"use client";

import { animate, motion, useInView, useMotionValue, useMotionValueEvent } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ServicePageProps } from "../pages/types";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { cn } from "@/lib/utils";
import { Heading, Rise, pad2 } from "../parts";
import { Glow } from "@/components/ui/atmosphere";

/** seconds for the signal to climb the whole stair once */
const LOOP = 10;

type Pt = { x: number; y: number };

/**
 * 04 AI framework, after Exo Ape's "How we work" staircase: six steps climb
 * from bottom left to top right, the heading in the open space above the low
 * steps. A stepped line runs along the top of every step and draws itself
 * once the section is in view; then a signal climbs it on a loop, lighting
 * each step as it arrives. Nothing is tied to the scroll, so every step stays
 * still and readable. Phones: a plain numbered list. Reduced motion: the line
 * drawn, no signal.
 */
export function AiProcess({ page }: ServicePageProps) {
  const p = page.process;
  const n = p.steps.length;
  const calm = useCalmMotion();
  const reduce = useSafeReducedMotion();
  const grid = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const inView = useInView(grid, { once: true, margin: "0px 0px -20% 0px" });

  // the stair's corner points, measured from the steps themselves
  const [geo, setGeo] = useState<{ w: number; h: number; pts: Pt[]; starts: number[]; len: number } | null>(null);
  useLayoutEffect(() => {
    const g = grid.current;
    if (!g || calm) return;
    const measure = () => {
      const box = g.getBoundingClientRect();
      const rects = items.current.map((el) => el?.getBoundingClientRect());
      if (rects.some((r) => !r)) return;
      const pts: Pt[] = [];
      rects.forEach((r, i) => {
        const left = r!.left - box.left;
        const top = r!.top - box.top;
        if (i > 0) pts.push({ x: left, y: pts[pts.length - 1].y });
        pts.push({ x: left, y: top });
        pts.push({ x: r!.right - box.left, y: top });
      });
      // length along the line to the start of each step
      const starts: number[] = [];
      let len = 0;
      pts.forEach((pt, k) => {
        if (k > 0) len += Math.hypot(pt.x - pts[k - 1].x, pt.y - pts[k - 1].y);
        // step i starts at its own top left corner, point 3i (each later step adds 3 points)
        if (k % 3 === 0) starts.push(len);
      });
      setGeo({ w: box.width, h: box.height, pts, starts: starts.slice(0, n), len });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(g);
    return () => ro.disconnect();
  }, [calm, n]);

  const d = geo ? geo.pts.map((pt, k) => `${k ? "L" : "M"}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(" ") : "";

  // the line draws once, then the signal loops
  const drawn = useMotionValue(reduce ? 1 : 0);
  const along = useMotionValue(0);
  const [active, setActive] = useState(-1);
  const path = useRef<SVGPathElement>(null);
  const dot = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!inView || !geo || calm) return;
    if (reduce) {
      drawn.set(1);
      return;
    }
    const draw = animate(drawn, 1, { duration: 2.2, ease: [0.65, 0, 0.35, 1] });
    let loop: ReturnType<typeof animate> | undefined;
    const t = setTimeout(() => {
      loop = animate(along, [0, 1], { duration: LOOP, ease: "linear", repeat: Infinity });
    }, 2200);
    return () => {
      draw.stop();
      loop?.stop();
      clearTimeout(t);
    };
  }, [inView, geo, calm, reduce, drawn, along]);

  useMotionValueEvent(along, "change", (v) => {
    if (!geo || !path.current || !dot.current) return;
    const at = v * geo.len;
    const pt = path.current.getPointAtLength(at);
    dot.current.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
    let a = 0;
    geo.starts.forEach((s, i) => {
      if (at >= s - 1) a = i;
    });
    if (a !== active) setActive(a);
  });

  return (
    <section id="process" className="relative scroll-mt-24 overflow-clip bg-surface py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-ink [--rise:clamp(3.5rem,9svh,6rem)]">
      {/* fields along the staircase: low left where it starts, high right where it ends */}
      <Glow tone="ice" className="-bottom-[20vw] -left-[18vw] size-[50vw]" />
      <Glow tone="brand" className="-top-[16vw] -right-[18vw] size-[46vw]" drift={70} />
      <div className="relative container-x">
        <div ref={grid} className={cn("relative grid gap-y-10 max-md:gap-y-6", !calm && "lg:grid-cols-6 lg:gap-x-6")}>
          {/* heading: top left, over the lowest steps */}
          <div className={cn(!calm && "lg:col-span-3 lg:col-start-1 lg:row-start-1 lg:self-start")}>
            <Rise>
              <p className="mono-label text-slate">
                <span className="text-brand">04</span>&nbsp;&nbsp;{p.label}
              </p>
            </Rise>
            <Heading lines={p.lines} className="mt-5 text-[clamp(2rem,min(3.4vw,6.5svh),3.6rem)] leading-[1.04] tracking-[-0.035em]" />
            <Rise delay={0.15}>
              <p className="mt-4 max-w-[26rem] text-[16px] leading-relaxed text-slate">{p.body}</p>
            </Rise>
          </div>

          {/* the stair line and its signal (decorative) */}
          {geo && !calm && (
            <svg aria-hidden className="pointer-events-none absolute inset-0 hidden overflow-visible lg:block" width={geo.w} height={geo.h}>
              <path d={d} fill="none" className="stroke-ink/15" strokeWidth={1} />
              <motion.path ref={path} d={d} fill="none" className="stroke-brand" strokeWidth={1.5} strokeLinejoin="round" style={{ pathLength: drawn }} />
              {geo.starts.map((_, i) => {
                const pt = geo.pts[i * 3];
                return (
                  <circle
                    key={i}
                    cx={pt.x}
                    cy={pt.y}
                    r={i === active ? 5 : 3.5}
                    className={cn("transition-all duration-500", i <= active || reduce ? "fill-brand" : "fill-ink/25")}
                  />
                );
              })}
              {!reduce && (
                <g ref={dot} style={{ opacity: active >= 0 ? 1 : 0 }}>
                  <circle r={14} className="fill-brand/15" />
                  <circle r={5.5} className="fill-brand" />
                </g>
              )}
            </svg>
          )}

          <ol className={cn("flex flex-col gap-8 max-md:gap-3.5", !calm && "lg:contents")}>
            {p.steps.map((s, i) => (
              <Step
                key={s.title}
                ref={(el) => void (items.current[i] = el)}
                i={i}
                n={n}
                stair={!calm}
                lit={i === active}
                title={s.title}
                text={s.text}
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Step({
  ref,
  i,
  n,
  stair,
  lit,
  title,
  text,
}: {
  ref: (el: HTMLLIElement | null) => void;
  i: number;
  n: number;
  stair: boolean;
  lit: boolean;
  title: string;
  text: string;
}) {
  return (
    <li
      ref={ref}
      style={stair ? { gridColumnStart: i + 1, gridRowStart: 1, marginTop: `calc(var(--rise) * ${n - 1 - i})` } : undefined}
      className={cn(stair && "lg:self-start")}
    >
      <Rise delay={0.06 * i} className={cn("pt-5", !stair && "border-t border-ink/20", stair && "max-lg:border-t max-lg:border-ink/20 lg:pr-2 lg:pl-4")}>
        <p className="flex items-baseline gap-3">
          <span className="mono-label text-[13px] text-brand tabular-nums">{pad2(i + 1)}</span>
          <span
            className={cn(
              "font-display text-[clamp(1.35rem,1.9vw,2.1rem)] leading-[1.08] font-medium tracking-[-0.03em] transition-colors duration-500",
              lit ? "text-brand" : "text-ink",
            )}
          >
            {title}
          </span>
        </p>
        <p className="mt-2.5 text-[15px] leading-relaxed text-slate">{text}</p>
      </Rise>
    </li>
  );
}
