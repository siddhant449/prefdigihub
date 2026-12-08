"use client";

import { useSyncExternalStore } from "react";

/**
 * The visitor's reduced-motion preference, safe for render output: false on
 * the server and during hydration (so the first client render matches the
 * server HTML), then the real preference. For everyone without the preference
 * the value never changes, so this costs no re-render after hydration.
 */
const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function useSafeReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
