"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

/**
 * `ready` flips to true when the intro loader has left the screen (or straight
 * away on repeat visits), so above-the-fold entrance animations play when the
 * visitor can actually see them instead of underneath the loader.
 */
type Ctx = { ready: boolean; finish: () => void };
const IntroCtx = createContext<Ctx>({ ready: true, finish: () => {} });
export const useIntroReady = () => useContext(IntroCtx).ready;
export const useIntro = () => useContext(IntroCtx);

export const INTRO_KEY = "pdh-intro-seen";

export function IntroProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.classList.contains("intro-seen");
  });
  const finish = useCallback(() => setReady(true), []);
  return <IntroCtx.Provider value={{ ready, finish }}>{children}</IntroCtx.Provider>;
}
