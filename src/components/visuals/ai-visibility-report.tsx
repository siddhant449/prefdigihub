"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { BarChart3, Check, Link2, Mic, Newspaper, Quote, Star, Trophy, TrendingUp } from "lucide-react";
import { aiPillars } from "@/lib/content";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * v2 product card: an "AI visibility report" in the style of AI-search
 * analytics tools (a ranking, a few honest metrics, one concrete example).
 * Each pillar is one improvement step: as `step` advances, "Your brand"
 * climbs the ranking. Illustrative only: competitors are unnamed and the
 * figures are sample values.
 */

const ENGINES = ["ChatGPT", "Google AI Mode", "Gemini", "Perplexity"];

// Your brand after each pillar is applied (0..5)
const YOU = [12, 24, 35, 47, 58, 71];
const MENTIONS = [3, 7, 12, 18, 25, 33];
const POSITION = [5, 4, 3, 2, 2, 1];
const COMPETITORS = [
  { name: "Competitor A", v: 54, color: "#8C9AB0" },
  { name: "Competitor B", v: 43, color: "#A6B2C4" },
  { name: "Competitor C", v: 31, color: "#BFC9D6" },
  { name: "Competitor D", v: 19, color: "#D4DBE4" },
];
const STAR = "#F5B83D";

// compact spacing for short laptop screens so the sticky card always fits
const SHORT = "[@media(max-height:820px)]";

export function AiVisibilityReport({ step, className }: { step: number; className?: string }) {
  const reduce = useReducedMotion();
  const rows = [...COMPETITORS, { name: "Your brand", v: YOU[step], color: "#1F5FA6", you: true }].sort(
    (a, b) => b.v - a.v,
  );
  const engine = ENGINES[step % ENGINES.length];

  return (
    <div
      className={cn(
        "relative rounded-[24px] bg-white text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,0.55)]",
        className,
      )}
    >
      {/* header */}
      <div className={cn("flex items-center justify-between gap-4 border-b border-line px-5 py-4", `${SHORT}:py-3`)}>
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mist text-brand">
            <BarChart3 size={18} />
          </span>
          <div>
            <p className="font-display text-[16px] leading-tight font-semibold tracking-[-0.01em]">AI visibility report</p>
            <p className="text-[13px] text-slate">Illustrative example with sample data</p>
          </div>
        </div>
        <div className="hidden items-center gap-0.5 rounded-full bg-mist p-1 sm:flex">
          {ENGINES.map((e) => (
            <span key={e} className="relative rounded-full px-3 py-1.5 text-[13px] font-medium whitespace-nowrap">
              {e === engine && (
                <motion.span
                  layoutId="engine-tab"
                  className="absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_-2px_rgba(6,22,63,0.18)]"
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 400, damping: 34 }}
                />
              )}
              <span className={cn("relative transition-colors", e === engine ? "text-ink" : "text-slate")}>{e}</span>
            </span>
          ))}
        </div>
      </div>

      {/* metrics */}
      <div className="grid grid-cols-2 border-b border-line sm:grid-cols-4">
        <Metric label="Visibility" value={YOU[step]} suffix="%" trend />
        <Metric label="Avg. position" value={POSITION[step]} prefix="#" />
        <Metric label="Mentions" value={MENTIONS[step]} suffix="of 50" />
        <Metric label="Sentiment" value={62 + step * 5} suffix="% positive" />
      </div>

      {/* ranking */}
      <div className={cn("px-5 pt-4 pb-3", `${SHORT}:pt-3 ${SHORT}:pb-2`)}>
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-[15px] font-semibold">Brand visibility ranking</p>
          <p className="hidden text-[13px] text-slate sm:block">Share of AI answers that mention the brand</p>
        </div>
        <LayoutGroup>
          <ol className={cn("mt-3 space-y-1", `${SHORT}:mt-2 ${SHORT}:space-y-0.5`)}>
            {rows.map((r, i) => {
              const you = "you" in r;
              return (
                <motion.li
                  layout={!reduce}
                  key={r.name}
                  transition={{ type: "spring", stiffness: 260, damping: 30 }}
                  className={cn(
                    "grid grid-cols-[1.25rem_minmax(0,1fr)_4.5rem_2.75rem] items-center gap-2.5 rounded-xl px-2.5 py-1.5 sm:grid-cols-[1.5rem_8.5rem_1fr_3rem] sm:gap-3",
                    `${SHORT}:py-1`,
                    // opaque + raised so the brand row slides cleanly over the row it overtakes
                    you ? "relative z-10 bg-[#EFF4F9] ring-1 ring-brand/25" : "relative bg-white",
                  )}
                >
                  <span className="font-display text-[14px] font-semibold text-slate tabular-nums">{i + 1}</span>
                  <span className={cn("truncate text-[15px]", you ? "font-semibold text-brand" : "text-ink/80")}>
                    {r.name}
                  </span>
                  <span className="h-2 overflow-hidden rounded-full bg-mist">
                    <motion.span
                      className="block h-full origin-left rounded-full"
                      style={{ background: r.color }}
                      initial={false}
                      animate={{ width: `${r.v}%` }}
                      transition={{ duration: reduce ? 0 : 0.9, ease: ease.out }}
                    />
                  </span>
                  <span className={cn("text-right font-display text-[14px] font-semibold tabular-nums", you && "text-brand")}>
                    {r.v}%
                  </span>
                </motion.li>
              );
            })}
          </ol>
        </LayoutGroup>
      </div>

      {/* the active pillar in practice: one compact, specific example */}
      <div className={cn("rounded-b-[24px] border-t border-line bg-mist px-5 py-4", `${SHORT}:py-3`)}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <p className="flex items-center gap-2 text-[13px] text-slate">
              <span className="grid size-5 place-items-center rounded-full bg-brand text-white">
                <TrendingUp size={11} />
              </span>
              <span className="font-semibold text-ink">{aiPillars[step].title}</span>
              in practice
            </p>
            <div className={cn("mt-2.5", `${SHORT}:mt-2`)}>
              <PillarExample step={step} />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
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
  const reduce = useReducedMotion();
  return (
    <div
      className={cn(
        "border-line px-5 py-4 [&:not(:last-child)]:border-r max-sm:[&:nth-child(-n+2)]:border-b max-sm:[&:nth-child(2)]:border-r-0",
        `${SHORT}:py-3`,
      )}
    >
      <p className="text-[13px] text-slate">{label}</p>
      <p className="mt-1 flex items-baseline gap-1.5">
        <span className="relative inline-flex overflow-hidden font-display text-[22px] leading-[1.2] font-semibold tracking-[-0.02em] tabular-nums">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={value}
              className="block"
              initial={reduce ? false : { y: "120%" }}
              animate={{ y: "0%" }}
              exit={reduce ? undefined : { y: "-120%" }}
              transition={{ duration: 0.45, ease: ease.out }}
            >
              {prefix}
              {value}
            </motion.span>
          </AnimatePresence>
        </span>
        {suffix && <span className="text-[13px] font-medium text-slate">{suffix}</span>}
        {trend && <TrendingUp size={14} className="self-center text-mint" aria-label="rising" />}
      </p>
    </div>
  );
}

/** One small, clearly relevant example per pillar (illustrative). */
function PillarExample({ step }: { step: number }) {
  const chip = "inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[13px] text-ink/80 ring-1 ring-line";
  const tile = "rounded-xl bg-white p-3 text-[14px] leading-snug text-ink/80 ring-1 ring-line";
  switch (step) {
    case 0: // Useful Content
      return (
        <div className={tile}>
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
            <Quote size={13} className="text-brand" /> AI answer
          </p>
          <p className="mt-1">
            Compare transit times and insurance first. As yourbrand.com puts it,{" "}
            <mark className="rounded bg-ice/70 px-1 text-ink">the cheapest quote rarely includes customs clearance.</mark>
          </p>
          <p className="mt-1.5 text-[13px] text-slate">Quoted from your guide: How to choose a freight forwarder</p>
        </div>
      );
    case 1: // Clear Citations
      return (
        <div className={tile}>
          <p>
            A reliable option is <span className="font-semibold text-ink">Your brand</span>
            <sup className="ml-0.5 font-semibold text-brand">1</sup>, known for on time delivery and clear pricing.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className={cn(chip, "bg-brand font-semibold text-white ring-brand")}>1 yourbrand.com</span>
            <span className={chip}>2 industry directory</span>
            <span className={chip}>3 review site</span>
          </div>
        </div>
      );
    case 2: // Higher Authority
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={cn(chip, "font-semibold text-ink")}>
            <Star size={13} style={{ fill: STAR, color: STAR }} /> 4.9 from 312 Google reviews
          </span>
          {["Backlink from an industry journal", "Backlink from a trade association"].map((t) => (
            <span key={t} className={chip}>
              <Link2 size={13} className="text-brand" /> {t}
            </span>
          ))}
          <span className={chip}>
            <Check size={13} className="text-mint" strokeWidth={3} /> Expert author byline
          </span>
        </div>
      );
    case 3: // Structured Knowledge
      return (
        <div className="grid grid-cols-[1.2fr_1fr] items-center gap-3">
          <pre className="overflow-hidden rounded-xl bg-navy p-3 font-mono text-[13px] leading-snug text-ice">
            {`"@type": "LocalBusiness",
"name": "Your brand",
"ratingValue": 4.9,
"openingHours": "Mo-Sa"`}
          </pre>
          <div className="rounded-xl bg-white p-3 text-[13px] ring-1 ring-line">
            <p className="font-semibold text-ink">Your brand</p>
            <p className="mt-0.5 flex items-center gap-1 text-slate">
              <Star size={12} style={{ fill: STAR, color: STAR }} /> 4.9, open now
            </p>
            <p className="mt-1 font-medium text-brand">Rich result from your schema</p>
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
            <li key={t} className="flex items-start gap-2 rounded-xl bg-white p-2.5 text-[13px] leading-snug text-ink/80 ring-1 ring-line">
              <Icon size={14} className="mt-0.5 shrink-0 text-brand" />
              {t}
            </li>
          ))}
        </ul>
      );
    default: // Connect & Integration
      return (
        <ul className="grid gap-1.5 sm:grid-cols-3">
          {["Google Business Profile", "LinkedIn page", "Your website"].map((t) => (
            <li key={t} className="rounded-xl bg-white p-2.5 text-[13px] leading-snug ring-1 ring-line">
              <p className="font-semibold text-ink">{t}</p>
              <p className="mt-0.5 flex items-center gap-1 text-slate">
                <Check size={13} className="text-mint" strokeWidth={3} /> Name, phone, hours match
              </p>
            </li>
          ))}
        </ul>
      );
  }
}
