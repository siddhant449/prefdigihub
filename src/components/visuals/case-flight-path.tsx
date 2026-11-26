"use client";

import { animate, motion, useInView, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * ABC Cargo route map: a dashed route draws from DXB through LHR, SIN and JFK
 * out to "Global" while a plane rides the path. Each city lights up as the
 * plane reaches it.
 */
const ROUTE =
  "M40 150 C 110 40, 190 46, 240 62 S 400 150, 480 112 S 590 26, 640 52 S 725 128, 760 150";

const CITIES = [
  { code: "DXB", x: 40, y: 150, label: "below" as const },
  { code: "LHR", x: 240, y: 62, label: "above" as const },
  { code: "SIN", x: 480, y: 112, label: "below" as const },
  { code: "JFK", x: 640, y: 52, label: "above" as const },
  { code: "Global", x: 760, y: 150, label: "below" as const },
];

export function CaseFlightPath({ className }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const plane = useRef<SVGGElement>(null);
  const inView = useInView(wrap, { once: true, margin: "0px 0px -15% 0px" });
  // Looping pulses only run while the route is (nearly) on screen.
  const live = useInView(wrap, { margin: "100px" });
  const reduce = useReducedMotion();
  const progress = useMotionValue(0);
  const [reached, setReached] = useState(0);

  // Where each city sits along the route (0..1). The route is a fixed path, so
  // these were measured once offline instead of sampling it ~2,000 times on mount.
  const stops = useRef<number[]>([0, 0.2885, 0.595, 0.8115, 1]);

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
      const n = stops.current.filter((s) => v >= s - 0.005).length;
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
    <div ref={wrap} className={cn("relative w-full", className)}>
      <svg viewBox="0 0 800 200" className="h-auto w-full overflow-visible lg:h-full lg:max-h-full" role="img" aria-label="Route map from Dubai through London, Singapore and New York to worldwide coverage">
        <defs>
          <linearGradient id="route-fade" x1="0" x2="1">
            <stop offset="0" stopColor="#FFE94A" />
            <stop offset="1" stopColor="#ffffff" />
          </linearGradient>
        </defs>
        {/* baseline */}
        <line x1="40" y1="150" x2="760" y2="150" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
        {/* ghost route */}
        <path d={ROUTE} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
        {/* drawn route, dashed via mask so pathLength can animate */}
        <mask id="route-mask">
          <motion.path
            d={ROUTE}
            fill="none"
            stroke="#fff"
            strokeWidth="6"
            style={{ pathLength: progress }}
          />
        </mask>
        <path
          ref={path}
          d={ROUTE}
          fill="none"
          stroke="url(#route-fade)"
          strokeWidth="2"
          strokeDasharray="6 7"
          strokeLinecap="round"
          mask="url(#route-mask)"
        />

        {CITIES.map((c, i) => {
          const on = reached > i;
          return (
            <g key={c.code}>
              {on && !reduce && live && (
                <motion.circle
                  cx={c.x}
                  cy={c.y}
                  r={6}
                  fill="none"
                  stroke="#FFE94A"
                  initial={{ r: 4, opacity: 0.9 }}
                  animate={{ r: 18, opacity: 0 }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                />
              )}
              <circle
                cx={c.x}
                cy={c.y}
                r={i === 0 || i === CITIES.length - 1 ? 6 : 4}
                fill={on && i === 0 ? "#FFE94A" : "#fff"}
                opacity={on ? 1 : 0.25}
                style={{ transition: "opacity .5s" }}
              />
              <text
                x={c.x}
                y={c.label === "above" ? c.y - 16 : c.y + 26}
                textAnchor="middle"
                className="font-display"
                fontSize="14"
                fontWeight={600}
                fill="#fff"
                opacity={on ? 1 : 0.6}
                style={{ transition: "opacity .5s" }}
              >
                {c.code}
              </text>
            </g>
          );
        })}

        {/* plane */}
        <g ref={plane}>
          <g transform="translate(-12 -12)">
            <path
              d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"
              fill="#FFE94A"
              transform="rotate(90 12 12)"
            />
          </g>
        </g>
      </svg>
    </div>
  );
}
