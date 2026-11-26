"use client";

import { useReducedMotion } from "motion/react";
import { useHydrated } from "@/lib/use-hydrated";

/**
 * useReducedMotion() returns null on the server but true on the first client
 * render for reduced-motion users, so anything it picks during render (initial
 * states, styles, text) mismatches SSR. This version is false until hydration
 * has finished, then reports the real preference.
 */
export function useSafeReducedMotion() {
  const reduce = useReducedMotion();
  const hydrated = useHydrated();
  return hydrated && !!reduce;
}
