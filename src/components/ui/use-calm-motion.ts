"use client";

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
