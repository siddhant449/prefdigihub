"use client";

import { motion, useInView, type MotionStyle } from "motion/react";
import {
  Children,
  cloneElement,
  isValidElement,
  useRef,
  type CSSProperties,
  type ElementType,
  type ReactElement,
  type ReactNode,
} from "react";
import { dur, ease, inViewMargin, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * Masked heading reveal (Exo Ape / Locomotive style). Lines are passed
 * explicitly so breaks are art-directed.
 *
 * split="chars" (default): every letter rises and un-rotates out of its line's
 *   mask with a stagger. Pure CSS transitions toggled by data-shown, so a long
 *   heading costs no per-letter JS animation.
 * split="lines": each line rises as one block.
 *
 * Screen readers get the full text once (sr-only); the animated letters are hidden from them.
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
  split = "chars",
  lineStyles,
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
  split?: "chars" | "lines";
  /** per-line motion styles on the masked line (e.g. scroll-linked x) */
  lineStyles?: (MotionStyle | undefined)[];
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once, margin: inViewMargin });
  const reduce = useSafeReducedMotion();
  const show = play ?? inView;
  const label = labelProp ?? lines.map(textOf).join(" ").replace(/\s+/g, " ").trim();

  if (split === "chars") {
    return (
      <Tag ref={ref} className={className} data-shown={show ? "true" : "false"}>
        {label && <span className="sr-only">{label}</span>}
        {lines.map((line, li) => {
          const counter = { i: 0 };
          return (
            <motion.span
              key={li}
              aria-hidden
              className="split-line -mx-[0.2em] block overflow-hidden px-[0.2em] pb-[0.4em] -mb-[0.4em]"
              style={lineStyles?.[li]}
            >
              <span
                className={cn("block", lineClassName)}
                style={{ "--d": `${Math.round(delay * 1000 + li * 90)}ms` } as CSSProperties}
              >
                {splitNode(line, counter)}
              </span>
            </motion.span>
          );
        })}
      </Tag>
    );
  }

  return (
    <Tag ref={ref} className={className}>
      {label && <span className="sr-only">{label}</span>}
      {lines.map((line, i) => (
        <span key={i} aria-hidden={label ? true : undefined} className="-mx-[0.2em] block overflow-hidden px-[0.2em] pb-[0.4em] -mb-[0.4em]">
          <motion.span
            className={cn("block will-change-transform", lineClassName)}
            initial={reduce ? false : { y: "160%" }}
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

/** Wrap every letter of a node tree in .split-char spans (words never break). */
function splitNode(node: ReactNode, counter: { i: number }): ReactNode {
  if (typeof node === "string" || typeof node === "number") {
    return String(node)
      // plain spaces only: a non-breaking space stays inside its word mask and keeps a phrase on one row
      .split(/([ \t\r\n]+)/)
      .map((word, w) => {
        if (!word) return null;
        if (/^[ \t\r\n]+$/.test(word)) return " ";
        return (
          // each word is its own mask, so a line that wraps still hides every row;
          // padding deep enough, and on both sides, that serif italic descenders (g, y, p, j) never clip: the italic g swings left of its word
          <span key={w} className="-mx-[0.2em] -mb-[0.4em] inline-block overflow-hidden px-[0.2em] pb-[0.4em] whitespace-nowrap">
            {[...word].map((ch, c) => (
              <span key={c} className="split-char" style={{ "--i": Math.min(counter.i++, 36) } as CSSProperties}>
                {ch}
              </span>
            ))}
          </span>
        );
      });
  }
  if (Array.isArray(node)) return Children.map(node, (n) => splitNode(n, counter));
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return cloneElement(node as ReactElement<{ children?: ReactNode }>, undefined, splitNode(node.props.children, counter));
  }
  return node;
}

/** Plain text of a node tree (strings, numbers and element children). */
function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}
