"use client";

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { INTRO_KEY, useIntro } from "@/components/providers/intro";
import { peeps, type PeepId } from "@/lib/characters";
import { BrandLogo } from "@/components/ui/brand-logo";
import { easeInOutQuart, easeOutExpo } from "@/lib/utils";

/**
 * "Searching for you": first-visit intro.
 * - Progress is real: fonts, the hero's character art and the window load event.
 * - A Lusion-style rolling counter, a search bar that types the brand, and the
 *   channels people find you on lighting up with the faces from the hero.
 * - Exits with cobalt + ink curtains wiping up into the hero.
 * Rendered in the server HTML (so it covers the page from the first paint) and
 * hidden before paint on repeat visits by the inline script in layout.tsx.
 */

const QUERY = "pref digi hub";
const CHANNELS: { label: string; id: PeepId; color: string }[] = [
  { label: "Google", id: "09-walker-tee", color: "#4D4DFF" },
  { label: "ChatGPT", id: "05-chooser-pointing", color: "#1FB874" },
  { label: "Maps", id: "11-casual-hands-in-pockets", color: "#FF6B5B" },
  { label: "Instagram", id: "10-walker-pants", color: "#FF9F1C" },
];
const MIN_MS = 1700;
const MAX_MS = 4500;

export function Preloader() {
  const { finish } = useIntro();
  const reduce = useReducedMotion();
  const lenis = useLenis();
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<"load" | "found" | "exit">("load");
  const [pct, setPct] = useState(0);
  const progress = useMotionValue(0);
  const done = useRef(false);

  // Repeat visit: the inline <head> script already hid the loader with CSS and the
  // IntroProvider starts in the ready state, so there is nothing to run.
  const seen = () => document.documentElement.classList.contains("intro-seen");

  useEffect(() => {
    if (!visible || seen()) return;
    lenis?.stop();
    return () => lenis?.start();
  }, [visible, lenis]);

  // Real loading signals → target progress; the shown value eases toward it.
  useEffect(() => {
    if (seen()) return;
    const start = performance.now();
    let target = 8;
    const bump = (v: number) => {
      target = Math.max(target, v);
      animate(progress, target, { duration: 0.6, ease: "easeOut" });
    };
    const fonts = document.fonts?.ready.then(() => bump(40));
    const imgs = Promise.all(
      [...document.querySelectorAll<HTMLImageElement>("#top img")].map((i) =>
        i.complete ? Promise.resolve() : i.decode().catch(() => {}),
      ),
    ).then(() => bump(80));
    const load =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise<void>((r) => window.addEventListener("load", () => r(), { once: true }));
    const minWait = new Promise((r) => setTimeout(r, reduce ? 300 : MIN_MS));
    const cap = new Promise((r) => setTimeout(r, MAX_MS));

    Promise.race([Promise.all([fonts, imgs, load, minWait]), cap]).then(() => {
      if (done.current) return;
      bump(100);
      const elapsed = performance.now() - start;
      setTimeout(() => setPhase("found"), elapsed < 400 ? 300 : 650);
    });
    const unsub = progress.on("change", (v) => setPct(Math.round(v)));
    return () => unsub();
  }, [progress, reduce]);

  useEffect(() => {
    if (phase === "found") {
      const t = setTimeout(() => setPhase("exit"), reduce ? 100 : 750);
      return () => clearTimeout(t);
    }
    if (phase === "exit") {
      done.current = true;
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {}
      // hand over slightly before the curtains clear so the hero entrance overlaps them
      const t1 = setTimeout(finish, reduce ? 0 : 550);
      const t2 = setTimeout(() => setVisible(false), reduce ? 250 : 1250);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [phase, finish, reduce]);

  const skip = () => {
    done.current = true;
    animate(progress, 100, { duration: 0.25 });
    setPhase("exit");
  };

  const typed = Math.min(QUERY.length, Math.floor((pct / 70) * QUERY.length));
  const digits = String(pct).padStart(3, "0").split("");

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="preloader fixed inset-0 z-[100] overflow-hidden text-white"
          aria-live="polite"
          aria-label="Loading Pref Digi Hub"
          role="status"
        >
          {/* curtains: cobalt then ink, wiping up on exit */}
          <motion.div
            className="absolute inset-0 bg-cobalt"
            initial={false}
            animate={phase === "exit" ? { clipPath: "inset(0 0 100% 0)" } : { clipPath: "inset(0 0 0% 0)" }}
            transition={{ duration: reduce ? 0.2 : 0.9, ease: easeInOutQuart, delay: reduce ? 0 : 0.18 }}
          />
          <motion.div
            className="absolute inset-0 bg-ink"
            initial={false}
            animate={phase === "exit" ? { clipPath: "inset(0 0 100% 0)" } : { clipPath: "inset(0 0 0% 0)" }}
            transition={{ duration: reduce ? 0.2 : 0.8, ease: easeInOutQuart }}
          >
            <div className="dot-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_70%)]" />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(ellipse_at_bottom,rgba(43,43,255,0.35),transparent_65%)]" />

            <motion.div
              className="relative flex h-full flex-col"
              animate={phase === "exit" ? { y: "-8%", opacity: 0 } : { y: 0, opacity: 1 }}
              transition={{ duration: 0.6, ease: easeInOutQuart }}
            >
              {/* top bar */}
              <div className="container-x flex h-[76px] items-center justify-between">
                <BrandLogo height={32} className="max-sm:!h-[28px] max-sm:!w-[159px]" />
                <button
                  onClick={skip}
                  className="rounded-full border border-white/25 px-4 py-2 text-[14px] font-medium text-white/85 transition hover:border-white hover:bg-white hover:text-ink focus-visible:bg-white focus-visible:text-ink"
                >
                  Skip intro
                </button>
              </div>

              {/* search */}
              <div className="flex flex-1 flex-col items-center justify-center px-5">
                <motion.div
                  className="flex w-full max-w-[640px] items-center gap-4 rounded-full border bg-ink-2 px-6 py-[clamp(0.9rem,2.2svh,1.25rem)]"
                  initial={{ opacity: 0, scaleX: 0.6 }}
                  animate={{
                    opacity: 1,
                    scaleX: 1,
                    borderColor: phase === "load" ? "rgba(255,255,255,0.18)" : "#FFE94A",
                  }}
                  transition={{ duration: 0.9, ease: easeOutExpo }}
                >
                  <Search size={22} className="shrink-0 text-haze" />
                  <span className="flex-1 text-[clamp(1.1rem,1.6vw,1.4rem)] font-medium">
                    {QUERY.slice(0, typed)}
                    {phase === "load" && (
                      <span className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[3px] animate-blink bg-signal" />
                    )}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-4 py-2 text-[14px] font-semibold transition-colors duration-300 ${
                      phase === "load" ? "bg-white/10 text-white/70" : "bg-signal text-ink"
                    }`}
                  >
                    {phase === "load" ? "Searching" : "Found you"}
                  </span>
                </motion.div>

                {/* channels lighting up with the faces from the hero */}
                <div className="mt-[clamp(1.25rem,3.5svh,2rem)] flex flex-wrap justify-center gap-3">
                  {CHANNELS.map((c, i) => {
                    const on = pct >= (i + 1) * 22;
                    return (
                      <motion.span
                        key={c.label}
                        className="flex items-center gap-2.5 rounded-full border py-1.5 pr-4 pl-1.5 text-[14px] font-medium"
                        initial={{ opacity: 0, y: 14 }}
                        animate={{
                          opacity: on ? 1 : 0.35,
                          y: 0,
                          borderColor: on ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.12)",
                        }}
                        transition={{ duration: 0.5, ease: easeOutExpo, delay: 0.2 + i * 0.06 }}
                      >
                        <Face id={c.id} on={on} />
                        <span className="size-2 rounded-full" style={{ background: c.color }} />
                        {c.label}
                      </motion.span>
                    );
                  })}
                </div>
              </div>

              {/* counter + caption */}
              <div className="container-x flex items-end justify-between gap-6 pb-[clamp(1rem,4svh,2.5rem)]">
                <div
                  className="flex overflow-hidden font-display text-[clamp(3.5rem,min(10vw,20svh),11rem)] leading-[0.92] font-extrabold tabular-nums"
                  aria-hidden
                >
                  {digits.map((d, i) => (
                    <span key={i} className="relative inline-block h-[0.92em] w-[1.22em] overflow-hidden">
                      <AnimatePresence initial={false} mode="popLayout">
                        <motion.span
                          key={d}
                          className="absolute inset-x-0 top-0 text-center"
                          initial={{ y: "100%" }}
                          animate={{ y: "0%" }}
                          exit={{ y: "-100%" }}
                          transition={{ duration: 0.35, ease: easeOutExpo }}
                        >
                          {d}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                  ))}
                </div>
                <div className="hidden max-w-[18rem] pb-3 text-right sm:block">
                  <p className="text-[15px] text-white/75">
                    Finding you everywhere your customers search.
                  </p>
                  <div className="mt-3 h-[3px] w-full overflow-hidden rounded-full bg-white/10">
                    <motion.div className="h-full origin-left bg-signal" style={{ scaleX: pct / 100 }} />
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** A character's head cropped into a round avatar (uses the same split art as the hero). */
function Face({ id, on }: { id: PeepId; on: boolean }) {
  const m = peeps[id];
  const box = m.h * 0.24; // square crop around the head
  const size = 30;
  const k = size / box;
  const left = -((m.w * m.pivot[0]) / 100 - box / 2) * k;
  const top = -(m.h * 0.02) * k;
  return (
    <motion.span
      className="relative block size-[30px] shrink-0 overflow-hidden rounded-full bg-paper"
      animate={{ scale: on ? 1 : 0.85 }}
      transition={{ type: "spring", stiffness: 400, damping: 18 }}
    >
      {["head-edge", "head"].map((part) => (
        // eslint-disable-next-line @next/next/no-img-element -- tiny static SVG crop
        <img
          key={part}
          src={`/characters/${id}-${part}.svg`}
          alt=""
          className="absolute max-w-none"
          style={{ width: m.w * k, height: m.h * k, left, top }}
        />
      ))}
    </motion.span>
  );
}
