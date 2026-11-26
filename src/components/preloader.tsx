"use client";

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import { useEffect, useRef, useState } from "react";
import { INTRO_KEY, useIntro } from "@/components/providers/intro";
import { ease } from "@/lib/motion";

/**
 * v3 intro (first visit per session), decoded from Bulletproof's
 * "BULLET [media] PROOF": the brand name in giant type with a rounded media
 * window between the words. While real loading signals (fonts, window load)
 * advance, the window cycles through the places customers search. On exit the
 * words fly apart and the window turns navy and travels to the exact rect the
 * hero frame opens from, so the intro hands over to the hero in one move.
 * Server-rendered so it covers the first paint; hidden before paint on repeat
 * visits by the inline script in layout.tsx.
 */
const MIN_MS = 1800;
const MAX_MS = 4200;

const TILES = [
  { name: "Google", query: "best agency near me", bg: "#FFFFFF", fg: "#0B1220", dot: "#1F5FA6" },
  { name: "ChatGPT", query: "who should I hire?", bg: "#0B2557", fg: "#FFFFFF", dot: "#1FA97A" },
  { name: "Maps", query: "open now, 4.9 rating", bg: "#A7E3F2", fg: "#0B1220", dot: "#E5484D" },
  { name: "Instagram", query: "saw your reel", bg: "#1F5FA6", fg: "#FFFFFF", dot: "#FFFFFF" },
  { name: "Gemini", query: "compare the top three", bg: "#E3E7ED", fg: "#0B1220", dot: "#1F5FA6" },
  { name: "Perplexity", query: "sources: yourbrand.com", bg: "#3B9CBB", fg: "#0B1220", dot: "#FFFFFF" },
];

type Rect = { x: number; y: number; w: number; h: number };

export function Preloader() {
  const { finish } = useIntro();
  const reduce = useReducedMotion();
  const lenis = useLenis();
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<"load" | "exit">("load");
  const [pct, setPct] = useState(0);
  const [tile, setTile] = useState(0);
  const [flight, setFlight] = useState<{ from: Rect; to: Rect } | null>(null);
  const progress = useMotionValue(0);
  const windowRef = useRef<HTMLDivElement>(null);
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
      animate(progress, target, { duration: 0.8, ease: "easeOut" });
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
      setTimeout(() => setPhase("exit"), 450);
    });
    const unsub = progress.on("change", (v) => setPct(Math.round(v)));
    return () => unsub();
  }, [progress, reduce]);

  // the window cycles platforms while loading
  useEffect(() => {
    if (phase !== "load" || reduce) return;
    const t = setInterval(() => setTile((i) => (i + 1) % TILES.length), 420);
    return () => clearInterval(t);
  }, [phase, reduce]);

  useEffect(() => {
    if (phase !== "exit") return;
    finished.current = true;
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {}

    // fly the window to the rect the hero frame opens from (inset 30% / 34%)
    const win = windowRef.current?.getBoundingClientRect();
    const frame = document.querySelector(".hero-frame")?.getBoundingClientRect();
    let raf = 0;
    if (win && frame && !reduce) {
      const next = {
        from: { x: win.left, y: win.top, w: win.width, h: win.height },
        to: { x: frame.left + frame.width * 0.34, y: frame.top + frame.height * 0.3, w: frame.width * 0.32, h: frame.height * 0.4 },
      };
      raf = requestAnimationFrame(() => setFlight(next));
    }
    // hand over as the window lands; the hero frame then opens from there
    const t1 = setTimeout(finish, reduce ? 0 : 780);
    const t2 = setTimeout(() => setVisible(false), reduce ? 200 : 1050);
    return () => {
      cancelAnimationFrame(raf);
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
  const t = TILES[tile];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="preloader fixed inset-0 z-[100] overflow-hidden"
          role="status"
          aria-label="Loading Pref Digi Hub"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* mist backdrop lifts away while the window flies */}
          <motion.div
            className="absolute inset-0 bg-mist"
            initial={false}
            animate={{ opacity: exit ? 0 : 1 }}
            transition={{ duration: reduce ? 0.2 : 0.7, ease: ease.inOut, delay: exit && !reduce ? 0.35 : 0 }}
          />

          <div className="relative flex h-full flex-col text-ink">
            <div className="container-x flex h-[76px] items-center justify-between">
              <motion.span className="mono-label text-slate" animate={{ opacity: exit ? 0 : 1 }}>
                Pref Digi Hub
              </motion.span>
              <motion.button
                onClick={skip}
                animate={{ opacity: exit ? 0 : 1 }}
                className="mono-label rounded-full border border-ink/20 px-4 py-2 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white focus-visible:bg-ink focus-visible:text-white"
              >
                Skip intro
              </motion.button>
            </div>

            {/* PREF [window] DIGI HUB */}
            <div className="flex flex-1 items-center justify-center">
              <div className="flex items-center gap-[clamp(0.5rem,1.6vw,1.75rem)] font-display text-[clamp(2.75rem,10vw,11rem)] leading-none font-medium tracking-[-0.055em]">
                <motion.span
                  animate={exit ? { x: "-60vw", opacity: 0 } : { x: 0, opacity: 1 }}
                  transition={{ duration: 0.9, ease: ease.inOut }}
                >
                  Pref
                </motion.span>

                <div ref={windowRef} className="relative h-[0.78em] w-[1.25em] shrink-0">
                  {!flight && (
                    <div className="absolute inset-0 overflow-hidden rounded-[0.16em]" style={{ background: t.bg }}>
                      <AnimatePresence initial={false}>
                        <motion.div
                          key={tile}
                          className="absolute inset-0 flex flex-col justify-between p-[0.08em]"
                          style={{ background: t.bg, color: t.fg }}
                          initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0%)" }}
                          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                          transition={{ duration: 0.38, ease: ease.out }}
                        >
                          <span className="mono-label flex items-center gap-1.5 !text-[clamp(13px,0.9vw,13px)] max-lg:hidden">
                            <span className="size-[0.5em] rounded-full" style={{ background: t.dot }} />
                            {t.name}
                          </span>
                          <span className="font-serif text-[clamp(13px,1.15vw,17px)] leading-tight tracking-normal italic max-lg:hidden">
                            {t.query}
                          </span>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  )}
                </div>

                <motion.span
                  className="whitespace-nowrap"
                  animate={exit ? { x: "60vw", opacity: 0 } : { x: 0, opacity: 1 }}
                  transition={{ duration: 0.9, ease: ease.inOut }}
                >
                  Digi <span className="em-serif">hub</span>
                </motion.span>
              </div>
            </div>

            {/* counter + progress */}
            <motion.div
              className="container-x flex items-end justify-between gap-6 pb-[clamp(1rem,4svh,2.5rem)]"
              animate={{ opacity: exit ? 0 : 1 }}
              transition={{ duration: 0.3 }}
            >
              <span className="mono-label text-slate">
                Loading <span className="text-ink tabular-nums">{String(pct).padStart(3, "0")}%</span>
              </span>
              <div className="hidden w-[min(22rem,30vw)] sm:block">
                <p className="mono-label text-right text-slate">Get found. Get chosen. Get more customers.</p>
                <div className="mt-3 h-px overflow-hidden bg-line">
                  <motion.div className="h-full origin-left bg-brand" style={{ scaleX: pct / 100 }} />
                </div>
              </div>
            </motion.div>
          </div>

          {/* the window, turned navy, flying to the hero frame's opening rect */}
          {flight && (
            <motion.div
              aria-hidden
              className="fixed top-0 left-0 bg-navy"
              initial={{ x: flight.from.x, y: flight.from.y, width: flight.from.w, height: flight.from.h, borderRadius: 18 }}
              animate={{ x: flight.to.x, y: flight.to.y, width: flight.to.w, height: flight.to.h, borderRadius: 48 }}
              transition={{ duration: 0.8, ease: ease.inOut }}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
