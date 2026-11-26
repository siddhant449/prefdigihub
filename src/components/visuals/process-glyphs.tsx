"use client";

import { motion, useInView } from "motion/react";
import { useRef, type RefObject } from "react";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * Five small looping glyphs, one per process step. Each one acts out its step:
 * radar sweep, scan over bars, route connecting, channels launching, trend + loop.
 * v2: brand blue with a teal accent when active, quiet slate when not.
 * Only the active glyph loops, and only while on screen.
 */
type GlyphProps = { active?: boolean; className?: string };

const BRAND = "#1F5FA6";
const TEAL = "#3B9CBB";
const QUIET = "#9AA8BC";
const ALERT = "#E5484D";

/** Loops run only for the active glyph, while on screen, with motion allowed. */
function useRun(active?: boolean) {
  const ref = useRef<SVGSVGElement>(null);
  const reduce = useSafeReducedMotion();
  const inView = useInView(ref, { margin: "100px" });
  return { ref, run: !!active && inView && !reduce, c: active ? BRAND : QUIET, t: active ? TEAL : QUIET };
}

function Frame({
  children,
  className,
  frameRef,
  run,
}: {
  children: React.ReactNode;
  className?: string;
  frameRef: RefObject<SVGSVGElement | null>;
  run: boolean;
}) {
  return (
    <svg ref={frameRef} viewBox="0 0 120 120" className={className} aria-hidden fill="none">
      {/* remounting on run/rest guarantees infinite loops actually stop off screen */}
      <g key={run ? "run" : "rest"}>{children}</g>
    </svg>
  );
}

export function RadarGlyph({ active, className }: GlyphProps) {
  const { ref, run, c, t } = useRun(active);
  return (
    <Frame className={className} frameRef={ref} run={run}>
      {[18, 34, 50].map((r) => (
        <circle key={r} cx={60} cy={60} r={r} stroke={c} strokeOpacity={0.3} />
      ))}
      <line x1={10} y1={60} x2={110} y2={60} stroke={c} strokeOpacity={0.15} />
      <line x1={60} y1={10} x2={60} y2={110} stroke={c} strokeOpacity={0.15} />
      <motion.g
        style={{ transformBox: "view-box", transformOrigin: "60px 60px" }}
        animate={!run ? undefined : { rotate: 360 }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
      >
        <path d="M60 60 L60 10 A50 50 0 0 1 103 35 Z" fill={t} fillOpacity={0.2} />
        <line x1={60} y1={60} x2={60} y2={10} stroke={c} strokeWidth={1.5} />
      </motion.g>
      {[
        [82, 38, 0.4],
        [38, 74, 1.5],
        [78, 82, 2.4],
      ].map(([x, y, d], i) => (
        <motion.circle
          key={i}
          cx={x}
          cy={y}
          r={3.5}
          fill={c}
          animate={!run ? undefined : { opacity: [0, 1, 0.2], scale: [0.4, 1.4, 1] }}
          transition={{ duration: 3.2, repeat: Infinity, delay: d, times: [0, 0.1, 1] }}
          style={{ transformBox: "view-box", transformOrigin: `${x}px ${y}px` }}
        />
      ))}
    </Frame>
  );
}

export function ScanGlyph({ active, className }: GlyphProps) {
  const { ref, run, c, t } = useRun(active);
  const bars = [44, 70, 30, 82, 56, 64];
  return (
    <Frame className={className} frameRef={ref} run={run}>
      {bars.map((h, i) => (
        <motion.rect
          key={i}
          x={14 + i * 16}
          width={10}
          rx={2}
          y={100 - h}
          height={h}
          fill={c}
          initial={{ fillOpacity: 0.25 }}
          animate={!run ? undefined : { fillOpacity: [0.25, 0.25, 0.9, 0.25] }}
          transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.22, times: [0, 0.05, 0.15, 0.4] }}
        />
      ))}
      <line x1={8} y1={101} x2={112} y2={101} stroke={c} strokeOpacity={0.4} />
      <motion.g
        animate={!run ? undefined : { x: [0, 96, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut", times: [0, 0.5, 1] }}
      >
        <line x1={12} y1={10} x2={12} y2={106} stroke={c} strokeWidth={1.5} />
        <rect x={4} y={10} width={16} height={96} fill={t} fillOpacity={0.12} />
      </motion.g>
      <motion.circle
        cx={68}
        cy={20}
        r={5}
        stroke={active ? ALERT : QUIET}
        strokeWidth={1.5}
        animate={!run ? undefined : { scale: [1, 1.6, 1], opacity: [1, 0.3, 1] }}
        transition={{ duration: 1.4, repeat: Infinity }}
        style={{ transformBox: "view-box", transformOrigin: "68px 20px" }}
      />
    </Frame>
  );
}

export function RouteGlyph({ active, className }: GlyphProps) {
  const { ref, run, c, t } = useRun(active);
  const pts: [number, number][] = [
    [18, 90],
    [46, 40],
    [74, 76],
    [102, 26],
  ];
  const d = `M${pts.map((p) => p.join(" ")).join(" L")}`;
  return (
    <Frame className={className} frameRef={ref} run={run}>
      <path d={d} stroke={c} strokeOpacity={0.18} strokeWidth={2} strokeDasharray="3 5" />
      <motion.path
        d={d}
        stroke={c}
        strokeWidth={2}
        strokeLinecap="round"
        initial={{ pathLength: run ? 0 : 1 }}
        animate={!run ? undefined : { pathLength: [0, 1, 1, 0] }}
        transition={{ duration: 3.4, repeat: Infinity, times: [0, 0.55, 0.85, 1], ease: "easeInOut" }}
      />
      {pts.map(([x, y], i) => (
        <motion.circle
          key={i}
          cx={x}
          cy={y}
          r={i === pts.length - 1 ? 7 : 5}
          fill={i === pts.length - 1 ? t : "#FFFFFF"}
          stroke={c}
          strokeWidth={1.5}
          animate={!run ? undefined : { scale: [1, 1.35, 1] }}
          transition={{ duration: 3.4, repeat: Infinity, delay: (i / (pts.length - 1)) * 1.8, times: [0, 0.08, 0.2] }}
          style={{ transformBox: "view-box", transformOrigin: `${x}px ${y}px` }}
        />
      ))}
    </Frame>
  );
}

export function LaunchGlyph({ active, className }: GlyphProps) {
  const { ref, run, c, t } = useRun(active);
  const lanes = [30, 60, 90];
  return (
    <Frame className={className} frameRef={ref} run={run}>
      <rect x={8} y={20} width={16} height={80} rx={8} stroke={c} strokeOpacity={0.6} />
      {lanes.map((y, i) => (
        <g key={y}>
          <line x1={28} y1={y} x2={112} y2={y} stroke={c} strokeOpacity={0.15} strokeDasharray="2 4" />
          <motion.g
            animate={!run ? undefined : { x: [0, 80], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.45, ease: [0.5, 0, 0.2, 1], times: [0, 0.15, 0.8, 1] }}
          >
            <rect x={24} y={y - 4} width={14} height={8} rx={4} fill={c} />
            <rect x={14} y={y - 1} width={10} height={2} rx={1} fill={t} fillOpacity={0.6} />
          </motion.g>
          <circle cx={112} cy={y} r={3} fill={c} fillOpacity={0.5} />
        </g>
      ))}
    </Frame>
  );
}

export function TrendGlyph({ active, className }: GlyphProps) {
  const { ref, run, c, t } = useRun(active);
  const d = "M10 92 L32 78 L50 84 L70 56 L88 62 L108 28";
  return (
    <Frame className={className} frameRef={ref} run={run}>
      {[30, 55, 80].map((y) => (
        <line key={y} x1={10} y1={y} x2={110} y2={y} stroke={c} strokeOpacity={0.1} />
      ))}
      <motion.path
        d={d}
        stroke={c}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: run ? 0 : 1 }}
        animate={!run ? undefined : { pathLength: [0, 1, 1] }}
        transition={{ duration: 3, repeat: Infinity, times: [0, 0.6, 1], ease: "easeOut" }}
      />
      <motion.path
        d={`${d} L108 104 L10 104 Z`}
        fill={t}
        initial={{ fillOpacity: 0.14 }}
        animate={!run ? undefined : { fillOpacity: [0, 0.14, 0.14, 0] }}
        transition={{ duration: 3, repeat: Infinity, times: [0, 0.6, 0.9, 1] }}
      />
      <motion.g
        style={{ transformBox: "view-box", transformOrigin: "100px 22px" }}
        animate={!run ? undefined : { rotate: 360 }}
        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
      >
        <path d="M100 12 A10 10 0 1 1 90 22" stroke={c} strokeWidth={1.5} strokeLinecap="round" />
        <path d="M100 8 L104 12 L100 16" stroke={c} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      </motion.g>
    </Frame>
  );
}

export const processGlyphs = [RadarGlyph, ScanGlyph, RouteGlyph, LaunchGlyph, TrendGlyph];
