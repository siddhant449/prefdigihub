"use client";

import { AnimatePresence, LayoutGroup, motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";
import { Check, Globe, Link2, MessageSquareQuote, Mic, Newspaper, Sparkles, Star, Trophy, TrendingUp } from "lucide-react";
import { aiPillars } from "@/lib/content";
import { cn, easeOutExpo } from "@/lib/utils";

/**
 * Product-style "AI visibility report" (modelled on how AI-search analytics
 * tools present data: a ranking, a few honest metrics, the prompts that
 * matter and the sources AI cites). Each pillar is one improvement step:
 * as `step` advances, "Your brand" climbs the ranking.
 * Illustrative only: competitors are unnamed, figures are example values.
 */

const ENGINES = ["ChatGPT", "Google AI Mode", "Gemini", "Perplexity"];

// Your brand's visibility after each pillar is applied (0..5)
const YOU = [12, 24, 35, 47, 58, 71];
const MENTIONS = [3, 7, 12, 18, 25, 33];
const POSITION = [5, 4, 3, 2, 2, 1];
const COMPETITORS = [
  { name: "Competitor A", v: 54, color: "#9C9AB8" },
  { name: "Competitor B", v: 43, color: "#B5B3CC" },
  { name: "Competitor C", v: 31, color: "#CBCADC" },
  { name: "Competitor D", v: 19, color: "#DEDDE9" },
];

const PROMPTS = [
  "Who is the best freight forwarder near me?",
  "Reliable air cargo company for international shipments",
  "Which logistics firm offers door to door delivery?",
  "Affordable sea freight for small businesses",
];

const SOURCES = [
  { site: "yourbrand.com", share: [10, 18, 26, 34, 41, 48] },
  { site: "Google Business Profile", share: [14, 17, 20, 24, 27, 30] },
  { site: "Industry directories", share: [8, 10, 13, 15, 18, 21] },
];

export function AiVisibilityReport({ step, className }: { step: number; className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  // Floating cards only bob while the report is (nearly) on screen.
  const live = useInView(ref, { margin: "100px" });
  const float = !reduce && live;
  const rows = [...COMPETITORS, { name: "Your brand", v: YOU[step], color: "#2B2BFF", you: true }].sort(
    (a, b) => b.v - a.v,
  );
  const engine = ENGINES[step % ENGINES.length];
  const promptsWon = Math.min(PROMPTS.length, Math.ceil((step + 1) * 0.7));

  return (
    <div ref={ref} className={cn("relative [perspective:1600px]", className)}>
      {/* main report card */}
      <div className="relative rounded-[22px] bg-white text-ink shadow-[0_50px_100px_-30px_rgba(8,8,28,0.6)] ring-1 ring-ink/5">
        {/* window chrome */}
        <div className="flex items-center justify-between gap-4 border-b border-ink/10 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="grid size-8 place-items-center rounded-lg bg-cobalt text-[13px] font-bold text-white">P</span>
            <div>
              <p className="text-[15px] font-semibold leading-tight">AI visibility report</p>
              <p className="text-[13px] text-ink/60">Illustrative example with sample data</p>
            </div>
          </div>
          <div className="hidden items-center gap-1 rounded-full bg-paper p-1 sm:flex">
            {ENGINES.map((e) => (
              <span key={e} className="relative rounded-full px-3 py-1.5 text-[13px] font-medium">
                {e === engine && (
                  <motion.span
                    layoutId="engine-tab"
                    className="absolute inset-0 rounded-full bg-white shadow-sm ring-1 ring-ink/10"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  />
                )}
                <span className={cn("relative", e === engine ? "text-ink" : "text-ink/60")}>{e}</span>
              </span>
            ))}
          </div>
        </div>

        {/* metrics */}
        <div className="grid grid-cols-2 border-b border-ink/10 sm:grid-cols-4">
          <Metric label="Visibility" value={YOU[step]} suffix="%" trend />
          <Metric label="Avg. position" value={POSITION[step]} prefix="#" />
          <Metric label="Mentions" value={MENTIONS[step]} suffix=" of 50" />
          <Metric label="Sentiment" value={62 + step * 5} suffix="% positive" />
        </div>

        {/* ranking */}
        <div className="px-5 pt-4 pb-3">
          <div className="flex items-baseline justify-between">
            <p className="text-[15px] font-semibold">Brand visibility ranking</p>
            <p className="hidden text-[13px] text-ink/60 sm:block">Share of AI answers that mention the brand</p>
          </div>
          <LayoutGroup>
            <ol className="mt-3 space-y-1.5">
              {rows.map((r, i) => (
                <motion.li
                  layout={!reduce}
                  key={r.name}
                  transition={{ type: "spring", stiffness: 260, damping: 30 }}
                  className={cn(
                    "grid grid-cols-[1.25rem_minmax(0,1fr)_4.5rem_2.75rem] items-center gap-2.5 rounded-xl px-2 py-1.5 sm:grid-cols-[1.75rem_8.5rem_1fr_3rem] sm:gap-3",
                    "you" in r && "bg-signal/40 ring-1 ring-signal",
                  )}
                >
                  <span className="text-[14px] font-semibold tabular-nums text-ink/60">{i + 1}</span>
                  <span className={cn("truncate text-[15px]", "you" in r ? "font-bold" : "text-ink/80")}>{r.name}</span>
                  <span className="h-2.5 overflow-hidden rounded-full bg-paper">
                    <motion.span
                      className="block h-full rounded-full"
                      style={{ background: r.color }}
                      initial={false}
                      animate={{ width: `${r.v}%` }}
                      transition={{ duration: 0.9, ease: easeOutExpo }}
                    />
                  </span>
                  <span className="text-right text-[14px] font-semibold tabular-nums">{r.v}%</span>
                </motion.li>
              ))}
            </ol>
          </LayoutGroup>
        </div>

        {/* what this pillar looks like in practice: one compact, specific example */}
        <div className="rounded-b-[22px] border-t border-ink/10 bg-paper/70 px-5 py-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <p className="flex items-center gap-2 text-[13px] text-ink/70">
                <span className="grid size-5 place-items-center rounded-full bg-ink text-signal">
                  <TrendingUp size={11} />
                </span>
                <span className="font-semibold text-ink">{aiPillars[step].title}</span>
                in practice
              </p>
              <div className="mt-2.5">
                <PillarExample step={step} />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* tilted prompts card, after Peec's suggested-prompt cards */}
      <motion.div
        className="absolute top-[calc(100%+1.25rem)] right-4 hidden w-[330px] rounded-2xl bg-white p-4 text-ink shadow-[0_30px_70px_-25px_rgba(8,8,28,0.55)] ring-1 ring-ink/5 xl:[@media(min-height:900px)]:block"
        style={{ rotateX: 10, rotateY: -14, rotateZ: 4 }}
        animate={float ? { y: [0, -8, 0] } : { y: 0 }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <p className="flex items-center gap-2 text-[14px] font-semibold">
          <MessageSquareQuote size={16} className="text-cobalt" />
          Questions customers ask AI
        </p>
        <ul className="mt-3 space-y-2">
          {PROMPTS.map((p, i) => {
            const won = i < promptsWon;
            return (
              <li key={p} className="flex items-start gap-2.5 text-[13px] leading-snug">
                <motion.span
                  className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full"
                  animate={{ backgroundColor: won ? "#1FB874" : "#E6E6DF" }}
                >
                  {won && <Check size={11} className="text-white" strokeWidth={3} />}
                </motion.span>
                <span className={won ? "text-ink" : "text-ink/60"}>{p}</span>
              </li>
            );
          })}
        </ul>
      </motion.div>

      {/* citations card */}
      <motion.div
        className="absolute top-[calc(100%+2rem)] left-6 hidden w-[300px] rounded-2xl bg-ink p-4 text-white shadow-[0_30px_70px_-25px_rgba(8,8,28,0.7)] ring-1 ring-white/10 xl:[@media(min-height:900px)]:block"
        style={{ rotateX: 8, rotateY: 12, rotateZ: -3 }}
        animate={float ? { y: [0, 8, 0] } : { y: 0 }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      >
        <p className="flex items-center gap-2 text-[14px] font-semibold">
          <Globe size={16} className="text-signal" />
          Sources AI cites about you
        </p>
        <ul className="mt-3 space-y-2.5">
          {SOURCES.map((s) => (
            <li key={s.site}>
              <div className="flex justify-between text-[13px]">
                <span className="text-white/85">{s.site}</span>
                <span className="tabular-nums text-white/70">{s.share[step]}%</span>
              </div>
              <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-white/10">
                <motion.span
                  className="block h-full rounded-full bg-signal"
                  initial={false}
                  animate={{ width: `${s.share[step] * 1.8}%` }}
                  transition={{ duration: 0.9, ease: easeOutExpo }}
                />
              </span>
            </li>
          ))}
        </ul>
      </motion.div>

          </div>
  );
}

function Metric({
  label,
  value,
  prefix = "",
  suffix = "",
  trend,
}: {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  trend?: boolean;
}) {
  return (
    <div className="border-ink/10 px-5 py-4 [&:not(:last-child)]:border-r max-sm:[&:nth-child(2)]:border-r-0 max-sm:[&:nth-child(-n+2)]:border-b">
      <p className="text-[13px] text-ink/60">{label}</p>
      <p className="mt-1 flex items-baseline gap-1.5 font-display text-xl font-semibold tabular-nums">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -14, opacity: 0 }}
            transition={{ duration: 0.4, ease: easeOutExpo }}
          >
            {prefix}
            {value}
          </motion.span>
        </AnimatePresence>
        <span className="font-sans text-[13px] font-medium text-ink/60">{suffix}</span>
        {trend && <TrendingUp size={14} className="text-[#1FB874]" />}
      </p>
    </div>
  );
}


/** One small, clearly relevant example per pillar (illustrative). */
function PillarExample({ step }: { step: number }) {
  const chip = "inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[13px] text-ink/80 ring-1 ring-ink/10";
  switch (step) {
    case 0: // Useful Content
      return (
        <div className="rounded-xl bg-white p-3 text-[14px] leading-snug text-ink/80 ring-1 ring-ink/10">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
            <Sparkles size={13} className="text-cobalt" /> AI answer
          </p>
          <p className="mt-1">
            Compare transit times and insurance first. As yourbrand.com puts it,{" "}
            <mark className="rounded bg-signal px-1 text-ink">the cheapest quote rarely includes customs clearance.</mark>
          </p>
          <p className="mt-1.5 text-[13px] text-ink/60">Quoted from your guide: How to choose a freight forwarder</p>
        </div>
      );
    case 1: // Clear Citations
      return (
        <div className="rounded-xl bg-white p-3 text-[14px] leading-snug text-ink/80 ring-1 ring-ink/10">
          <p>
            A reliable option is <span className="font-semibold text-ink">Your brand</span>
            <sup className="ml-0.5 font-semibold text-cobalt">1</sup>, known for on time delivery and clear pricing.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className={cn(chip, "bg-signal font-semibold text-ink ring-signal")}>1 yourbrand.com</span>
            <span className={chip}>2 industry directory</span>
            <span className={chip}>3 review site</span>
          </div>
        </div>
      );
    case 2: // Higher Authority
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={cn(chip, "font-semibold text-ink")}>
            <Star size={13} className="fill-[#FFB547] text-[#FFB547]" /> 4.9 from 312 Google reviews
          </span>
          {["Backlink from an industry journal", "Backlink from a trade association"].map((t) => (
            <span key={t} className={chip}>
              <Link2 size={13} className="text-cobalt" /> {t}
            </span>
          ))}
          <span className={chip}>
            <Check size={13} className="text-[#1FB874]" strokeWidth={3} /> Expert author byline
          </span>
        </div>
      );
    case 3: // Structured Knowledge
      return (
        <div className="grid grid-cols-[1.2fr_1fr] items-center gap-3">
          <pre className="overflow-hidden rounded-xl bg-ink p-3 text-[13px] leading-snug text-haze">
            {`"@type": "LocalBusiness",
"name": "Your brand",
"ratingValue": 4.9,
"openingHours": "Mo-Sa"`}
          </pre>
          <div className="rounded-xl bg-white p-3 text-[13px] ring-1 ring-ink/10">
            <p className="font-semibold text-ink">Your brand</p>
            <p className="mt-0.5 flex items-center gap-1 text-ink/70">
              <Star size={12} className="fill-[#FFB547] text-[#FFB547]" /> 4.9, open now
            </p>
            <p className="mt-1 text-cobalt">Rich result from your schema</p>
          </div>
        </div>
      );
    case 4: // Digital Authority
      return (
        <ul className="grid gap-1.5 sm:grid-cols-3">
          {[
            { icon: Newspaper, t: "Featured in an industry news story" },
            { icon: Mic, t: "Guest on a business podcast" },
            { icon: Trophy, t: "Named in a top providers list" },
          ].map(({ icon: Icon, t }) => (
            <li key={t} className="flex items-start gap-2 rounded-xl bg-white p-2.5 text-[13px] leading-snug text-ink/80 ring-1 ring-ink/10">
              <Icon size={14} className="mt-0.5 shrink-0 text-cobalt" />
              {t}
            </li>
          ))}
        </ul>
      );
    default: // Connect & Integration
      return (
        <ul className="grid gap-1.5 sm:grid-cols-3">
          {["Google Business Profile", "LinkedIn page", "Your website"].map((t) => (
            <li key={t} className="rounded-xl bg-white p-2.5 text-[13px] leading-snug ring-1 ring-ink/10">
              <p className="font-semibold text-ink">{t}</p>
              <p className="mt-0.5 flex items-center gap-1 text-ink/70">
                <Check size={13} className="text-[#1FB874]" strokeWidth={3} /> Name, phone, hours match
              </p>
            </li>
          ))}
        </ul>
      );
  }
}
