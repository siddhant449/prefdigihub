"use client";

import { motion, type HTMLMotionProps } from "motion/react";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { accent, plain } from "@/components/ui/text/accent";
import { dur, ease, inViewMargin } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/** Section heading from content lines ("*word*" = serif accent). */
export function Heading({
  lines,
  className,
  as = "h2",
  play,
  accentClass,
  delay,
}: {
  lines: string[];
  className?: string;
  as?: "h1" | "h2" | "h3";
  play?: boolean;
  accentClass?: string;
  delay?: number;
}) {
  return (
    <LineReveal
      as={as}
      play={play}
      delay={delay}
      label={plain(lines.join(" "))}
      className={cn("text-[clamp(2.25rem,min(4.6vw,8svh),5rem)] leading-[1.02] tracking-[-0.04em]", className)}
      lines={lines.map((l) => accent(l, accentClass))}
    />
  );
}

/** Fades and lifts in once on view; still for reduced motion. */
export function Rise({ delay = 0, y = 16, ...props }: HTMLMotionProps<"div"> & { delay?: number; y?: number }) {
  const reduce = useSafeReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: inViewMargin }}
      transition={{ duration: dur.md, ease: ease.out, delay }}
      {...props}
    />
  );
}

/** A hairline that draws left to right on view. */
export function DrawLine({ className, delay = 0 }: { className?: string; delay?: number }) {
  const reduce = useSafeReducedMotion();
  return (
    <motion.span
      aria-hidden
      className={cn("block h-px w-full origin-left bg-line", className)}
      initial={reduce ? false : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: inViewMargin }}
      transition={{ duration: 1.1, ease: [0.215, 0.61, 0.355, 1], delay }}
    />
  );
}

export const pad2 = (n: number) => String(n).padStart(2, "0");
