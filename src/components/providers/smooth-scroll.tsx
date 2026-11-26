"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { useReducedMotion } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { scrollVelocity } from "@/lib/scroll-velocity";

/**
 * Keeps Lenis' scroll limit in sync with the real page height. Sections load in
 * chunks and fonts swap in late, so the document can grow after Lenis first
 * measured it; without this the last few pixels of the footer can't be reached.
 */
function KeepInSync() {
  const lenis = useLenis();
  useEffect(() => {
    if (!lenis) return;
    let raf = 0;
    const resize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => lenis.resize());
    };
    const ro = new ResizeObserver(resize);
    ro.observe(document.body);
    document.fonts?.ready.then(resize);
    window.addEventListener("load", resize);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("load", resize);
    };
  }, [lenis]);
  return null;
}

/** Publishes Lenis' velocity for scroll-reactive motion (marquees, skew). */
function VelocityTracker() {
  useLenis((l) => scrollVelocity.set(l.velocity));
  return null;
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.09,
        wheelMultiplier: 1,
        smoothWheel: true,
        anchors: { offset: -80 },
      }}
    >
      <KeepInSync />
      <VelocityTracker />
      {children}
    </ReactLenis>
  );
}
