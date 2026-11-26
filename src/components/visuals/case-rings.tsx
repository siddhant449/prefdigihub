"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";
import { cn } from "@/lib/utils";

const GOLD = "#E2B866";

/**
 * Tesse: concentric gold rings that breathe and slowly counter-rotate,
 * with a small orbiting bead: demand building where there was none.
 */
export function CaseRings({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  // Loops only run while the rings are (nearly) on screen.
  const live = useInView(ref, { margin: "100px" });
  const still = reduce || !live;
  const rings = [
    { r: 150, w: 1, dash: "", speed: 80, dir: 1 },
    { r: 118, w: 1, dash: "2 6", speed: 60, dir: -1 },
    { r: 86, w: 1.25, dash: "", speed: 40, dir: 1 },
    { r: 54, w: 1, dash: "1 4", speed: 30, dir: -1 },
  ];

  return (
    <div ref={ref} className={cn("pointer-events-none relative aspect-square", className)} aria-hidden>
      {/* soft glow as a plain gradient (no blur filter: the panel around it scales on scroll) */}
      <div
        className="absolute inset-[8%] rounded-full"
        style={{ background: `radial-gradient(circle, ${GOLD}40 0%, ${GOLD}1f 30%, transparent 62%)` }}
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
              stroke={GOLD}
              strokeOpacity={0.25 + i * 0.15}
              strokeWidth={ring.w}
              strokeDasharray={ring.dash || undefined}
            />
            {i % 2 === 0 && <circle cx={ring.r} cy={0} r={3 - i * 0.5} fill={GOLD} />}
          </motion.g>
        ))}
        <circle r={10} fill={GOLD} />
        <motion.circle
          r={10}
          fill="none"
          stroke={GOLD}
          animate={still ? { r: 10, opacity: 0 } : { r: [10, 46], opacity: [0.8, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeOut" }}
        />
      </svg>
    </div>
  );
}
