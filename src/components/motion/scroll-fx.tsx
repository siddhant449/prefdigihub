"use client";

import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { useVelocitySkew } from "@/lib/scroll-velocity";
import { cn } from "@/lib/utils";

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
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-speed * 180, speed * 180]);
  return (
    <motion.div ref={ref} className={className} style={reduce ? undefined : { y }}>
      {children}
    </motion.div>
  );
}

/** Leans with scroll velocity (big type). */
export function VelocitySkew({ children, max = 3, className }: { children: ReactNode; max?: number; className?: string }) {
  const skewY = useVelocitySkew(max);
  const reduce = useReducedMotion();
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
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.35"] });
  const i = useTransform(scrollYProgress, [0, 1], [inset, 0]);
  const clip = useMotionTemplate`inset(${i}% ${i}% 0% ${i}% round ${radius}px)`;
  const scale = useTransform(scrollYProgress, [0, 1], [zoom, 1]);
  return (
    <motion.div ref={ref} className={className} style={reduce ? undefined : { clipPath: clip }}>
      <motion.div className={cn("h-full", innerClassName)} style={reduce ? undefined : { scale }}>
        {children}
      </motion.div>
    </motion.div>
  );
}
