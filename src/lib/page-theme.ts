"use client";

import { useEffect, useSyncExternalStore, type RefObject } from "react";

/**
 * Page theme: "dark" while any registered dark zone covers the middle band of
 * the viewport. Drives html[data-theme] (the body backdrop eases to navy, see
 * globals.css) and lets the navbar switch to its dark style.
 */
type Theme = "light" | "dark";
const active = new Set<Element>();
const listeners = new Set<() => void>();
let theme: Theme = "light";

function publish() {
  const next: Theme = active.size > 0 ? "dark" : "light";
  if (next === theme) return;
  theme = next;
  document.documentElement.dataset.theme = next;
  listeners.forEach((l) => l());
}

let io: IntersectionObserver | null = null;
function observer() {
  io ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) active.add(e.target);
        else active.delete(e.target);
      }
      publish();
    },
    // a zone counts once it reaches the middle 10% of the screen
    { rootMargin: "-45% 0px -45% 0px" },
  );
  return io;
}

/** Register an element as a dark zone for as long as it is mounted. */
export function useDarkZone(ref: RefObject<Element | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const o = observer();
    o.observe(el);
    return () => {
      o.unobserve(el);
      active.delete(el);
      publish();
    };
  }, [ref]);
}

export function usePageTheme(): Theme {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => theme,
    () => "light",
  );
}
