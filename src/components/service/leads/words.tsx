"use client";

import { motion } from "motion/react";
import { Fragment } from "react";
import { cn } from "@/lib/utils";

/** "of *qualified leads*." -> [{ w: "of" }, { w: "qualified", accent }, { w: "leads.", accent }] */
export function tokens(text: string) {
  const out: { w: string; accent: boolean; glue?: boolean }[] = [];
  text.split(/\*([^*]+)\*/g).forEach((part, i) => {
    // punctuation right after an accent ("*leads*.") stays on the word, no space
    const glue = i > 0 && i % 2 === 0 && /^[.,;:!?]/.test(part);
    part
      .split(/\s+/)
      .filter(Boolean)
      .forEach((w, k) => out.push({ w, accent: i % 2 === 1, glue: glue && k === 0 }));
  });
  return out;
}

/**
 * Rejouice statement reveal: every word rises one line height out of its own
 * mask (0.7s, cubic-bezier(.52,0,0,1), ~0.03s per word). The mask keeps 0.28em
 * of bottom room so serif descenders are never clipped. Visual only: callers
 * put the plain text in an sr-only element.
 */
export function WordRise({
  text,
  show,
  still,
  delay = 0,
  step = 0.03,
  accentClass = "em-serif text-brand",
}: {
  text: string;
  /** play the rise (false = words wait below their masks) */
  show: boolean;
  /** reduced motion: render settled, no movement */
  still?: boolean;
  delay?: number;
  step?: number;
  accentClass?: string;
}) {
  const list = tokens(text);
  return (
    <>
      {list.map((t, i) => (
        <Fragment key={i}>
          <span className="-mx-[0.2em] -mb-[0.28em] inline-block overflow-hidden px-[0.2em] pb-[0.28em] align-top">
            <motion.span
              className={cn("inline-block", t.accent && accentClass)}
              initial={still ? false : { y: "110%" }}
              animate={show || still ? { y: "0%" } : undefined}
              transition={{ duration: 0.7, ease: [0.52, 0, 0, 1], delay: delay + i * step }}
            >
              {t.w}
            </motion.span>
          </span>
          {i < list.length - 1 && !list[i + 1].glue && " "}
        </Fragment>
      ))}
    </>
  );
}
