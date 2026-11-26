"use client";

import { animate, motion, useInView, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * ABC Cargo route map (v2): a dashed teal to ice route draws from DXB through
 * LHR, SIN and JFK out to "Global" while a plane rides the path. Each city
 * lights up as the plane reaches it. City labels are HTML (never below 13px,
 * whatever the drawing scales to). Pulses only loop while on screen.
 */
const VW = 800;
const VH = 200;
const ROUTE =
  "M40 150 C 110 40, 190 46, 240 62 S 400 150, 480 112 S 590 26, 640 52 S 725 128, 760 150";

const CITIES = [
  { code: "DXB", x: 40, y: 150, label: "below" as const },
  { code: "LHR", x: 240, y: 62, label: "above" as const },
  { code: "SIN", x: 480, y: 112, label: "below" as const },
  { code: "JFK", x: 640, y: 52, label: "above" as const },
  { code: "Global", x: 760, y: 150, label: "below" as const },
];

// Where each city sits along the route (0..1), measured once offline.
const STOPS = [0, 0.2885, 0.595, 0.8115, 1];

export function CaseFlightPath({ className }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const plane = useRef<SVGGElement>(null);
  const inView = useInView(wrap, { once: true, margin: "0px 0px -15% 0px" });
  const live = useInView(wrap, { margin: "100px" });
  const reduce = useReducedMotion();
  const progress = useMotionValue(0);
  const [reached, setReached] = useState(0);

  useEffect(() => {
    const p = path.current;
    const g = plane.current;
    if (!p || !g) return;
    const total = p.getTotalLength();
    const place = (v: number) => {
      const l = Math.max(0.001, Math.min(total - 0.001, v * total));
      const a = p.getPointAtLength(l);
      const b = p.getPointAtLength(Math.min(total, l + 1));
      const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      g.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${angle})`);
      const n = STOPS.filter((s) => v >= s - 0.005).length;
      setReached((r) => (r === n ? r : n));
    };
    place(progress.get());
    return progress.on("change", place);
  }, [progress]);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      progress.set(1);
      return;
    }
    const c = animate(progress, 1, { duration: 5.2, ease: [0.45, 0.05, 0.25, 1], delay: 0.3 });
    return () => c.stop();
  }, [inView, reduce, progress]);

  return (
    <div
      ref={wrap}
      role="img"
      aria-label="Route map from Dubai through London, Singapore and New York to worldwide coverage"
      className={cn("relative aspect-[4/1] w-full", className)}
    >
      <svg viewBox={`0 0 ${VW} ${VH}`} className="absolute inset-0 size-full overflow-visible" aria-hidden>
        <defs>
          <linearGradient id="abc-route" x1="0" x2="1">
            <stop offset="0" stopColor="#3B9CBB" />
            <stop offset="1" stopColor="#A7E3F2" />
          </linearGradient>
          <mask id="abc-route-mask">
            <motion.path d={ROUTE} fill="none" stroke="#fff" strokeWidth="8" style={{ pathLength: progress }} />
          </mask>
        </defs>
        <line x1="40" y1="150" x2="760" y2="150" stroke="rgba(167,227,242,0.16)" strokeWidth="1" />
        <path d={ROUTE} fill="none" stroke="rgba(167,227,242,0.16)" strokeWidth="1.5" />
        <path
          ref={path}
          d={ROUTE}
          fill="none"
          stroke="url(#abc-route)"
          strokeWidth="2.5"
          strokeDasharray="6 7"
          strokeLinecap="round"
          mask="url(#abc-route-mask)"
        />

        {CITIES.map((c, i) => {
          const on = reached > i;
          const end = i === 0 || i === CITIES.length - 1;
          return (
            <g key={c.code}>
              {on && !reduce && live && (
                <motion.circle
                  cx={c.x}
                  cy={c.y}
                  fill="none"
                  stroke="#A7E3F2"
                  initial={{ r: 4, opacity: 0.9 }}
                  animate={{ r: 20, opacity: 0 }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                />
              )}
              <circle
                cx={c.x}
                cy={c.y}
                r={end ? 6.5 : 4.5}
                fill={on && end ? "#A7E3F2" : "#fff"}
                opacity={on ? 1 : 0.3}
                style={{ transition: "opacity .5s" }}
              />
            </g>
          );
        })}

        <g ref={plane}>
          <g transform="translate(-13 -13) scale(1.08)">
            <path
              d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"
              fill="#A7E3F2"
              transform="rotate(90 12 12)"
            />
          </g>
        </g>
      </svg>

      {CITIES.map((c, i) => (
        <span
          key={c.code}
          aria-hidden
          className={cn(
            "absolute -translate-x-1/2 font-display text-[13px] leading-none font-medium tracking-[0.02em] whitespace-nowrap text-white transition-opacity duration-500 sm:text-[14px]",
            c.label === "above" ? "-translate-y-[calc(100%+12px)]" : "translate-y-[14px]",
            reached > i ? "opacity-100" : "opacity-60",
          )}
          style={{ left: `${(c.x / VW) * 100}%`, top: `${(c.y / VH) * 100}%` }}
        >
          {c.code}
        </span>
      ))}
    </div>
  );
}
