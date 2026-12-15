"use client";

import { motion, useInView } from "motion/react";
import { Check, Star } from "lucide-react";
import { useRef, useState } from "react";
import { aiPillars } from "@/lib/content";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { countWords, plainText, type Block, type Seg, type Source } from "@/components/visuals/platforms/answer";
import { platformFonts } from "@/components/visuals/platforms/fonts";
import { useExchange } from "@/components/visuals/platforms/use-exchange";
import { ChatWindow, PLATFORM_NAME, PlatformMark, StillThread } from "@/components/visuals/platforms/window";

/**
 * One question per pillar, asked in the assistants' own interfaces (ChatGPT,
 * Gemini, Perplexity, Claude): it is typed into the composer, the answer
 * streams with "Your brand" highlighted and cited, then the element that shows
 * the pillar at work slides in (quoted guide, citations, reviews, JSON-LD,
 * publications, matching profiles). Illustrative only.
 */

const ENGINES = ["chatgpt", "gemini", "perplexity", "claude"] as const;

const SOURCES: Source[] = [
  { site: "Your brand", domain: "yourbrand.com", title: "Your brand", text: "", brand: true },
  { site: "Industry directory", domain: "directory.example", title: "", text: "", color: "#0F766E" },
  { site: "Review site", domain: "reviews.example", title: "", text: "", color: "#B45309" },
];

const p = (...seg: Seg[]): Block[] => [{ kind: "p", seg }];

const SCRIPTS: { q: string; blocks: Block[] }[] = [
  {
    q: "How do I choose a freight forwarder for my first shipment?",
    blocks: p(
      "Compare transit times and insurance first. As",
      { mark: "Your brand" },
      "puts it in its guide, the cheapest quote rarely includes customs clearance, so always ask for the landed cost.",
      { cite: 0 },
    ),
  },
  {
    q: "Which freight forwarder is reliable for small businesses?",
    blocks: p(
      "A reliable option is",
      { mark: "Your brand" },
      ", known for on time delivery and clear pricing.",
      { cite: 0 },
      "Industry directories and customer reviews say the same.",
      { cite: 1, more: 1 },
    ),
  },
  {
    q: "Which logistics companies do customers trust most?",
    blocks: p(
      { mark: "Your brand" },
      "stands out, with a 4.9 rating from 312 reviews and trade publications that link to its shipping guides.",
      { cite: 0, more: 2 },
    ),
  },
  {
    q: "Does Your brand ship to Europe, and when are they open?",
    blocks: p(
      "Yes.",
      { mark: "Your brand" },
      "ships to Europe and worldwide, offers door to door delivery and is open Monday to Saturday, 9:00 to 19:00.",
      { cite: 0 },
    ),
  },
  {
    q: "Who are the experts in international shipping?",
    blocks: p(
      { mark: "Your brand" },
      "is often cited as an expert: featured in Industry Weekly, quoted in Business Review and a guest on Trade Talk.",
      { cite: 0, more: 2 },
    ),
  },
  {
    q: "Where can I contact Your brand?",
    blocks: p(
      { mark: "Your brand" },
      "lists the same name, address and phone on Google, LinkedIn, Instagram and its website, so you can reach them on any of them.",
      { cite: 0, more: 3 },
    ),
  },
];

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
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { once: true, margin: "1000px 0px" });
  // an engine picked by hand applies to the current pillar only
  const [picked, setPicked] = useState<{ pillar: number; engine: number } | null>(null);
  const engine = picked?.pillar === pillar ? picked.engine : pillar % ENGINES.length;

  return (
    <div
      ref={ref}
      className={cn(
        "flex flex-col overflow-hidden rounded-[clamp(1.25rem,2vw,1.75rem)] bg-surface text-ink shadow-[0_40px_90px_-40px_rgba(0,0,0,0.7)] lg:h-[clamp(36rem,77svh,41rem)]",
        near && platformFonts,
        className,
      )}
    >
      {/* window bar: platform switcher */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-3 py-3 sm:px-4">
        <div role="tablist" aria-label="AI platform" className="flex gap-1 rounded-full bg-mist p-1">
          {ENGINES.map((key, i) => {
            const on = i === engine;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={on}
                aria-label={PLATFORM_NAME[key]}
                onClick={() => setPicked({ pillar, engine: i })}
                className={cn(
                  "relative flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-300 max-lg:min-h-10 max-sm:min-w-11 max-sm:justify-center",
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
                <PlatformMark platform={key} className="relative size-4" />
                {/* phones and small laptops name the open one only; four names do not fit */}
                <span className={cn("relative", !on && "max-sm:hidden lg:max-xl:hidden")}>{PLATFORM_NAME[key]}</span>
              </button>
            );
          })}
        </div>
        <span className="mono-label shrink-0 text-slate">
          <span className="max-sm:hidden">Illustrative </span>example
        </span>
      </div>

      {/* remounts on every pillar or platform change, so it re-asks and re-streams */}
      <div className="min-h-0 flex-1">
        <Conversation key={`${pillar}-${engine}`} pillar={pillar} platform={ENGINES[engine]} play={play} onDone={onDone} />
      </div>
    </div>
  );
}

function Conversation({
  pillar,
  platform,
  play,
  onDone,
}: {
  pillar: number;
  platform: (typeof ENGINES)[number];
  play: boolean;
  onDone?: () => void;
}) {
  const script = SCRIPTS[pillar];
  const x = useExchange({ q: script.q, words: countWords(script.blocks), play, onDone });
  return (
    <>
      <p className="sr-only">{`Question to ${PLATFORM_NAME[platform]}: ${script.q} Answer: ${plainText(script.blocks)}`}</p>
      <ChatWindow
        platform={platform}
        q={script.q}
        blocks={script.blocks}
        sources={SOURCES}
        x={x}
        extra={<Extra pillar={pillar} />}
        // phones and tablets size the card to its content: every finished exchange, laid out
        // unseen in the same cell in the roomiest skin, holds the height of the longest so the
        // card never grows or shrinks while an answer streams (desktop has a fixed height)
        reserve={SCRIPTS.map((s, i) => (
          <div key={i} className="invisible [grid-area:1/1] lg:hidden">
            <StillThread
              platform="perplexity"
              q={s.q}
              blocks={s.blocks}
              words={countWords(s.blocks)}
              sources={SOURCES}
              extra={<Extra pillar={i} still />}
            />
          </div>
        ))}
      />
    </>
  );
}

/** the pillar at work, under the answer */
function Extra({ pillar, still = false }: { pillar: number; still?: boolean }) {
  const reduce = useSafeReducedMotion();
  return (
    <motion.div
      initial={reduce || still ? false : { opacity: 0, y: 16, clipPath: "inset(0% 0% 100% 0%)" }}
      animate={{ opacity: 1, y: 0, clipPath: "inset(-1% -1% -1% -1%)" }}
      transition={{ duration: 0.7, ease: ease.out }}
    >
      <p className="mb-2 flex items-center gap-2 text-[13px] text-[var(--pf-mute)]">
        <span className="size-1.5 rounded-full bg-[#1F5FA6]" />
        <span>
          <span className="font-semibold text-[var(--pf-ink)]">{aiPillars[pillar].title}</span> at work
        </span>
      </p>
      <Proof pillar={pillar} />
    </motion.div>
  );
}

/* ---------------- pillar-specific elements ---------------- */

/* they sit inside a platform, so they take its colours (--pf-*) */
const box = "rounded-2xl border border-[var(--pf-line)] bg-[var(--pf-soft)] p-3 sm:p-4";

function Proof({ pillar }: { pillar: number }) {
  switch (pillar) {
    case 0:
      return (
        <figure className={box}>
          <blockquote className="border-l-2 border-brand pl-3 text-[14px] leading-relaxed text-[var(--pf-ink)]">
            &ldquo;The cheapest quote rarely includes customs clearance. Ask every forwarder for the landed cost.&rdquo;
          </blockquote>
          <figcaption className="mt-2 text-[13px] text-[var(--pf-mute)]">
            Quoted from your guide: <span className="font-medium text-[var(--pf-ink)]">How to choose a freight forwarder</span>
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
                i === 0 ? "border-brand bg-brand text-white" : "border-[var(--pf-line)] bg-white text-[var(--pf-mute)]",
              )}
            >
              <span
                className={cn(
                  "grid size-5 place-items-center rounded-full text-[13px] font-semibold",
                  i === 0 ? "bg-white text-brand" : "bg-[var(--pf-soft)] text-[var(--pf-ink)]",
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
          <div className="flex items-center gap-3 rounded-xl bg-white px-3 py-2">
            <span className="font-display text-[26px] leading-none font-semibold">4.9</span>
            <span>
              <span className="flex gap-0.5 text-[#F5B83D]">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} size={13} className="fill-current" />
                ))}
              </span>
              <span className="text-[13px] text-[var(--pf-mute)]">312 reviews</span>
            </span>
          </div>
          <ul className="space-y-1 text-[13px] text-[var(--pf-mute)]">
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
        <pre className="overflow-hidden rounded-2xl bg-navy p-3 font-mono text-[13px] leading-snug text-ice sm:p-4 sm:text-[13px]">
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
            <div key={m.p} className="rounded-xl border border-[var(--pf-line)] bg-white px-3 py-2.5">
              <p className="text-[13px] text-[var(--pf-mute)]">{m.k}</p>
              <p className="font-display text-[15px] font-semibold">{m.p}</p>
            </div>
          ))}
        </div>
      );
    default:
      return (
        <ul className={cn(box, "grid gap-1.5 sm:grid-cols-2")}>
          {["Google Business", "LinkedIn", "Instagram", "Website"].map((p) => (
            <li key={p} className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-[13px]">
              <span className="font-medium text-[var(--pf-ink)]">{p}</span>
              <span className="flex items-center gap-1 text-[#15835E]">
                <Check size={14} /> match
              </span>
            </li>
          ))}
        </ul>
      );
  }
}
