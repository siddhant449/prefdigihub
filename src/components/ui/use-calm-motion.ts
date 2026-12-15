"use client";

import { useMotionValue, type MotionValue } from "motion/react";
import { useSyncExternalStore } from "react";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * Small screens and touch devices get calmer motion: no scroll-scrubbed reveals,
 * no clip/parallax scrubbing, simple one-shot fades. False on the server and the
 * hydration render (so SSR matches), then the real answer.
 */
const QUERY = "(max-width: 1023px), (pointer: coarse)";

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function useCalmMotion() {
  const reduce = useSafeReducedMotion();
  const small = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
  return reduce || small;
}

/**
 * A scroll-linked value that sits still at `rest` in calm motion. Use this
 * rather than dropping the style (`calm ? undefined : { x }`): calm is only
 * known after hydration, and by then the server HTML already carries the
 * scroll start state (an offset, a faint opacity), which Motion never clears
 * when the style goes away, so the element would stay stuck in it.
 */
export function useCalmValue<T extends string | number>(value: MotionValue<T>, rest: T, calm: boolean): MotionValue<T> {
  const still = useMotionValue<T>(rest);
  return calm ? still : value;
}
