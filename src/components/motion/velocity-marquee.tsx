"use client";

import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
  wrap,
} from "motion/react";
import { useRef, type ReactNode } from "react";
import { scrollVelocity, useVelocitySkew } from "@/lib/scroll-velocity";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * Locomotive-style band: drifts on its own, speeds up with scroll velocity and
 * reverses when you scroll back up. The content is repeated 4x and wrapped, so
 * it never runs out. Runs only while on screen; still for reduced motion.
 */
export function VelocityMarquee({
  children,
  speed = 2.2,
  direction = 1,
  className,
}: {
  children: ReactNode;
  /** base drift, % of one copy per second */
  speed?: number;
  direction?: 1 | -1;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "120px 0px" });
  const reduce = useSafeReducedMotion();
  const base = useMotionValue(0);
  const smooth = useSpring(scrollVelocity, { stiffness: 300, damping: 50 });
  const boost = useTransform(smooth, [-80, 0, 80], [7, 0, 7], { clamp: false });
  const skew = useVelocitySkew(5);
  const x = useTransform(base, (v) => `${wrap(-25, 0, v)}%`);
  const dir = useRef(direction);

  useAnimationFrame((_, delta) => {
    if (!inView || reduce) return;
    const v = smooth.get();
    if (v < -0.5) dir.current = (-direction) as 1 | -1;
    else if (v > 0.5) dir.current = direction;
    const move = dir.current * (speed / 4) * (delta / 1000) * (1 + boost.get());
    base.set(base.get() - move);
  });

  return (
    <div ref={ref} className={cn("overflow-hidden", className)}>
      <motion.div style={reduce ? undefined : { skewX: skew }}>
        <motion.div className="flex w-max whitespace-nowrap" style={{ x }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} aria-hidden={i > 0 || undefined} className="flex shrink-0 items-center">
              {children}
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}
