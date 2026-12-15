"use client";

import { motion, useMotionTemplate, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { useVelocitySkew } from "@/lib/scroll-velocity";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { useCalmMotion, useCalmValue } from "@/components/ui/use-calm-motion";

/** Moves its content at a different speed from the page (depth). */
export function Parallax({
  children,
  speed = 0.2,
  className,
}: {
  children: ReactNode;
  /** + moves slower than the page (drifts down), - moves faster */
  speed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const calm = useCalmMotion(); // no parallax on small or touch screens
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], [-speed * 180, speed * 180]);
  const y = useCalmValue(drift, 0, calm);
  return (
    <motion.div ref={ref} className={className} style={{ y }}>
      {children}
    </motion.div>
  );
}

/** Leans with scroll velocity (big type). */
export function VelocitySkew({ children, max = 3, className }: { children: ReactNode; max?: number; className?: string }) {
  const skewY = useVelocitySkew(max);
  const reduce = useSafeReducedMotion();
  return (
    <motion.div className={cn("origin-left", className)} style={reduce ? undefined : { skewY }}>
      {children}
    </motion.div>
  );
}

/**
 * Opens a panel out of an inset rounded window as it scrolls in, while the
 * content inside settles from a slight zoom (Exo Ape / Mandelo panels).
 * Scroll-linked, so it never "pops"; plain transforms + clip-path only.
 */
export function ClipReveal({
  children,
  className,
  innerClassName,
  radius = 32,
  inset = 9,
  zoom = 1.08,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  radius?: number;
  /** starting inset, % of each side */
  inset?: number;
  zoom?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const calm = useCalmMotion(); // no clip/zoom scrubbing on small or touch screens: simply open
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.35"] });
  const i = useTransform(scrollYProgress, [0, 1], [inset, 0]);
  const opening = useMotionTemplate`inset(${i}% ${i}% 0% ${i}% round ${radius}px)`;
  const settling = useTransform(scrollYProgress, [0, 1], [zoom, 1]);
  const clipPath = useCalmValue(opening, `inset(0% 0% 0% 0% round ${radius}px)`, calm);
  const scale = useCalmValue(settling, 1, calm);
  return (
    <motion.div ref={ref} className={className} style={{ clipPath }}>
      <motion.div className={cn("h-full", innerClassName)} style={{ scale }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

/**
 * Leans toward the pointer in 3D (springy), like a card held in the hand.
 * Fine pointers with motion allowed only; transforms only.
 */
export function Tilt({ children, max = 6, className }: { children: ReactNode; max?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useSafeReducedMotion();
  const rx = useSpring(0, { stiffness: 160, damping: 18, mass: 0.6 });
  const ry = useSpring(0, { stiffness: 160, damping: 18, mass: 0.6 });
  return (
    <motion.div
      ref={ref}
      className={cn("[transform-style:preserve-3d]", className)}
      style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformPerspective: 1100 }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        ry.set(px * max * 2);
        rx.set(-py * max * 2);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}
