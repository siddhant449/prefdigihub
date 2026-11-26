import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * false during SSR and the hydration render, true afterwards. Use it to gate
 * render output that depends on browser-only state (e.g. reduced motion) so
 * the first client render matches the server HTML.
 */
export function useHydrated() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
