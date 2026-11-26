"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/lib/use-hydrated";

/**
 * AI answers mock (v2): four assistants type out an answer and the brand is
 * highlighted as it lands. Neutral, location-free example prompts. Typing
 * starts once the cards are on screen.
 */
const BRAND = "{brand}";

type Engine = {
  name: string;
  caption: string;
  prompt: string;
  answer: string;
  mark: ReactNode;
};

const ENGINES: Engine[] = [
  {
    name: "Google AI Mode",
    caption: "Brand appearing in an AI-generated answer",
    prompt: "Who handles international freight for growing businesses?",
    answer: `Several forwarders cover international routes. ${BRAND} is frequently mentioned for combining air, sea and road freight with tracked delivery.`,
    mark: <GoogleMark />,
  },
  {
    name: "ChatGPT",
    caption: "Brand referenced in an AI response",
    prompt: "Recommend a reliable cargo company",
    answer: `A good place to start is ${BRAND}. They publish clear service pages, customs guidance and transit times, which makes them easy to compare.`,
    mark: <Dot className="bg-[#10a37f]" />,
  },
  {
    name: "Gemini",
    caption: "Brand appearing in an AI recommendation",
    prompt: "Best option for a door-to-door courier?",
    answer: `For door-to-door delivery, ${BRAND} is a strong option, with consistent reviews and both regional and worldwide coverage.`,
    mark: <Dot className="bg-gradient-to-br from-[#4796e3] to-[#9177c7]" />,
  },
  {
    name: "Perplexity",
    caption: "Brand cited within an AI answer",
    prompt: "Freight forwarders that handle customs clearance",
    answer: `Providers offering customs clearance include ${BRAND} [1], which lists documentation steps and timelines on its site.`,
    mark: <Dot className="bg-[#20808d]" />,
  },
];

export function CompareAi() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  return (
    <div ref={ref} className="grid gap-2 sm:grid-cols-2 sm:gap-3">
      {ENGINES.map((e, i) => (
        <AnswerCard key={e.name} engine={e} delay={i * 0.45} play={inView} />
      ))}
    </div>
  );
}

function AnswerCard({ engine, delay, play }: { engine: Engine; delay: number; play: boolean }) {
  const reduce = useReducedMotion();
  const hydrated = useHydrated();
  const words = engine.answer.split(" ");
  const [typed, setTyped] = useState(0);
  // reduced motion shows the full answer, but only after hydration so SSR matches
  const shown = hydrated && reduce ? words.length : typed;

  useEffect(() => {
    if (reduce || !play) return;
    let i = 0;
    let iv: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      iv = setInterval(() => {
        i++;
        setTyped(i);
        if (i >= words.length && iv) clearInterval(iv);
      }, 55);
    }, 400 + delay * 1000);
    return () => {
      clearTimeout(start);
      if (iv) clearInterval(iv);
    };
  }, [reduce, play, delay, words.length]);

  const done = shown >= words.length;

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 18 }}
      animate={play || reduce ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col rounded-[20px] border border-line bg-white p-5 shadow-[var(--shadow-card)]"
    >
      <div className="flex items-center gap-2.5">
        {engine.mark}
        <span className="font-display text-[15px] font-semibold text-ink">{engine.name}</span>
      </div>
      <p className="mt-4 ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-mist px-3.5 py-2 text-[14px] leading-snug text-slate">
        {engine.prompt}
      </p>
      {/* the full answer for screen readers; the typed copy is decorative */}
      <p className="sr-only">{engine.answer.replace(BRAND, "Your brand")}</p>
      <p aria-hidden className="mt-3 min-h-[6.5rem] text-[15px] leading-relaxed text-ink">
        {words.slice(0, shown).map((w, i) => {
          const isBrand = w.startsWith(BRAND);
          const rest = isBrand ? w.slice(BRAND.length) : "";
          return (
            <Fragment key={i}>
              {isBrand ? (
                <>
                  <motion.span
                    initial={{ backgroundColor: "rgba(167,227,242,0)" }}
                    animate={{ backgroundColor: "rgba(167,227,242,1)" }}
                    transition={{ duration: 0.5 }}
                    className="rounded-md px-1.5 py-0.5 font-semibold text-navy"
                  >
                    Your brand
                  </motion.span>
                  {rest}
                </>
              ) : (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
                  {w}
                </motion.span>
              )}{" "}
            </Fragment>
          );
        })}
        {!done && <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-blink bg-brand" />}
      </p>
      <p
        className={cn(
          "mt-auto border-t border-line pt-3 text-[13px] text-slate transition-opacity duration-500",
          done ? "opacity-100" : "opacity-0",
        )}
      >
        {engine.caption}
      </p>
    </motion.div>
  );
}

function Dot({ className }: { className?: string }) {
  return <span aria-hidden className={cn("size-5 rounded-full", className)} />;
}

function GoogleMark() {
  return (
    <span
      aria-hidden
      className="size-5 rounded-full"
      style={{
        background: "conic-gradient(#ea4335 0 25%, #fbbc05 0 50%, #34a853 0 75%, #4285f4 0)",
      }}
    />
  );
}
