"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";
import { cn } from "@/lib/utils";

const BRAND = "#1F5FA6";
const TEAL = "#3B9CBB";

/**
 * Tesse (v2): concentric brand and teal rings that breathe and slowly
 * counter-rotate, with beads in orbit: demand building where there was none.
 * The glow is a plain radial gradient (no blur filter: the panel scales on
 * scroll). Loops only run while the rings are near the screen.
 */
export function CaseRings({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const live = useInView(ref, { margin: "100px" });
  const still = reduce || !live;
  const rings = [
    { r: 150, w: 1, dash: "", speed: 80, dir: 1, color: TEAL },
    { r: 118, w: 1.25, dash: "2 6", speed: 60, dir: -1, color: BRAND },
    { r: 86, w: 1.5, dash: "", speed: 40, dir: 1, color: TEAL },
    { r: 54, w: 1.25, dash: "1 4", speed: 30, dir: -1, color: BRAND },
  ];

  return (
    <div ref={ref} className={cn("pointer-events-none relative aspect-square", className)} aria-hidden>
      <div
        className="absolute inset-[6%] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(167,227,242,0.75) 0%, rgba(167,227,242,0.35) 34%, rgba(167,227,242,0) 66%)",
        }}
      />
      <svg viewBox="-170 -170 340 340" className="relative size-full overflow-visible">
        {rings.map((ring, i) => (
          <motion.g
            key={i}
            animate={still ? { rotate: 0, scale: 1 } : { rotate: 360 * ring.dir, scale: [1, 1.035, 1] }}
            transition={{
              rotate: { duration: ring.speed, repeat: Infinity, ease: "linear" },
              scale: { duration: 5 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.6 },
            }}
          >
            <circle
              r={ring.r}
              fill="none"
              stroke={ring.color}
              strokeOpacity={0.35 + i * 0.15}
              strokeWidth={ring.w}
              strokeDasharray={ring.dash || undefined}
            />
            {i % 2 === 0 && <circle cx={ring.r} cy={0} r={4 - i * 0.6} fill={ring.color} />}
          </motion.g>
        ))}
        <circle r={12} fill={BRAND} />
        <motion.circle
          r={12}
          fill="none"
          stroke={BRAND}
          strokeWidth={1.5}
          animate={still ? { r: 12, opacity: 0 } : { r: [12, 50], opacity: [0.8, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeOut" }}
        />
      </svg>
    </div>
  );
}
