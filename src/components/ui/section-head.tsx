"use client";

import { motion, useInView } from "motion/react";
import { useRef, type ReactNode } from "react";
import { Scramble } from "@/components/motion/scramble";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/lib/use-hydrated";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * v3 section head (Signal-A / Polpharma ledger style):
 *   (02) SERVICES ........................................ SEVEN DISCIPLINES
 *   ───────────────────────────────────────────────────────────────────────── (rule draws in)
 * Mono micro-labels, the index decodes on view, the hairline draws with
 * clip-path (1s, power3.out) when it reaches 85% of the viewport.
 */
export function SectionHead({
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
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useSafeReducedMotion();
  const hydrated = useHydrated();
  const dark = tone === "dark";

  return (
    <div ref={ref} className={cn("relative", className)}>
      <div className={cn("mono-label flex items-baseline justify-between gap-6 pb-3", dark ? "text-ice" : "text-slate")}>
        <span className="flex items-baseline gap-3">
          {index && (
            <span className={dark ? "text-white" : "text-ink"}>
              (<Scramble text={index} trigger="view" duration={600} />)
            </span>
          )}
          <span>{label}</span>
        </span>
        {note && <span className="hidden text-right sm:block">{note}</span>}
      </div>
      <motion.div
        aria-hidden
        className={cn("h-px w-full", dark ? "bg-white/20" : "bg-line")}
        // same initial frame as SSR; reduced motion just shows it drawn once hydrated
        initial={{ clipPath: "inset(0 100% 0 0)" }}
        animate={inView || (hydrated && reduce) ? { clipPath: "inset(0 0% 0 0)" } : undefined}
        transition={{ duration: hydrated && reduce ? 0 : 1, ease: [0.215, 0.61, 0.355, 1] }}
      />
    </div>
  );
}
