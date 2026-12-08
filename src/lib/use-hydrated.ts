import { startTransition, useEffect, useState } from "react";

/**
 * false during SSR and the hydration render, true afterwards. Use it to gate
 * render output that depends on browser-only state (e.g. reduced motion) so
 * the first client render matches the server HTML.
 *
 * It flips in a transition: a synchronous update right after hydration would
 * make React finish hydrating the rest of the page in one long, blocking task
 * (the intro loader would stutter); a transition is done in small slices.
 */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => startTransition(() => setHydrated(true)), []);
  return hydrated;
}
