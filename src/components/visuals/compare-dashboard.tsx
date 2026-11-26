"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useId, useRef } from "react";

/**
 * Visibility dashboard (v2). Shows trend shapes only: the real numbers come
 * from each client's live data, so values read "Your data" until connected.
 */
type Tile = {
  label: string;
  kind: "area" | "bars" | "line" | "ring";
  data: number[];
  color: string;
};

const TILES: Tile[] = [
  { label: "Organic rankings", kind: "area", data: [8, 10, 9, 14, 13, 18, 22, 21, 27, 31], color: "#1F5FA6" },
  { label: "AI mentions", kind: "bars", data: [3, 4, 4, 6, 7, 9, 11, 12, 15, 17], color: "#3B9CBB" },
  { label: "AI visibility", kind: "ring", data: [72], color: "#1F5FA6" },
  { label: "Search impressions", kind: "line", data: [12, 14, 13, 17, 19, 18, 23, 26, 25, 31], color: "#06163F" },
  { label: "Clicks", kind: "area", data: [5, 6, 8, 7, 9, 12, 11, 14, 16, 19], color: "#1FA97A" },
  { label: "Conversions", kind: "bars", data: [2, 3, 3, 4, 5, 5, 7, 8, 9, 11], color: "#1F5FA6" },
];

const W = 220;
const H = 72;

function toPoints(data: number[]) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  return data.map((v, i) => [
    (i / (data.length - 1)) * W,
    H - 6 - ((v - min) / (max - min || 1)) * (H - 14),
  ]);
}

function smoothPath(pts: number[][]) {
  return pts.reduce((d, [x, y], i, a) => {
    if (i === 0) return `M${x} ${y}`;
    const [px, py] = a[i - 1];
    const cx = (px + x) / 2;
    return `${d} C${cx} ${py}, ${cx} ${y}, ${x} ${y}`;
  }, "");
}

export function CompareDashboard() {
  const ref = useRef<HTMLDivElement>(null);
  const live = useInView(ref, { margin: "100px" });
  const reduce = useReducedMotion();
  return (
    <div ref={ref} className="rounded-[20px] border border-line bg-white p-4 shadow-[var(--shadow-card)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex items-center gap-2.5">
          <span className="relative flex size-2.5">
            {live && !reduce && <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint opacity-75" />}
            <span className="relative inline-flex size-2.5 rounded-full bg-mint" />
          </span>
          <span className="font-display text-[15px] font-semibold text-ink">Search and AI visibility overview</span>
        </div>
        <span className="rounded-full bg-mist px-3 py-1 text-[13px] text-slate">Connects to your live data</span>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3">
        {TILES.map((t, i) => (
          <TileCard key={t.label} tile={t} index={i} />
        ))}
      </div>
    </div>
  );
}

function TileCard({ tile, index }: { tile: Tile; index: number }) {
  const reduce = useReducedMotion();
  const id = useId();
  const delay = 0.15 + index * 0.12;
  const pts = tile.kind === "ring" ? [] : toPoints(tile.data);
  const line = smoothPath(pts);
  const draw = reduce ? { pathLength: 1 } : { pathLength: [0, 1] };

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-line bg-mist/70 p-3.5"
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[14px] font-medium text-ink">{tile.label}</span>
        <span className="shrink-0 text-[13px] text-slate">Your data</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-16 w-full overflow-visible" aria-hidden preserveAspectRatio={tile.kind === "ring" ? "xMidYMid meet" : "none"}>
        {tile.kind === "area" && (
          <>
            <defs>
              <linearGradient id={`${id}-g`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor={tile.color} stopOpacity="0.35" />
                <stop offset="1" stopColor={tile.color} stopOpacity="0" />
              </linearGradient>
            </defs>
            <motion.path
              d={`${line} L${W} ${H} L0 ${H} Z`}
              fill={`url(#${id}-g)`}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: delay + 0.6 }}
            />
            <motion.path
              d={line}
              fill="none"
              stroke={tile.color}
              strokeWidth="2.25"
              strokeLinecap="round"
              animate={draw}
              transition={{ duration: 1.4, delay, ease: [0.16, 1, 0.3, 1] }}
            />
          </>
        )}
        {tile.kind === "line" && (
          <>
            {[0.25, 0.5, 0.75].map((f) => (
              <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="rgba(11,18,32,0.08)" vectorEffect="non-scaling-stroke" />
            ))}
            <motion.path
              d={line}
              fill="none"
              stroke={tile.color}
              strokeWidth="2.25"
              strokeLinecap="round"
              animate={draw}
              transition={{ duration: 1.4, delay, ease: [0.16, 1, 0.3, 1] }}
            />
          </>
        )}
        {tile.kind === "bars" &&
          tile.data.map((v, i) => {
            const max = Math.max(...tile.data);
            const bw = W / tile.data.length - 6;
            const h = (v / max) * (H - 6);
            return (
              <motion.rect
                key={i}
                x={i * (W / tile.data.length) + 3}
                width={bw}
                rx="3"
                fill={tile.color}
                fillOpacity={0.35 + (i / tile.data.length) * 0.65}
                initial={reduce ? false : { y: H, height: 0 }}
                animate={{ y: H - h, height: h }}
                transition={{ duration: 0.8, delay: delay + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
              />
            );
          })}
        {tile.kind === "ring" && (
          <g transform={`translate(${W / 2} ${H / 2})`}>
            <circle r="30" fill="none" stroke="rgba(11,18,32,0.08)" strokeWidth="8" />
            <motion.circle
              r="30"
              fill="none"
              stroke={tile.color}
              strokeWidth="8"
              strokeLinecap="round"
              transform="rotate(-90)"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: tile.data[0] / 100 }}
              transition={{ duration: 1.6, delay, ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.circle
              r="18"
              fill="#A7E3F2"
              initial={reduce ? false : { scale: 0 }}
              animate={{ scale: [0, 1.1, 1] }}
              transition={{ duration: 0.6, delay: delay + 1.2 }}
            />
          </g>
        )}
      </svg>
    </motion.div>
  );
}
