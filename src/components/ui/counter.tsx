"use client";

import { animate, useInView } from "motion/react";
import { useEffect, useRef } from "react";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

// one formatter per precision: toLocaleString builds a new one on every call
const formats = new Map<number, Intl.NumberFormat>();
const format = (decimals: number) => {
  let f = formats.get(decimals);
  if (!f) {
    f = new Intl.NumberFormat("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    formats.set(decimals, f);
  }
  return f;
};

/** Counts from 0 to `value` once it scrolls into view. Writes straight to the DOM (no re-renders). */
export function Counter({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 2.2,
  className,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useSafeReducedMotion();
  const fmt = (n: number) => prefix + format(decimals).format(n) + suffix;

  useEffect(() => {
    if (!inView || !ref.current) return;
    if (reduce) {
      ref.current.textContent = fmt(value);
      return;
    }
    const c = animate(0, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = fmt(v);
      },
    });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value]);

  return (
    <span ref={ref} className={className}>
      {fmt(0)}
    </span>
  );
}
