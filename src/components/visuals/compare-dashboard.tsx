"use client";

import { motion, useInView } from "motion/react";
import { useId, useRef } from "react";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * Multi-platform analytics strip under the comparison split. Shows trend
 * shapes only: real numbers come from each client's live data, so values read
 * "Your data" until connected. Charts draw once when the strip comes into view.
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
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useSafeReducedMotion();
  return (
    <div ref={ref} className="overflow-hidden rounded-[24px] border border-line bg-surface shadow-[var(--shadow-card)]">
      {/* ledger header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="relative flex size-2.5">
            {live && !reduce && <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint opacity-75" />}
            <span className="relative inline-flex size-2.5 rounded-full bg-mint" />
          </span>
          <span className="mono-label text-ink">Multi-platform analytics</span>
          <span className="hidden text-[14px] text-slate md:inline">Rankings, mentions and performance in one view</span>
        </div>
        <span className="mono-label text-slate">Connects to your live data</span>
      </div>
      {/* hairline columns: the 1px gaps show the line colour behind the cells */}
      <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3 xl:grid-cols-6">
        {TILES.map((t, i) => (
          <TileCard key={t.label} tile={t} index={i} play={seen || !!reduce} />
        ))}
      </div>
    </div>
  );
}

function TileCard({ tile, index, play }: { tile: Tile; index: number; play: boolean }) {
  const reduce = useSafeReducedMotion();
  const id = useId();
  const delay = 0.15 + index * 0.1;
  const pts = tile.kind === "ring" ? [] : toPoints(tile.data);
  const line = smoothPath(pts);
  const draw = reduce ? { pathLength: 1 } : play ? { pathLength: 1 } : { pathLength: 0 };

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={play ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className="bg-surface px-4 py-3.5 sm:px-5"
    >
      <div className="flex flex-col gap-1">
        <span className="mono-label truncate text-slate">
          ({String(index + 1).padStart(2, "0")}) {tile.label}
        </span>
        <span className="font-display text-[15px] font-medium text-ink">Your data</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-12 w-full overflow-visible" aria-hidden preserveAspectRatio={tile.kind === "ring" ? "xMidYMid meet" : "none"}>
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
              animate={play ? { opacity: 1 } : undefined}
              transition={{ duration: 1, delay: delay + 0.6 }}
            />
            <motion.path
              d={line}
              fill="none"
              stroke={tile.color}
              strokeWidth="2.25"
              strokeLinecap="round"
              initial={reduce ? false : { pathLength: 0 }}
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
              initial={reduce ? false : { pathLength: 0 }}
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
                animate={play ? { y: H - h, height: h } : undefined}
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
              animate={play ? { pathLength: tile.data[0] / 100 } : undefined}
              transition={{ duration: 1.6, delay, ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.circle
              r="18"
              fill="#A7E3F2"
              initial={reduce ? false : { scale: 0 }}
              animate={play ? { scale: [0, 1.1, 1] } : undefined}
              transition={{ duration: 0.6, delay: delay + 1.2 }}
            />
          </g>
        )}
      </svg>
    </motion.div>
  );
}
