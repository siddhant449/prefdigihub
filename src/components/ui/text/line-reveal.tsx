"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { isValidElement, useRef, type ElementType, type ReactNode } from "react";
import { dur, ease, inViewMargin, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Masked line reveal (Exo Ape / Locomotive style): each line rises out of a
 * clipping mask. Pass `lines` explicitly so breaks are art-directed and never
 * depend on measuring. Screen readers read the whole string once.
 */
export function LineReveal({
  lines,
  as: Tag = "h2",
  className,
  lineClassName,
  delay = 0,
  play,
  once = true,
  label: labelProp,
}: {
  lines: ReactNode[];
  as?: ElementType;
  className?: string;
  lineClassName?: string;
  delay?: number;
  /** control externally (e.g. hero waits for the intro); defaults to in-view */
  play?: boolean;
  once?: boolean;
  /** accessible name; defaults to the text content of every line */
  label?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once, margin: inViewMargin });
  const reduce = useReducedMotion();
  const show = play ?? inView;
  const label = labelProp ?? lines.map(textOf).join(" ").replace(/\s+/g, " ").trim();

  return (
    <Tag ref={ref} className={className} aria-label={label || undefined}>
      {lines.map((line, i) => (
        <span key={i} aria-hidden={label ? true : undefined} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <motion.span
            className={cn("block will-change-transform", lineClassName)}
            initial={reduce ? false : { y: "108%" }}
            animate={show || reduce ? { y: "0%" } : undefined}
            transition={{ duration: dur.lg, ease: ease.out, delay: delay + i * stagger.lines }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/** Plain text of a node tree (strings, numbers and element children). */
function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}
