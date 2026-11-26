"use client";

import { motion, useInView } from "motion/react";
import { useRef, type ElementType } from "react";
import { cn, easeOutExpo } from "@/lib/utils";

/**
 * Splits text into words and lifts each out of a clipping mask when the block
 * scrolls into view. Pass `lines` to force line breaks.
 */
export function SplitReveal({
  text,
  lines,
  as: Tag = "h2",
  className,
  delay = 0,
  stagger = 0.06,
  once = true,
}: {
  text?: string;
  lines?: string[];
  as?: ElementType;
  className?: string;
  delay?: number;
  stagger?: number;
  once?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once, margin: "0px 0px -12% 0px" });
  const rows = lines ?? [text ?? ""];
  let i = 0;

  return (
    <Tag ref={ref} className={cn(className)}>
      {/* screen readers get the sentence once; the animated word spans are hidden from them */}
      <span className="sr-only">{rows.join(" ")}</span>
      {rows.map((row, r) => (
        <span key={r} className="block" aria-hidden>
          {row.split(" ").map((word, w) => {
            const idx = i++;
            return (
              <span key={w} className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-top">
                <motion.span
                  className="inline-block will-change-transform"
                  initial={{ y: "110%", rotate: 4 }}
                  animate={inView ? { y: "0%", rotate: 0 } : undefined}
                  transition={{ duration: 1, ease: easeOutExpo, delay: delay + idx * stagger }}
                >
                  {word}
                </motion.span>
                {w < row.split(" ").length - 1 && " "}
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
