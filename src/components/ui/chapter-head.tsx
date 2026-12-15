"use client";

import { motion, useInView } from "motion/react";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/lib/use-hydrated";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * Inner-page chapter marker (About, Services). Deliberately unlike the home
 * page's full-width ledger rule: a serif chapter numeral that rises out of a
 * mask beside the label, and the note set quietly on the right. No dashes or
 * strokes, no scramble, no full-width hairline.
 */
export function ChapterHead({
  label,
  note,
  tone = "light",
  className,
}: {
  label: string;
  note?: ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const reduce = useSafeReducedMotion();
  const hydrated = useHydrated();
  const dark = tone === "dark";
  const shown = inView || (hydrated && reduce);
  const t = (delay: number) => ({ duration: hydrated && reduce ? 0 : 0.9, ease: [0.165, 0.84, 0.44, 1] as const, delay });

  return (
    <div ref={ref} className={cn("flex items-end justify-between gap-6", className)}>
      <div className="flex items-center gap-4">
        <motion.span
          className={cn("mono-label", dark ? "text-white" : "text-ink")}
          initial={{ opacity: 0, x: -8 }}
          animate={shown ? { opacity: 1, x: 0 } : undefined}
          transition={t(0.15)}
        >
          {label}
        </motion.span>
      </div>
      {note && (
        <span className={cn("hidden text-right text-[15px] leading-snug sm:block", dark ? "text-white/75" : "text-slate")}>
          {note}
        </span>
      )}
    </div>
  );
}
