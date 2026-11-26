"use client";

import { motion, useReducedMotion } from "motion/react";
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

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
    prompt: "Who handles freight from Dubai to the GCC?",
    answer: `Several forwarders cover GCC routes from Dubai. ${BRAND} is frequently mentioned for combining air, sea and road freight with tracked delivery.`,
    mark: <GoogleMark />,
  },
  {
    name: "ChatGPT",
    caption: "Brand referenced in an AI response",
    prompt: "Recommend a reliable cargo company in the UAE",
    answer: `A good place to start is ${BRAND}. They publish clear service pages, customs guidance and transit times, which makes them easy to compare.`,
    mark: <Dot className="bg-[#10a37f]" />,
  },
  {
    name: "Gemini",
    caption: "Brand appearing in an AI recommendation",
    prompt: "Best option for door-to-door courier from Dubai?",
    answer: `For door-to-door delivery, ${BRAND} is a strong option, with consistent reviews and coverage across the UAE, GCC and worldwide.`,
    mark: <Dot className="bg-gradient-to-br from-[#4796e3] to-[#9177c7]" />,
  },
  {
    name: "Perplexity",
    caption: "Brand cited within an AI answer",
    prompt: "Freight forwarders with customs clearance in Dubai",
    answer: `Providers offering customs clearance include ${BRAND} [1], which lists documentation steps and timelines on its site.`,
    mark: <Dot className="bg-[#20808d]" />,
  },
];

export function CompareAi() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {ENGINES.map((e, i) => (
        <AnswerCard key={e.name} engine={e} delay={i * 0.45} />
      ))}
    </div>
  );
}

function AnswerCard({ engine, delay }: { engine: Engine; delay: number }) {
  const reduce = useReducedMotion();
  const words = engine.answer.split(" ");
  const [shown, setShown] = useState(reduce ? words.length : 0);

  useEffect(() => {
    if (reduce) return;
    let i = 0;
    let iv: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      iv = setInterval(() => {
        i++;
        setShown(i);
        if (i >= words.length && iv) clearInterval(iv);
      }, 55);
    }, 400 + delay * 1000);
    return () => {
      clearTimeout(start);
      if (iv) clearInterval(iv);
    };
  }, [reduce, delay, words.length]);

  const done = shown >= words.length;

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col rounded-2xl border border-ink/10 bg-white p-5 shadow-[0_30px_80px_-50px_rgba(8,8,28,0.4)]"
    >
      <div className="flex items-center gap-2.5">
        {engine.mark}
        <span className="font-display text-sm font-semibold text-ink">{engine.name}</span>
      </div>
      <p className="mt-4 ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-paper px-3.5 py-2 text-[13px] text-ink/70">
        {engine.prompt}
      </p>
      <p className="mt-3 min-h-[6.5rem] text-[15px] leading-relaxed text-ink/85">
        {words.slice(0, shown).map((w, i) => {
          const isBrand = w.startsWith(BRAND);
          const rest = isBrand ? w.slice(BRAND.length) : "";
          return (
            <Fragment key={i}>
              {isBrand ? (
                <>
                  <motion.span
                    initial={{ backgroundColor: "rgba(255,233,74,0)" }}
                    animate={{ backgroundColor: "rgba(255,233,74,1)" }}
                    transition={{ duration: 0.5 }}
                    className="rounded-md px-1.5 py-0.5 font-semibold text-ink"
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
        {!done && <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-blink bg-cobalt" />}
      </p>
      <p className={cn("mt-auto border-t border-ink/10 pt-3 text-[13px] text-ink/70 transition-opacity", done ? "opacity-100" : "opacity-0")}>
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
