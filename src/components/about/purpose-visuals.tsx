"use client";

import {
  animate,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { about } from "@/lib/about";
import { cn } from "@/lib/utils";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

export type PurposeKind = "Mission" | "Vision" | "Goal";

const { sizes, regions, roi } = about.purposeVisual;

/** 0..1 slice of a progress value, clamped */
const seg = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));

/**
 * The figure beside each statement in "What drives us". `progress` (0..1)
 * runs once on its own when the statement takes the stage (or once in view
 * on phones), so the figure is always complete while it is read. All hairlines on navy, ice accents, no
 * filters. Decorative: the statement beside it carries the meaning.
 */
export function PurposeVisual({ kind, progress, className }: { kind: PurposeKind; progress: MotionValue<number>; className?: string }) {
  return (
    <div aria-hidden className={cn("relative aspect-square w-full", className)}>
      {kind === "Mission" && <Sizes progress={progress} />}
      {kind === "Vision" && <Globe progress={progress} />}
      {kind === "Goal" && <Return progress={progress} />}
    </div>
  );
}

/** Phones and tablets: the same figure, drawn once when it comes into view. */
export function PurposeVisualInView({ kind, className }: { kind: PurposeKind; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useSafeReducedMotion();
  const p = useMotionValue(0);
  useEffect(() => {
    if (reduce) p.set(1);
    else if (inView) {
      const c = animate(p, 1, { duration: 2.4, ease: [0.16, 1, 0.3, 1] });
      return () => c.stop();
    }
  }, [inView, reduce, p]);
  return (
    <div ref={ref} className={className}>
      <PurposeVisual kind={kind} progress={p} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mission: every size. Five nested squares from one corner, smallest   */
/* to largest, each outline drawing in turn with its name at its corner. */
/* ------------------------------------------------------------------ */

function Sizes({ progress }: { progress: MotionValue<number> }) {
  const n = sizes.length;
  // sizes grow from a readable smallest square to the full frame
  const side = (i: number) => 112 + (i * (360 - 112)) / (n - 1);
  const core = useTransform(progress, [0, 0.12], [0, 1]);
  return (
    <>
      <svg viewBox="0 0 400 400" className="absolute inset-0 size-full overflow-visible">
        {sizes.map((_, i) => (
          <SizeSquare key={i} i={i} n={n} s={side(i)} progress={progress} />
        ))}
        <motion.circle cx={44} cy={356} r={6} className="fill-ice" style={{ opacity: core }} />
      </svg>
      {sizes.map((name, i) => (
        <SizeLabel key={name} name={name} i={i} n={n} s={side(i)} progress={progress} />
      ))}
    </>
  );
}

function SizeSquare({ i, n, s, progress }: { i: number; n: number; s: number; progress: MotionValue<number> }) {
  const a = (i / n) * 0.75;
  const b = a + 0.75 / n + 0.08;
  const draw = useTransform(progress, (p) => seg(p, a, b));
  const fill = useTransform(progress, (p) => seg(p, a + 0.05, b + 0.05) * (0.09 - i * 0.014));
  return (
    <motion.rect
      x={20}
      y={380 - s}
      width={s}
      height={s}
      rx={10 + i * 5}
      fill="#a7e3f2"
      stroke={i === 0 ? "#a7e3f2" : "rgba(255,255,255,0.45)"}
      strokeWidth={1.1}
      style={{ pathLength: draw, fillOpacity: fill }}
    />
  );
}

function SizeLabel({ name, i, n, s, progress }: { name: string; i: number; n: number; s: number; progress: MotionValue<number> }) {
  const a = (i / n) * 0.75 + 0.06;
  const opacity = useTransform(progress, (p) => seg(p, a, a + 0.1));
  const y = useTransform(progress, (p) => (1 - seg(p, a, a + 0.1)) * 8);
  return (
    <motion.span
      className={cn("mono-label absolute -translate-x-full pr-3 whitespace-nowrap", i === n - 1 ? "text-ice" : "text-white/75")}
      style={{ left: `${((20 + s) / 400) * 100}%`, top: `calc(${((380 - s) / 400) * 100}% + 0.7rem)`, opacity, y }}
    >
      {name}
    </motion.span>
  );
}

/* ------------------------------------------------------------------ */
/* Vision: recognised everywhere. A hairline globe turning slowly, the  */
/* regions we work with lit as they face the front.                    */
/* ------------------------------------------------------------------ */

const R = 158;
const C = 200;
const TILT = (18 * Math.PI) / 180;
const rad = (d: number) => (d * Math.PI) / 180;

function project(lon: number, lat: number, rot: number) {
  const l = rad(lon) + rot;
  const f = rad(lat);
  const x = Math.cos(f) * Math.sin(l);
  const y = Math.sin(f);
  const z = Math.cos(f) * Math.cos(l);
  const y2 = y * Math.cos(TILT) - z * Math.sin(TILT);
  const z2 = y * Math.sin(TILT) + z * Math.cos(TILT);
  return { X: C + R * x, Y: C - R * y2, z: z2 };
}

/** front-facing polyline of a curve sampled along `pts` */
function frontPath(pts: { X: number; Y: number; z: number }[]) {
  let d = "";
  let pen = false;
  for (const p of pts) {
    if (p.z > -0.02) {
      d += `${pen ? "L" : "M"}${p.X.toFixed(1)} ${p.Y.toFixed(1)}`;
      pen = true;
    } else pen = false;
  }
  return d;
}

const MERIDIANS = Array.from({ length: 12 }, (_, i) => i * 30);
const PARALLELS = [-60, -30, 0, 30, 60];

function Globe({ progress }: { progress: MotionValue<number> }) {
  const calm = useCalmMotion();
  const reduce = useSafeReducedMotion();
  const meridians = useRef<(SVGPathElement | null)[]>([]);
  const parallels = useRef<(SVGPathElement | null)[]>([]);
  const dots = useRef<(SVGGElement | null)[]>([]);
  const [lit, setLit] = useState<boolean[]>(() => regions.map(() => false));
  const litRef = useRef(lit);
  const spin = useRef(rad(-40));
  // the globe only turns (and repaints) while it is on screen
  const svg = useRef<SVGSVGElement>(null);
  const onScreen = useInView(svg, { margin: "10% 0px" });

  const draw = useTransform(progress, (p) => seg(p, 0, 0.35));
  const grid = useTransform(progress, (p) => seg(p, 0.1, 0.45));

  const paint = (rot: number) => {
    MERIDIANS.forEach((lon, i) => {
      const pts = [];
      for (let lat = -90; lat <= 90; lat += 6) pts.push(project(lon, lat, rot));
      meridians.current[i]?.setAttribute("d", frontPath(pts));
    });
    PARALLELS.forEach((lat, i) => {
      const pts = [];
      for (let lon = -180; lon <= 180; lon += 6) pts.push(project(lon, lat, rot));
      parallels.current[i]?.setAttribute("d", frontPath(pts));
    });
    const next = regions.map((r, i) => {
      const p = project(r.lon, r.lat, rot);
      const g = dots.current[i];
      if (g) {
        g.setAttribute("transform", `translate(${p.X.toFixed(1)} ${p.Y.toFixed(1)})`);
        g.style.opacity = String(Math.max(0, Math.min(1, p.z * 2.2)));
      }
      return p.z > 0.25;
    });
    if (next.some((v, i) => v !== litRef.current[i])) {
      litRef.current = next;
      setLit(next);
    }
  };

  // turn slowly on its own, and a little further with the scroll
  useAnimationFrame((_, delta) => {
    if (!onScreen) return;
    if (!(calm || reduce)) spin.current += (delta / 1000) * rad(9);
    paint(spin.current + progress.get() * rad(70));
  });
  useMotionValueEvent(progress, "change", (p) => {
    if (calm || reduce) paint(spin.current + p * rad(70));
  });

  return (
    <>
      <svg ref={svg} viewBox="0 0 400 400" className="absolute inset-0 size-full overflow-visible">
        <defs>
          <radialGradient id="globe-shade" cx="38%" cy="32%" r="75%">
            <stop offset="0%" stopColor="rgba(167,227,242,0.16)" />
            <stop offset="100%" stopColor="rgba(167,227,242,0)" />
          </radialGradient>
        </defs>
        <motion.circle cx={C} cy={C} r={R} fill="url(#globe-shade)" style={{ opacity: grid }} />
        <motion.g style={{ opacity: grid }} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={1} vectorEffect="non-scaling-stroke">
          {MERIDIANS.map((_, i) => (
            <path key={`m${i}`} ref={(el) => void (meridians.current[i] = el)} vectorEffect="non-scaling-stroke" />
          ))}
          {PARALLELS.map((_, i) => (
            <path key={`p${i}`} ref={(el) => void (parallels.current[i] = el)} vectorEffect="non-scaling-stroke" />
          ))}
        </motion.g>
        <motion.circle
          cx={C}
          cy={C}
          r={R}
          fill="none"
          stroke="rgba(167,227,242,0.7)"
          strokeWidth={1.2}
          vectorEffect="non-scaling-stroke"
          style={{ pathLength: draw, rotate: -90, transformOrigin: "50% 50%" }}
        />
        <motion.g style={{ opacity: grid }}>
          {regions.map((r, i) => (
            <g key={r.name} ref={(el) => void (dots.current[i] = el)} style={{ opacity: 0 }}>
              <circle r={14} fill="rgba(167,227,242,0.16)" />
              <circle r={4.5} fill="#a7e3f2" />
            </g>
          ))}
        </motion.g>
      </svg>
      <motion.ul style={{ opacity: grid }} className="absolute inset-x-0 -bottom-2 flex flex-wrap justify-center gap-x-5 gap-y-2 translate-y-full pt-4">
        {regions.map((r, i) => (
          <li key={r.name} className={cn("mono-label flex items-center gap-2 transition-colors duration-500", lit[i] ? "text-ice" : "text-white/45")}>
            <span className={cn("size-1.5 rounded-full transition-colors duration-500", lit[i] ? "bg-ice" : "bg-white/30")} />
            {r.name}
          </li>
        ))}
      </motion.ul>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Goal: at least 3x. What goes in beside what comes back, on a ruled   */
/* scale with the 3x minimum marked; the return grows past it.          */
/* ------------------------------------------------------------------ */

const MAX = 4;

function Return({ progress }: { progress: MotionValue<number> }) {
  const inH = useTransform(progress, (p) => `${seg(p, 0.05, 0.3) * (1 / MAX) * 100}%`);
  const outV = useTransform(progress, (p) => seg(p, 0.25, 0.8) * roi.average);
  const outH = useTransform(outV, (v) => `${(v / MAX) * 100}%`);
  const outLabel = useTransform(outV, (v) => `${v.toFixed(1)}x`);
  const line = useTransform(progress, (p) => seg(p, 0.15, 0.45));
  const passed = useTransform(outV, (v) => (v < 0.05 ? 0 : v >= roi.target ? 1 : 0.5));

  return (
    <div className="absolute inset-0 grid grid-rows-[1fr_auto]">
      <div className="relative ml-[3.25rem]">
        {/* the scale */}
        {Array.from({ length: MAX + 1 }, (_, k) => (
          <div key={k} className="absolute inset-x-0 border-t border-white/12" style={{ bottom: `${(k / MAX) * 100}%` }}>
            <span className="mono-label absolute -left-[3.25rem] -translate-y-1/2 text-white/45 tabular-nums">{k}x</span>
          </div>
        ))}
        {/* the 3x minimum */}
        <motion.div
          className="absolute inset-x-0 origin-left border-t border-ice"
          style={{ bottom: `${(roi.target / MAX) * 100}%`, scaleX: line }}
        >
          <motion.span style={{ opacity: line }} className="mono-label absolute left-0 bottom-2 text-ice">
            Our minimum
          </motion.span>
        </motion.div>

        <div className="absolute inset-0 grid grid-cols-2 gap-[18%] px-[12%]">
          <div className="relative">
            <motion.div style={{ height: inH }} className="absolute inset-x-0 bottom-0 rounded-t-[14px] border border-white/30 bg-white/8" />
          </div>
          <div className="relative">
            <motion.div
              style={{ height: outH }}
              className="absolute inset-x-0 bottom-0 rounded-t-[14px] bg-[linear-gradient(to_top,#1f5fa6,#a7e3f2)]"
            >
              <motion.span
                style={{ opacity: passed }}
                className="absolute inset-x-0 -top-[0.15em] -translate-y-full text-center font-display text-[clamp(1.75rem,3vw,2.75rem)] leading-none font-medium tracking-[-0.04em] text-white tabular-nums"
              >
                {outLabel}
              </motion.span>
            </motion.div>
          </div>
        </div>
      </div>
      <div className="ml-[3.25rem] grid grid-cols-2 gap-[18%] px-[12%] pt-4">
        <p className="mono-label text-center text-white/60">Invested</p>
        <p className="mono-label text-center text-ice">Returned</p>
      </div>
    </div>
  );
}
