"use client";

import { useSyncExternalStore } from "react";
import { THEME_KEY } from "./night-script";

/**
 * Night mode. html.night is set before paint by the inline head script in
 * layout.tsx (saved choice, else the device preference), so there is no flash.
 * Toggling wipes the new theme out as a circle from the toggle (View
 * Transitions); instant where unsupported or with reduced motion.
 */

const listeners = new Set<() => void>();
const isNight = () => document.documentElement.classList.contains("night");

function apply(night: boolean) {
  document.documentElement.classList.toggle("night", night);
  try {
    localStorage.setItem(THEME_KEY, night ? "night" : "day");
  } catch {}
  listeners.forEach((l) => l());
}

export function toggleNight(origin?: { x: number; y: number }) {
  const next = !isNight();
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (!doc.startViewTransition || reduce) {
    apply(next);
    return;
  }
  const x = origin?.x ?? window.innerWidth - 80;
  const y = origin?.y ?? 40;
  root.style.setProperty("--wipe-x", `${x}px`);
  root.style.setProperty("--wipe-y", `${y}px`);
  root.style.setProperty(
    "--wipe-r",
    `${Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))}px`,
  );
  doc.startViewTransition(() => apply(next));
}

export function useNight() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    isNight,
    () => false,
  );
}
