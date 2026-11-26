"use client";

import {
  motion,
  useMotionValue,
  useSpring,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef } from "react";
import { peeps, type PeepId } from "@/lib/characters";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * A die-cut "sticker" person whose head turns to look at the pointer.
 * Body and head are two stacked <img>s with the same viewBox, so the head can
 * rotate around the neck without inlining heavy SVG into the JS bundle.
 */
export function Peep({
  id,
  pointer,
  className,
  flip = false,
  hop = 0,
  delay = 0,
  play = true,
}: {
  id: PeepId;
  pointer: { x: MotionValue<number>; y: MotionValue<number> };
  className?: string;
  flip?: boolean;
  /** change this number to trigger a little hop */
  hop?: number;
  delay?: number;
  /** hold the entrance until the intro loader has gone */
  play?: boolean;
}) {
  const meta = peeps[id];
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useSafeReducedMotion();
  const rot = useMotionValue(0);
  const headRotate = useSpring(rot, { stiffness: 90, damping: 14, mass: 0.6 });
  const y = useMotionValue(0);
  const ySpring = useSpring(y, { stiffness: 500, damping: 14 });

  // Look at the pointer: tilt the head toward it. The element's position is
  // cached and only re-measured on scroll/resize, never on every pointer move.
  useEffect(() => {
    if (reduce) return;
    const el = ref.current;
    if (!el) return;
    let nx = 0;
    let ny = 0;
    const measure = () => {
      const r = el.getBoundingClientRect();
      nx = r.left + (r.width * meta.pivot[0]) / 100;
      ny = r.top + (r.height * meta.pivot[1]) / 100;
    };
    measure();
    const update = () => {
      const dx = pointer.x.get() - nx;
      const dy = pointer.y.get() - ny;
      const angle = (Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI;
      const side = Math.sign(dx) * (flip ? -1 : 1);
      rot.set(Math.max(-14, Math.min(14, side * 9 + angle * 0.18 * side)));
    };
    const onScroll = () => {
      measure();
      update();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    const unsubX = pointer.x.on("change", update);
    const unsubY = pointer.y.on("change", update);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      unsubX();
      unsubY();
    };
  }, [pointer, meta.pivot, rot, flip, reduce]);

  useEffect(() => {
    if (!hop || reduce) return;
    y.set(-22);
    const t = setTimeout(() => y.set(0), 160);
    return () => clearTimeout(t);
  }, [hop, y, reduce]);

  const headStyle = {
    rotate: headRotate,
    originX: `${meta.pivot[0]}%`,
    originY: `${meta.pivot[1]}%`,
  };

  return (
    <motion.div
      className={cn("relative", className)}
      initial={{ opacity: 0, y: 60 }}
      animate={play ? { opacity: 1, y: 0 } : undefined}
      transition={{ delay, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* soft ground shadow: a static gradient, no filters */}
      <div
        aria-hidden
        className="absolute inset-x-[8%] -bottom-2 h-5 rounded-[50%] bg-[radial-gradient(closest-side,rgba(0,0,0,0.55),transparent)]"
      />
      <motion.div className="h-full" style={{ y: ySpring }}>
        <div
          ref={ref}
          className="relative h-full"
          style={{ aspectRatio: `${meta.w} / ${meta.h}`, transform: flip ? "scaleX(-1)" : undefined }}
        >
          {/* 1. paper silhouette of the head, behind the body, turning with the head */}
          <motion.img src={`/characters/${id}-head-edge.svg`} alt="" draggable={false} className={LAYER} style={headStyle} />
          {/* 2. body, sticker edge baked in */}
          <motion.img src={`/characters/${id}-body.svg`} alt="" draggable={false} className={LAYER} />
          {/* 3. head */}
          <motion.img src={`/characters/${id}-head.svg`} alt="" draggable={false} className={LAYER} style={headStyle} />
        </div>
      </motion.div>
    </motion.div>
  );
}

const LAYER = "absolute inset-0 size-full select-none";
