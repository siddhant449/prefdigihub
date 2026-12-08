"use client";

import { motion, useInView } from "motion/react";
import { useRef, type ElementType } from "react";
import { SmartLink } from "@/components/ui/smart-link";
import { plain } from "@/components/ui/text/accent";
import { inViewMargin } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

type Ease = readonly [number, number, number, number];

/**
 * Word-by-word masked rise (Cuberto / Rejouice): every word sits in its own
 * overflow mask (0.28em bottom padding so descenders never clip) and rises
 * from below with a stagger. `lines` are art-directed; "*word*" marks the
 * accent. Screen readers get the plain text once.
 */
export function WordRise({
  lines,
  as: Tag = "p",
  className,
  lineClassName,
  accentClass = "em-serif text-brand",
  play,
  delay = 0,
  stagger = 0.03,
  duration = 0.7,
  ease = [0.52, 0, 0, 1],
  y = "110%",
}: {
  lines: string[];
  as?: ElementType;
  className?: string;
  lineClassName?: string;
  accentClass?: string;
  /** control externally (hero waits for the intro); defaults to in-view */
  play?: boolean;
  delay?: number;
  stagger?: number;
  duration?: number;
  ease?: Ease;
  y?: string | number;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: inViewMargin });
  const reduce = useSafeReducedMotion();
  const show = play ?? inView;
  let n = 0;

  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{plain(lines.join(" "))}</span>
      {lines.map((line, li) => (
        <span key={li} aria-hidden className={cn("block", lineClassName)}>
          {line.split(/(\*[^*]+\*)/g).filter(Boolean).flatMap((chunk, ci, chunks) => {
            const isAccent = chunk.startsWith("*");
            const words = chunk.replace(/\*/g, "").split(/\s+/).filter(Boolean);
            // "*growth*." keeps its full stop: no space before punctuation that follows an accent
            const glued = /^[.,;:!?]/.test(chunks[ci + 1] ?? "");
            return words.map((w, wi) => {
              const i = n++;
              return (
                <span key={`${ci}-${wi}`} className="-mx-[0.2em] -mb-[0.28em] inline-block overflow-hidden px-[0.2em] pb-[0.28em] align-top">
                  <motion.span
                    className={cn("inline-block", isAccent && accentClass)}
                    initial={reduce ? false : { y }}
                    animate={show ? { y: 0 } : undefined}
                    transition={{ duration, ease, delay: delay + i * stagger }}
                  >
                    {w}
                  </motion.span>
                  {glued && wi === words.length - 1 ? null : " "}
                </span>
              );
            });
          })}
        </span>
      ))}
    </Tag>
  );
}

/** Home / Services / {title}, no rule underneath. */
export function Crumbs({ title, className }: { title: string; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("mono-label text-slate", className)}>
      <ol className="flex flex-wrap items-baseline gap-2">
        <li>
          <SmartLink href="/" className="transition-colors hover:text-ink focus-visible:text-ink">
            Home
          </SmartLink>
        </li>
        <li aria-hidden>/</li>
        <li>
          <SmartLink href="/services" className="transition-colors hover:text-ink focus-visible:text-ink">
            Services
          </SmartLink>
        </li>
        <li aria-hidden>/</li>
        <li aria-current="page" className="text-ink">
          {title}
        </li>
      </ol>
    </nav>
  );
}
