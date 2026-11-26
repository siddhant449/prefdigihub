"use client";

import { motionValue, useSpring, useTransform } from "motion/react";

/**
 * Page scroll velocity (px per frame, from Lenis). One shared value written by
 * <VelocityTracker/> inside the smooth-scroll provider; stays 0 when Lenis is
 * off (reduced motion), so everything driven by it simply holds still.
 */
export const scrollVelocity = motionValue(0);

/** Smoothed velocity mapped to a skew in degrees (headings, marquees). */
export function useVelocitySkew(max = 4) {
  const smooth = useSpring(scrollVelocity, { stiffness: 220, damping: 40, mass: 0.6 });
  return useTransform(smooth, [-60, 0, 60], [max, 0, -max], { clamp: true });
}
