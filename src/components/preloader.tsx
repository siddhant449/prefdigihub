"use client";

import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { useLenis } from "lenis/react";
import { useEffect, useRef, useState } from "react";
import { INTRO_KEY, useIntro } from "@/components/providers/intro";
import { MARK, MARK_VIEWBOX as VB } from "@/components/visuals/logo-mark";
import { ease } from "@/lib/motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * v4 intro (first visit per session), built on the logo mark:
 * 1. the mark assembles: the P's arc and stroke settle, the four dots pop in
 * 2. real loading progress (fonts, window load) fills the mark with a liquid
 *    wave in the logo gradient, while the places customers search light up
 * 3. exit: the mark turns navy and the camera zooms through its top bar until
 *    the screen is navy, then it dissolves into the hero
 * Server-rendered so it covers the first paint; hidden before paint on repeat
 * visits by the inline script in layout.tsx. Works in day and night themes.
 */
const MIN_MS = 2000;
const MAX_MS = 4500;
const PLATFORMS = ["Google", "ChatGPT", "Maps", "Instagram", "Gemini", "Perplexity"];

export function Preloader() {
  const { finish } = useIntro();
  const reduce = useSafeReducedMotion();
  const lenis = useLenis();
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<"load" | "exit">("load");
  // the counter and the lit platforms are written straight to the DOM: re-rendering
  // this tree on every percent would compete with hydration for the main thread
  const pctRef = useRef<HTMLSpanElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const progress = useMotionValue(0);
  const wave = useRef<SVGPathElement>(null);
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
    let target = 4;
    const bump = (v: number) => {
      target = Math.max(target, v);
      animate(progress, target, { duration: 0.9, ease: "easeOut" });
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
      setTimeout(() => setPhase("exit"), 750);
    });
    let shownPct = -1;
    let shownLit = -1;
    const unsub = progress.on("change", (v) => {
      const pct = Math.round(v);
      if (pct === shownPct) return;
      shownPct = pct;
      if (pctRef.current) pctRef.current.textContent = String(pct).padStart(3, "0");
      const lit = Math.floor((pct / 100) * PLATFORMS.length + 0.001);
      if (lit === shownLit || !listRef.current) return;
      shownLit = lit;
      listRef.current.querySelectorAll("li").forEach((li, i) => li.toggleAttribute("data-lit", i < lit));
    });
    return () => unsub();
  }, [progress, reduce]);

  // liquid surface: a travelling sine wave at the current fill level
  useEffect(() => {
    if (!visible || seen()) return;
    let raf = 0;
    const t0 = performance.now();
    const draw = (now: number) => {
      const p = Math.min(1, progress.get() / 100);
      const level = VB.y + VB.h * (1 - p) - (p > 0.99 ? 8 : 0);
      const amp = reduce ? 0 : 4.5 * Math.sin(Math.PI * Math.min(1, p * 1.15)) + 0.8;
      const t = (now - t0) / 1000;
      let d = `M ${VB.x - 4} ${VB.y + VB.h + 4} L ${VB.x - 4} ${level}`;
      for (let i = 0; i <= 28; i++) {
        const x = VB.x - 4 + ((VB.w + 8) * i) / 28;
        const y = level + Math.sin(i * 0.55 + t * 3.2) * amp + Math.sin(i * 0.23 - t * 1.7) * amp * 0.6;
        d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      d += ` L ${VB.x + VB.w + 4} ${VB.y + VB.h + 4} Z`;
      wave.current?.setAttribute("d", d);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [visible, progress, reduce]);

  useEffect(() => {
    if (phase !== "exit") return;
    finished.current = true;
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {}
    const t1 = setTimeout(finish, reduce ? 0 : 950);
    // paint the page once the navy cover is fully opaque (0.8s delay + 0.2s fade),
    // so the cost of its first paint is never seen
    const t0 = setTimeout(() => document.documentElement.classList.add("intro-reveal"), reduce ? 0 : 1000);
    const t2 = setTimeout(() => {
      setVisible(false);
      // later client-side visits to "/" (from another page) start with the hero open
      document.documentElement.classList.add("intro-seen");
    }, reduce ? 200 : 1150);
    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [phase, finish, reduce]);

  const skip = () => {
    finished.current = true;
    animate(progress, 100, { duration: 0.2 });
    setPhase("exit");
  };

  const exit = phase === "exit";

  const shapes = [
    { d: MARK.arc, delay: 0 },
    { d: MARK.stroke, delay: 0.12 },
    ...MARK.dots.map((d, i) => ({ d, delay: 0.32 + i * 0.09, dot: true })),
  ];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="preloader fixed inset-0 z-[100] flex flex-col overflow-hidden bg-mist text-ink"
          role="status"
          aria-label="Loading Pref Digi Hub"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <motion.div
            className="container-x flex h-[76px] items-center justify-between"
            animate={{ opacity: exit ? 0 : 1 }}
            transition={{ duration: 0.3 }}
          >
            <span className="mono-label text-slate">Pref Digi Hub</span>
            <button
              onClick={skip}
              className="mono-label rounded-full border border-ink/20 px-4 py-2 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-on-ink focus-visible:bg-ink focus-visible:text-on-ink"
            >
              Skip intro
            </button>
          </motion.div>

          <div className="flex flex-1 flex-col items-center justify-center gap-[clamp(1.5rem,5svh,3rem)]">
            <svg
              viewBox={`${VB.x - 4} ${VB.y - 4} ${VB.w + 8} ${VB.h + 8}`}
              className="h-auto w-[clamp(9rem,32vmin,21rem)] overflow-visible"
              aria-hidden
            >
              <defs>
                <linearGradient id="pl-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#3B9CBB" />
                  <stop offset="1" stopColor="#1F5FA6" />
                </linearGradient>
                <clipPath id="pl-liquid">
                  <path ref={wave} d="" />
                </clipPath>
              </defs>

              <motion.g
                // a point inside the P's top bar (motion renders SVG origins in its own fill box)
                style={{ originX: 0.42, originY: 0.08 }}
                initial={false}
                animate={exit && !reduce ? { scale: 70 } : { scale: 1 }}
                transition={{ duration: 1.05, ease: [0.7, 0, 0.2, 1] }}
              >
                {/* the empty vessel */}
                <g className="fill-line">
                  {shapes.map((s, i) => (
                    <Shape key={`g${i}`} {...s} reduce={!!reduce} />
                  ))}
                </g>
                {/* the liquid fill, clipped by the moving wave */}
                <g clipPath="url(#pl-liquid)" fill="url(#pl-grad)">
                  {shapes.map((s, i) => (
                    <Shape key={`f${i}`} {...s} reduce={!!reduce} />
                  ))}
                </g>
                {/* turns navy as we zoom through */}
                <motion.g
                  className="fill-navy"
                  initial={false}
                  animate={{ opacity: exit ? 1 : 0 }}
                  transition={{ duration: 0.35, delay: exit ? 0.1 : 0 }}
                >
                  {shapes.map((s, i) => (
                    <path key={`n${i}`} d={s.d} />
                  ))}
                </motion.g>
              </motion.g>
            </svg>

            <motion.div
              className="flex flex-col items-center gap-4"
              animate={{ opacity: exit ? 0 : 1, y: exit ? 10 : 0 }}
              transition={{ duration: 0.3 }}
            >
              <p className="font-display text-[clamp(1.75rem,3.2vw,2.75rem)] leading-none font-medium tracking-[-0.04em] tabular-nums">
                <span ref={pctRef}>000</span>
                <span className="em-serif text-brand">%</span>
              </p>
              <ul
                ref={listRef}
                className="flex max-w-[92vw] flex-wrap items-center justify-center gap-x-5 gap-y-2"
              >
                {PLATFORMS.map((name) => (
                  <li
                    key={name}
                    className="group/pl mono-label flex items-center gap-2 text-slate/60 transition-colors duration-500 data-lit:text-ink"
                  >
                    <span className="size-1.5 rounded-full bg-line transition-[background-color,transform] duration-500 group-data-lit/pl:scale-125 group-data-lit/pl:bg-teal" />
                    {name}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* once the zoom has covered the screen, hold navy so the hand-off to the hero is navy to navy */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-10 bg-navy"
            initial={false}
            animate={{ opacity: exit && !reduce ? 1 : 0 }}
            transition={{ duration: 0.2, delay: exit ? 0.8 : 0 }}
          />

          <motion.p
            className="mono-label container-x pb-[clamp(1rem,4svh,2.25rem)] text-center text-slate"
            animate={{ opacity: exit ? 0 : 1 }}
          >
            Get found. Get chosen. Get more customers.
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** One piece of the mark: settles in on mount (dots pop with a spring). */
function Shape({ d, delay, dot, reduce }: { d: string; delay: number; dot?: boolean; reduce: boolean }) {
  return (
    <motion.path
      d={d}
      initial={reduce ? false : dot ? { scale: 0, opacity: 0 } : { opacity: 0, y: 18, scale: 0.92 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={
        dot ? { type: "spring", stiffness: 520, damping: 16, delay } : { duration: 0.9, ease: ease.out, delay }
      }
    />
  );
}
