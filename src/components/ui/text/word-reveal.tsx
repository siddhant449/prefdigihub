"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, type ElementType } from "react";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * Scroll-scrubbed statement: words go from faint to full ink as the paragraph
 * travels up the screen (a staple of the reference agency sites).
 */
export function WordReveal({
  text,
  as: Tag = "p",
  className,
  dim = 0.18,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  dim?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");

  return (
    <Tag ref={ref} className={cn("relative", className)}>
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} dim={reduce ? 1 : dim}>
          {w}
        </Word>
      ))}
    </Tag>
  );
}

function Word({
  children,
  progress,
  range,
  dim,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  dim: number;
}) {
  const opacity = useTransform(progress, range, [dim, 1]);
  return (
    <span aria-hidden className="inline-block whitespace-pre">
      <motion.span style={{ opacity }}>{children}</motion.span>{" "}
    </span>
  );
}
