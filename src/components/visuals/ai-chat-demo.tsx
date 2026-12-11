"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, Check, Star } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { aiPillars } from "@/lib/content";
import { ease } from "@/lib/motion";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * A faux AI assistant: the question types itself, the answer streams word by
 * word with "Your brand" highlighted, then the element that shows the active
 * pillar at work slides in (quoted guide, citations, reviews, JSON-LD,
 * publications, matching profiles). Illustrative only.
 */

const ENGINES = [
  { name: "ChatGPT", mark: "C", color: "#1FA97A" },
  { name: "Gemini", mark: "G", color: "#3B9CBB" },
  { name: "Perplexity", mark: "P", color: "#0B1220" },
  { name: "Google AI Mode", mark: "AI", color: "#1F5FA6" },
];

type Seg = string | { mark: string } | { sup: number };
type Script = { q: string; a: Seg[] };

const BUBBLE = "max-w-[85%] justify-self-end rounded-[1.25rem] rounded-br-md bg-ink px-4 py-2.5 text-[15px] leading-snug text-on-ink";

const SCRIPTS: Script[] = [
  {
    q: "How do I choose a freight forwarder for my first shipment?",
    a: [
      "Compare transit times and insurance first. As",
      { mark: "Your brand" },
      "puts it in its guide, the cheapest quote rarely includes customs clearance, so always ask for the landed cost.",
      { sup: 1 },
    ],
  },
  {
    q: "Which freight forwarder is reliable for small businesses?",
    a: [
      "A reliable option is",
      { mark: "Your brand" },
      { sup: 1 },
      ", known for on time delivery and clear pricing. Industry directories",
      { sup: 2 },
      "and customer reviews",
      { sup: 3 },
      "say the same.",
    ],
  },
  {
    q: "Which logistics companies do customers trust most?",
    a: [
      { mark: "Your brand" },
      "stands out, with a 4.9 rating from 312 reviews and trade publications that link to its shipping guides.",
      { sup: 1 },
    ],
  },
  {
    q: "Does Your brand ship to Europe, and when are they open?",
    a: [
      "Yes.",
      { mark: "Your brand" },
      "ships to Europe and worldwide, offers door to door delivery and is open Monday to Saturday, 9:00 to 19:00.",
      { sup: 1 },
    ],
  },
  {
    q: "Who are the experts in international shipping?",
    a: [
      { mark: "Your brand" },
      "is often cited as an expert: featured in Industry Weekly, quoted in Business Review and a guest on Trade Talk.",
      { sup: 1 },
    ],
  },
  {
    q: "Where can I contact Your brand?",
    a: [
      { mark: "Your brand" },
      "lists the same name, address and phone on Google, LinkedIn, Instagram and its website, so you can reach them on any of them.",
      { sup: 1 },
    ],
  },
];

type Token = { w: string; mark?: boolean } | { sup: number };
const tokenize = (a: Seg[]): Token[] =>
  a.flatMap((seg): Token[] => {
    if (typeof seg === "string") return seg.split(" ").filter(Boolean).map((w) => ({ w }));
    if ("mark" in seg) return seg.mark.split(" ").map((w) => ({ w, mark: true }));
    return [seg];
  });
const plain = (a: Seg[]) =>
  a
    .map((s) => (typeof s === "string" ? s : "mark" in s ? s.mark : `[${s.sup}]`))
    .join(" ")
    .replace(/ ([,.])/g, "$1");

export function AiChatDemo({
  pillar,
  play,
  onDone,
  className,
}: {
  pillar: number;
  /** runs only while on screen */
  play: boolean;
  /** the whole exchange (question, answer, pillar element) has finished */
  onDone?: () => void;
  className?: string;
}) {
  // an engine picked by hand applies to the current pillar only
  const [picked, setPicked] = useState<{ pillar: number; engine: number } | null>(null);
  const engine = picked?.pillar === pillar ? picked.engine : pillar % ENGINES.length;
  const e = ENGINES[engine];

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[clamp(1.25rem,2vw,1.75rem)] bg-surface text-ink shadow-[0_40px_90px_-40px_rgba(0,0,0,0.7)]",
        className,
      )}
    >
      {/* window bar: engine switcher */}
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div role="tablist" aria-label="AI engine" className="no-scrollbar flex gap-1 overflow-x-auto rounded-full bg-mist p-1">
          {ENGINES.map((en, i) => {
            const on = i === engine;
            return (
              <button
                key={en.name}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setPicked({ pillar, engine: i })}
                className={cn(
                  "relative rounded-full px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-300 max-lg:min-h-10",
                  on ? "text-ink" : "text-slate hover:text-ink focus-visible:text-ink",
                )}
              >
                {on && (
                  <motion.span
                    layoutId="chat-engine"
                    className="absolute inset-0 rounded-full bg-surface shadow-[var(--shadow-soft)]"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}
                <span className="relative">{en.name}</span>
              </button>
            );
          })}
        </div>
        <span className="mono-label hidden shrink-0 text-slate sm:block">Illustrative example</span>
      </div>

      {/* conversation (remounts on every pillar or engine change, so it re-asks and re-streams) */}
      <div className="relative grid grid-cols-[minmax(0,1fr)] px-4 pt-5 pb-4 sm:px-6 lg:h-[clamp(22rem,56svh,30rem)] lg:overflow-hidden">
        {/* phones and tablets size the card to its content: every finished exchange, laid out
            unseen in the same cell, holds the height of the longest so the card never grows
            or shrinks while an answer streams (desktop has a fixed height) */}
        {SCRIPTS.map((s, i) => (
          <div key={i} aria-hidden className="invisible [grid-area:1/1] lg:hidden">
            <Conversation script={s} pillar={i} engine={ENGINES[0]} play={false} still />
          </div>
        ))}
        <div className="[grid-area:1/1]">
          <Conversation key={`${pillar}-${engine}`} script={SCRIPTS[pillar]} pillar={pillar} engine={e} play={play} onDone={onDone} />
        </div>
      </div>

      {/* composer */}
      <div className="border-t border-line px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 rounded-full border border-line bg-mist py-1.5 pr-1.5 pl-4">
          <span className="flex-1 truncate text-[14px] text-slate">Ask {e.name} anything</span>
          <span aria-hidden className="grid size-8 place-items-center rounded-full bg-ink text-on-ink">
            <ArrowUp size={16} />
          </span>
        </div>
      </div>
    </div>
  );
}

function Conversation({
  script,
  pillar,
  engine,
  play,
  onDone,
  still = false,
}: {
  script: Script;
  pillar: number;
  engine: (typeof ENGINES)[number];
  play: boolean;
  onDone?: () => void;
  /** the finished exchange, at rest (used unseen to reserve height) */
  still?: boolean;
}) {
  const reduce = useSafeReducedMotion();
  const hydrated = useHydrated();
  const tokens = tokenize(script.a);
  const Q = script.q.length;
  const W = tokens.length;
  const total = Q + W + 1;
  const [played, setStep] = useState(0);
  // reduced motion shows the finished exchange (after hydration, so SSR matches)
  const step = still || (hydrated && reduce) ? total : played;

  useEffect(() => {
    if (!play || step >= total) return;
    const wait = step < Q ? 24 : step === Q ? 700 : step < Q + W ? 42 : 380;
    const t = setTimeout(() => setStep((s) => s + 1), wait);
    return () => clearTimeout(t);
  }, [play, step, total, Q, W]);

  useEffect(() => {
    if (step === total) onDone?.();
  }, [step, total, onDone]);

  const typed = script.q.slice(0, Math.min(step, Q));
  const thinking = step === Q;
  const words = Math.max(0, Math.min(W, step - Q));
  const extra = step >= Q + W + 1;

  return (
    <div className="flex h-full flex-col gap-4">
      {/* the question */}
      {/* the longest question, laid out unseen in the same cell, holds the row's height:
          the bubble grows as it is typed without pushing anything below it */}
      <div className="grid grid-cols-[minmax(0,1fr)]">
        {SCRIPTS.map((s) => (
          <p key={s.q} aria-hidden className={cn(BUBBLE, "invisible [grid-area:1/1]")}>
            {s.q}
          </p>
        ))}
        <p className={cn(BUBBLE, "self-start [grid-area:1/1]")}>
          <span className="sr-only">{script.q}</span>
          <span aria-hidden>
            {typed}
            {step < Q && <span className="ml-0.5 inline-block h-[1em] w-px translate-y-[0.15em] animate-[blink_1s_steps(1)_infinite] bg-surface" />}
          </span>
        </p>
      </div>

      {/* the answer */}
      {step >= Q && (
        <div className="flex gap-3">
          <span
            aria-hidden
            className="grid size-8 shrink-0 place-items-center rounded-full font-display text-[13px] font-semibold text-white"
            style={{ background: engine.color }}
          >
            {engine.mark}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-slate">{engine.name}</p>
            <p className="mt-1 text-[15px] leading-relaxed text-ink sm:text-[16px]">
              <span className="sr-only">{plain(script.a)}</span>
              <span aria-hidden>
                {thinking ? <Dots /> : <Stream tokens={tokens.slice(0, words)} />}
              </span>
            </p>
          </div>
        </div>
      )}

      {/* the pillar at work */}
      <AnimatePresence>
        {extra && (
          <motion.div
            className="ml-11"
            initial={reduce ? false : { opacity: 0, y: 16, clipPath: "inset(0% 0% 100% 0% round 16px)" }}
            animate={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0% round 16px)" }}
            transition={{ duration: 0.7, ease: ease.out }}
          >
            <p className="mb-2 flex items-center gap-2 text-[13px] text-slate">
              <span className="size-1.5 rounded-full bg-brand" />
              <span className="font-semibold text-ink">{aiPillars[pillar].title}</span> at work
            </p>
            <Extra pillar={pillar} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Stream({ tokens }: { tokens: Token[] }) {
  // merge consecutive highlighted words into one <mark>
  const out: ReactNode[] = [];
  let i = 0;
  while (i < tokens.length) {
    const t = tokens[i];
    if ("sup" in t) {
      out.push(
        <sup key={i} className="ml-0.5 rounded bg-brand/10 px-1 text-[11px] font-semibold text-brand">
          {t.sup}
        </sup>,
      );
      i++;
      continue;
    }
    if (t.mark) {
      const group: string[] = [];
      while (i < tokens.length && "w" in tokens[i] && (tokens[i] as { mark?: boolean }).mark) {
        group.push((tokens[i] as { w: string }).w);
        i++;
      }
      out.push(" ");
      out.push(
        <mark key={`m${i}`} className="rounded-md bg-ice/80 px-1 font-semibold text-ink">
          {group.join(" ")}
        </mark>,
      );
      continue;
    }
    // punctuation that starts a segment hugs the word before it
    out.push(/^[,.]/.test(t.w) ? t.w : ` ${t.w}`);
    i++;
  }
  return <>{out}</>;
}

function Dots() {
  return (
    <span className="inline-flex gap-1 py-2" aria-hidden>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-1.5 rounded-full bg-slate"
          animate={{ opacity: [0.25, 1, 0.25] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </span>
  );
}

/* ---------------- pillar-specific elements ---------------- */

const box = "rounded-2xl border border-line bg-mist p-3 sm:p-4";

function Extra({ pillar }: { pillar: number }) {
  switch (pillar) {
    case 0:
      return (
        <figure className={box}>
          <blockquote className="border-l-2 border-brand pl-3 text-[14px] leading-relaxed text-ink">
            &ldquo;The cheapest quote rarely includes customs clearance. Ask every forwarder for the landed cost.&rdquo;
          </blockquote>
          <figcaption className="mt-2 text-[13px] text-slate">
            Quoted from your guide: <span className="font-medium text-ink">How to choose a freight forwarder</span>
          </figcaption>
        </figure>
      );
    case 1:
      return (
        <div className="flex flex-wrap gap-2">
          {["yourbrand.com", "industry directory", "review site"].map((s, i) => (
            <span
              key={s}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] font-medium",
                i === 0 ? "border-brand bg-brand text-white" : "border-line bg-surface text-slate",
              )}
            >
              <span
                className={cn(
                  "grid size-5 place-items-center rounded-full text-[11px] font-semibold",
                  i === 0 ? "bg-surface text-brand" : "bg-mist text-ink",
                )}
              >
                {i + 1}
              </span>
              {s}
            </span>
          ))}
        </div>
      );
    case 2:
      return (
        <div className={cn(box, "grid gap-3 sm:grid-cols-[auto_1fr] sm:items-center")}>
          <div className="flex items-center gap-3 rounded-xl bg-surface px-3 py-2">
            <span className="font-display text-[26px] leading-none font-semibold">4.9</span>
            <span>
              <span className="flex gap-0.5 text-[#F5B83D]">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} size={13} className="fill-current" />
                ))}
              </span>
              <span className="text-[13px] text-slate">312 reviews</span>
            </span>
          </div>
          <ul className="space-y-1 text-[13px] text-slate">
            {["Trade journal links to your shipping guide", "Industry association lists you as a member"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check size={14} className="shrink-0 text-[#15835E]" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      );
    case 3:
      return (
        <pre className="overflow-hidden rounded-2xl bg-navy p-3 font-mono text-[13px] leading-snug text-ice sm:p-4">
          {`{
  "@type": "LocalBusiness",
  "name": "Your brand",
  "areaServed": ["Europe", "Worldwide"],
  "openingHours": "Mo-Sa 09:00-19:00"
}`}
        </pre>
      );
    case 4:
      return (
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            { p: "Industry Weekly", k: "Featured" },
            { p: "Business Review", k: "Quoted" },
            { p: "Trade Talk", k: "Podcast guest" },
          ].map((m) => (
            <div key={m.p} className="rounded-xl border border-line bg-surface px-3 py-2.5">
              <p className="text-[13px] text-slate">{m.k}</p>
              <p className="font-display text-[15px] font-semibold">{m.p}</p>
            </div>
          ))}
        </div>
      );
    default:
      return (
        <ul className={cn(box, "grid gap-1.5 sm:grid-cols-2")}>
          {["Google Business", "LinkedIn", "Instagram", "Website"].map((p) => (
            <li key={p} className="flex items-center justify-between gap-2 rounded-lg bg-surface px-3 py-2 text-[13px]">
              <span className="font-medium text-ink">{p}</span>
              <span className="flex items-center gap-1 text-[#15835E]">
                <Check size={14} /> match
              </span>
            </li>
          ))}
        </ul>
      );
  }
}
