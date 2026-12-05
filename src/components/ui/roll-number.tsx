"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/lib/use-hydrated";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * Inner-page figure: each digit is a masked 0 to 9 reel that spins once and
 * settles on its value (odometer), staggered left to right. Unlike the home
 * page's count-up, each slot is sized by its final digit from the start, so
 * nothing shifts while the reels move.
 * Screen readers get the plain value; reduced motion shows it settled.
 */
export function RollNumber({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  className,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useSafeReducedMotion();
  const hydrated = useHydrated();
  const text = prefix + value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
  const settled = hydrated && reduce;
  let d = 0;

  return (
    <span ref={ref} className={cn("inline-flex", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex">
        {[...text].map((ch, i) => {
          if (!/\d/.test(ch)) return <span key={i}>{ch}</span>;
          const n = Number(ch);
          const order = d++;
          // two full turns of 0 to 9, landing on the second turn's digit
          return (
            // the invisible final digit sizes the slot, so "1" stays narrow; the reel is centered over it
            <span key={i} className="relative inline-block h-[1em] overflow-hidden leading-none">
              <span className="invisible">{n}</span>
              <motion.span
                className="absolute inset-x-[-0.3em] top-0 flex flex-col items-center"
                initial={{ y: "0%" }}
                animate={inView || settled ? { y: `${-((10 + n) / 20) * 100}%` } : undefined}
                transition={{ duration: settled ? 0 : 1.5 + order * 0.18, ease: [0.165, 0.84, 0.44, 1], delay: settled ? 0 : order * 0.06 }}
              >
                {Array.from({ length: 20 }, (_, k) => (
                  <span key={k} className="block h-[1em] leading-none">
                    {k % 10}
                  </span>
                ))}
              </motion.span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
