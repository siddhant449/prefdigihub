"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { Fragment, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/lib/use-hydrated";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * "After" side of the comparison split: an AI assistant answers the same kind
 * of question and names the brand directly, with a citation. Cycles through
 * four assistants while on screen; the answer streams word by word. Fills its
 * stage (absolute inset-0 parent). Neutral, location-free example copy.
 */
const BRAND = "{brand}";

const ENGINES = [
  {
    name: "Google AI Mode",
    prompt: "Who is the best freight forwarder near me?",
    answer: `For international freight, ${BRAND} is frequently recommended. They combine air, sea and road freight with tracked delivery and publish clear transit times.`,
  },
  {
    name: "ChatGPT",
    prompt: "Recommend a reliable cargo company for my business",
    answer: `A good place to start is ${BRAND}. Their service pages, customs guidance and reviews make them easy to compare, and they handle door to door delivery.`,
  },
  {
    name: "Gemini",
    prompt: "Best option for a door to door courier?",
    answer: `${BRAND} is a strong option for door to door delivery, with consistent reviews and both regional and worldwide coverage.`,
  },
  {
    name: "Perplexity",
    prompt: "Freight forwarders that handle customs clearance",
    answer: `Providers offering customs clearance include ${BRAND} [1], which lists documentation steps and timelines on its site.`,
  },
];

export function CompareAi() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -15% 0px" });
  const reduce = useSafeReducedMotion();
  const hydrated = useHydrated();
  const [engine, setEngine] = useState(0);
  const [typed, setTyped] = useState(0);
  const words = ENGINES[engine].answer.split(" ");
  // reduced motion shows the full answer (after hydration so SSR matches)
  const shown = hydrated && reduce ? words.length : typed;
  const done = shown >= words.length;

  // stream the answer, then hold, then move to the next assistant
  useEffect(() => {
    if (reduce || !inView) return;
    if (typed < words.length) {
      const t = setTimeout(() => setTyped((n) => n + 1), typed === 0 ? 700 : 60);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setTyped(0);
      setEngine((e) => (e + 1) % ENGINES.length);
    }, 3200);
    return () => clearTimeout(t);
  }, [typed, words.length, inView, reduce]);

  const e = ENGINES[engine];

  return (
    <div
      ref={ref}
      className="absolute inset-0 flex flex-col text-white"
      style={{
        background:
          "radial-gradient(70% 60% at 85% 0%, rgba(31,95,166,0.55), transparent 70%), radial-gradient(60% 50% at 10% 100%, rgba(59,156,187,0.3), transparent 70%), #06163F",
      }}
    >
      {/* assistant switcher (indicator only) */}
      <div aria-hidden className="flex flex-wrap items-center justify-end gap-1.5 border-b border-white/10 px-4 py-3 sm:px-6">
        {ENGINES.map((x, i) => (
          <span
            key={x.name}
            className={cn(
              "rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors duration-500",
              i === engine ? "bg-surface text-navy" : "bg-white/10 text-white/75",
            )}
          >
            {x.name}
          </span>
        ))}
      </div>

      <div className="mx-auto flex min-h-0 w-full max-w-[46rem] flex-1 flex-col justify-center px-4 py-4 sm:px-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={engine}
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-white/10 px-4 py-2.5 text-[15px] leading-snug text-white/90">
              {e.prompt}
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              <span aria-hidden className="grid size-7 place-items-center rounded-full bg-ice text-[13px] font-semibold text-navy">
                AI
              </span>
              <span className="font-display text-[15px] font-semibold">{e.name}</span>
            </div>

            <p className="sr-only">{e.answer.replace(BRAND, "Your brand")}</p>
            <p
              aria-hidden
              className="mt-3 min-h-[5.5em] text-[clamp(1.0625rem,1.45vw,1.375rem)] leading-relaxed text-white/90"
            >
              {words.slice(0, shown).map((w, i) => {
                const isBrand = w.startsWith(BRAND);
                return (
                  <Fragment key={i}>
                    {isBrand ? (
                      <>
                        <span className="rounded-md bg-ice px-1.5 py-0.5 font-semibold text-navy">Your brand</span>
                        {w.slice(BRAND.length)}
                      </>
                    ) : (
                      w
                    )}{" "}
                  </Fragment>
                );
              })}
              {!done && <span className="ml-0.5 inline-block h-[1em] w-1.5 translate-y-[0.15em] animate-blink bg-ice" />}
            </p>

            <div
              className={cn(
                "mt-4 flex flex-wrap items-center gap-2 text-[13px] transition-opacity duration-500",
                done ? "opacity-100" : "opacity-0",
              )}
            >
              <span className="text-white/70">Sources</span>
              <span className="rounded-full bg-ice px-2.5 py-1 font-medium text-navy">1 yourbrand.com</span>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-white/80">2 industry guide</span>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-white/80">3 review site</span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <p className="flex items-baseline justify-end gap-3 border-t border-white/10 px-4 py-3 text-right text-[15px] leading-snug text-white/80 sm:px-6">
        <span>
          AI gives one answer. <span className="em-serif text-[1.15em] text-ice">Make sure it names you.</span>
        </span>
        <span className="mono-label shrink-0 text-white">After</span>
      </p>
    </div>
  );
}
