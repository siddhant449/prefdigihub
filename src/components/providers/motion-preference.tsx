"use client";

import { Fragment, type ReactNode } from "react";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * Reduced motion can only be known after hydration (the server HTML is the same
 * for everyone), and Motion never re-applies `initial` once mounted: elements
 * hydrated with their hidden start state (below a mask, faded out) would stay
 * hidden. For visitors who prefer reduced motion the page is mounted again once,
 * right after hydration, so everything starts in its final, visible state. For
 * everyone else the key never changes and this does nothing.
 */
export function MotionPreference({ children }: { children: ReactNode }) {
  const reduce = useSafeReducedMotion();
  return <Fragment key={reduce ? "still" : "motion"}>{children}</Fragment>;
}
