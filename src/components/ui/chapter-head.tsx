"use client";

import { motion, useInView } from "motion/react";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/lib/use-hydrated";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * Inner-page chapter marker (About, Services). Deliberately unlike the home
 * page's full-width ledger rule: a serif chapter numeral that rises out of a
 * mask, a short stroke that draws toward the label, and the note set quietly
 * on the right. No scramble, no full-width hairline.
 *
 *   03 ──── SEARCH IS EXPANDING                          Google and AI search
 */
export function ChapterHead({
  index,
  label,
  note,
  tone = "light",
  className,
}: {
  index?: string;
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
        {index && (
          <span aria-hidden className="block overflow-hidden pr-[0.1em] pb-[0.12em] -mb-[0.12em]">
            <motion.span
              className={cn("em-serif block text-[clamp(2.4rem,3.4vw,3.25rem)] leading-[0.9]", dark ? "text-ice" : "text-brand")}
              initial={{ y: "110%" }}
              animate={shown ? { y: "0%" } : undefined}
              transition={t(0)}
            >
              {index}
            </motion.span>
          </span>
        )}
        <motion.span
          aria-hidden
          className={cn("block h-px w-[clamp(2rem,4vw,3.5rem)] origin-left", dark ? "bg-white/40" : "bg-ink/35")}
          initial={{ scaleX: 0 }}
          animate={shown ? { scaleX: 1 } : undefined}
          transition={t(0.15)}
        />
        <motion.span
          className={cn("mono-label", dark ? "text-white" : "text-ink")}
          initial={{ opacity: 0, x: -8 }}
          animate={shown ? { opacity: 1, x: 0 } : undefined}
          transition={t(0.3)}
        >
          {index && <span className="sr-only">Chapter {index}: </span>}
          {label}
        </motion.span>
      </div>
      {note && (
        <span className={cn("hidden text-right text-[14px] leading-snug sm:block", dark ? "text-white/65" : "text-slate")}>
          {note}
        </span>
      )}
    </div>
  );
}
