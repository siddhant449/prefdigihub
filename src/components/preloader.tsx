"use client";

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import { useEffect, useRef, useState } from "react";
import { INTRO_KEY, useIntro } from "@/components/providers/intro";
import { BrandLogo } from "@/components/ui/brand-logo";
import { services } from "@/lib/content";
import { ease } from "@/lib/motion";

/**
 * v2 intro (first visit per session). Light and typographic:
 * - real progress (fonts, window load) drives a rolling counter (Lusion style)
 * - the seven services cycle as loading advances
 * - exits by lifting away while the hero frame opens underneath
 * Server-rendered so it covers the first paint; hidden before paint on repeat
 * visits by the inline script in layout.tsx.
 */
const MIN_MS = 1600;
const MAX_MS = 4200;

export function Preloader() {
  const { finish } = useIntro();
  const reduce = useReducedMotion();
  const lenis = useLenis();
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<"load" | "done" | "exit">("load");
  const [pct, setPct] = useState(0);
  const [wordIdx, setWordIdx] = useState(0);
  const progress = useMotionValue(0);
  const finished = useRef(false);

  const seen = () => document.documentElement.classList.contains("intro-seen");

  useEffect(() => {
    if (!visible || seen()) return;
    lenis?.stop();
    return () => lenis?.start();
  }, [visible, lenis]);

  // real loading signals → target progress; the shown value eases toward it
  useEffect(() => {
    if (seen()) return;
    let target = 6;
    const bump = (v: number) => {
      target = Math.max(target, v);
      animate(progress, target, { duration: 0.7, ease: "easeOut" });
    };
    const fonts = document.fonts?.ready.then(() => bump(55));
    const load =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise<void>((r) => window.addEventListener("load", () => r(), { once: true }));
    load.then(() => bump(85));
    const minWait = new Promise((r) => setTimeout(r, reduce ? 300 : MIN_MS));
    const cap = new Promise((r) => setTimeout(r, MAX_MS));
    Promise.race([Promise.all([fonts, load, minWait]), cap]).then(() => {
      if (finished.current) return;
      bump(100);
      setTimeout(() => setPhase("done"), 280);
    });
    const unsub = progress.on("change", (v) => setPct(Math.round(v)));
    return () => unsub();
  }, [progress, reduce]);

  useEffect(() => {
    if (phase === "done") {
      const t = setTimeout(() => setPhase("exit"), reduce ? 80 : 160);
      return () => clearTimeout(t);
    }
    if (phase === "exit") {
      finished.current = true;
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {}
      // the hero frame starts opening as the panel lifts
      const t1 = setTimeout(finish, reduce ? 0 : 120);
      const t2 = setTimeout(() => setVisible(false), reduce ? 250 : 1100);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [phase, finish, reduce]);

  // service names step one at a time (never skip ahead in a pile-up)
  useEffect(() => {
    const target = Math.min(services.length - 1, Math.floor((pct / 101) * services.length));
    if (wordIdx >= target) return;
    const t = setTimeout(() => setWordIdx((i) => i + 1), 300);
    return () => clearTimeout(t);
  }, [pct, wordIdx]);

  const skip = () => {
    finished.current = true;
    animate(progress, 100, { duration: 0.25 });
    setPhase("exit");
  };

  const digits = String(pct).padStart(3, "0").split("").map(Number);
  const word = services[wordIdx].title;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div className="preloader fixed inset-0 z-[100] overflow-hidden" role="status" aria-label="Loading Pref Digi Hub">
          <motion.div
            className="absolute inset-0 flex flex-col bg-mist text-ink"
            initial={false}
            animate={phase === "exit" ? { clipPath: "inset(0 0 100% 0)" } : { clipPath: "inset(0 0 0% 0)" }}
            transition={{ duration: reduce ? 0.2 : 0.9, ease: ease.inOut }}
          >
            <div className="container-x flex h-[76px] items-center justify-between">
              <BrandLogo tone="color" height={32} className="max-sm:!h-[28px] max-sm:!w-[159px]" />
              <button
                onClick={skip}
                className="rounded-full border border-ink/20 px-4 py-2 text-[14px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white focus-visible:bg-ink focus-visible:text-white"
              >
                Skip intro
              </button>
            </div>

            {/* cycling service name */}
            <div className="container-x flex flex-1 items-center">
              <div className="relative h-[clamp(2.6rem,6vw,5.2rem)] overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.p
                    key={word}
                    className="font-display text-[clamp(2rem,5vw,4.25rem)] leading-[1.15] font-medium tracking-[-0.04em] text-slate"
                    initial={{ y: "100%" }}
                    animate={{ y: "0%" }}
                    exit={{ y: "-100%" }}
                    transition={{ duration: 0.45, ease: ease.out }}
                  >
                    {word}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            {/* counter + progress */}
            <div className="container-x flex items-end justify-between gap-6 pb-[clamp(1rem,4svh,2.5rem)]">
              <div
                aria-hidden
                className="flex overflow-hidden font-display text-[clamp(4rem,min(14vw,24svh),14rem)] leading-[0.92] font-medium tracking-[-0.05em] tabular-nums"
              >
                {digits.map((d, i) => (
                  <Digit key={i} value={d} />
                ))}
              </div>
              <div className="hidden w-[min(22rem,30vw)] pb-4 sm:block">
                <p className="text-[15px] text-slate">Get found. Get chosen. Get more customers.</p>
                <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-line">
                  <motion.div className="h-full origin-left bg-brand" style={{ scaleX: pct / 100 }} />
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Odometer digit: a 0-9 column that springs to the value (no overlapping copies). */
function Digit({ value }: { value: number }) {
  return (
    <span className="relative inline-block h-[0.92em] w-[0.66em] overflow-hidden">
      <motion.span
        className="absolute inset-x-0 top-0 flex flex-col text-center"
        initial={false}
        animate={{ y: `${-value * 10}%` }}
        transition={{ type: "spring", stiffness: 140, damping: 22, mass: 0.6 }}
      >
        {Array.from({ length: 10 }, (_, n) => (
          <span key={n} className="block h-[0.92em]">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}
