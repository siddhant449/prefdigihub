"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useHydrated } from "@/lib/use-hydrated";

/**
 * `ready` flips to true when the intro loader has left the screen (or right
 * after hydration on repeat visits), so above-the-fold entrance animations play
 * when the visitor can actually see them instead of underneath the loader.
 *
 * It is false on the server AND during the hydration render, then re-evaluated:
 * React does not patch attribute mismatches while hydrating, so reading the
 * DOM in the first render would leave e.g. LineReveal's data-shown stuck.
 */
type Ctx = { ready: boolean; finish: () => void };
const IntroCtx = createContext<Ctx>({ ready: true, finish: () => {} });
export const useIntroReady = () => useContext(IntroCtx).ready;
export const useIntro = () => useContext(IntroCtx);

export const INTRO_KEY = "pdh-intro-seen";

export function IntroProvider({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const [finished, setFinished] = useState(false);
  const seen = hydrated && document.documentElement.classList.contains("intro-seen");
  const finish = useCallback(() => setFinished(true), []);
  const ready = seen || finished;
  // a new value only when `ready` changes: every reveal on the page reads this
  const value = useMemo(() => ({ ready, finish }), [ready, finish]);
  return <IntroCtx.Provider value={value}>{children}</IntroCtx.Provider>;
}
