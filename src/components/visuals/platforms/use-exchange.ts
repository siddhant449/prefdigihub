"use client";

import { useEffect, useState } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * The timeline every demo plays: the question is typed into the composer, sent,
 * the platform thinks, the answer streams word by word, then the sources (and
 * any extra) land.
 */
export type Phase = "home" | "think" | "answer" | "done";
export type Exchange = { phase: Phase; typed: string; shown: number; finished: boolean };

export function useExchange({
  q,
  words,
  play,
  still = false,
  onDone,
}: {
  q: string;
  /** tokens in the answer */
  words: number;
  /** runs only while on screen */
  play: boolean;
  /** the finished exchange, at rest */
  still?: boolean;
  onDone?: () => void;
}): Exchange {
  const reduce = useSafeReducedMotion();
  const hydrated = useHydrated();
  const Q = q.length; // typing, then one beat fully typed (Q), then thinking (Q + 1)
  const start = Q + 1;
  const total = start + words + 1;
  const [played, setStep] = useState(0);
  // reduced motion shows the finished exchange (after hydration, so SSR matches)
  const step = still || (hydrated && reduce) ? total : played;

  useEffect(() => {
    if (!play || step >= total) return;
    const wait = step < Q ? 22 : step === Q ? 320 : step === start ? 900 : step < start + words ? 42 : 380;
    const t = setTimeout(() => setStep((s) => s + 1), wait);
    return () => clearTimeout(t);
  }, [play, step, total, Q, start, words]);

  useEffect(() => {
    if (step === total) onDone?.();
  }, [step, total, onDone]);

  const shown = Math.max(0, Math.min(words, step - start));
  return {
    phase: step <= Q ? "home" : step === start ? "think" : shown < words ? "answer" : "done",
    typed: q.slice(0, Math.min(step, Q)),
    shown,
    finished: step >= total,
  };
}
