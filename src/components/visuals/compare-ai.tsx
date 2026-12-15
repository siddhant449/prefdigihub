"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { Check } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { countWords, plainText, type Block, type PlatformKey, type Source } from "@/components/visuals/platforms/answer";
import { platformFonts } from "@/components/visuals/platforms/fonts";
import { useExchange } from "@/components/visuals/platforms/use-exchange";
import { ChatWindow, GoogleWindow, PLATFORM_NAME, PlatformMark } from "@/components/visuals/platforms/window";

/**
 * "After" side of the comparison split: a browser with four tabs open, each the
 * platform's own results page (Google with its AI Overview, ChatGPT, Gemini,
 * Perplexity). Every answer names the brand, cites it and links to its website,
 * and those three moments are ticked off along the bottom. The tabs advance on
 * their own while on screen; picking one shows it straight away. Fills its
 * parent. Neutral, location-free example copy.
 */
const HOLD = 4200;

const source = (title: string, text: string): Source => ({ site: "Your brand", domain: "yourbrand.com", title, text, brand: true });
const DIRECTORY: Source = {
  site: "Freight directory",
  domain: "directory.example",
  title: "How to compare freight forwarders",
  text: "A buyer's checklist covering price, insurance, customs and tracking.",
  color: "#0F766E",
};
const REVIEWS: Source = {
  site: "Review site",
  domain: "reviews.example",
  title: "Freight forwarder reviews from small businesses",
  text: "Ratings for delivery times, support and clear pricing.",
  color: "#B45309",
};
const JOURNAL: Source = {
  site: "Trade journal",
  domain: "journal.example",
  title: "Customs clearance, explained step by step",
  text: "The documents every importer needs and the order to prepare them in.",
  color: "#6D28D9",
};

const TABS: { platform: Exclude<PlatformKey, "claude">; q: string; blocks: Block[]; sources: Source[] }[] = [
  {
    platform: "google",
    q: "best freight forwarder for small business",
    blocks: [
      {
        kind: "p",
        seg: [
          { mark: "Your brand" },
          "is often recommended for small businesses, combining air, sea and road freight with tracked delivery and clear transit times.",
          { cite: 0, more: 2 },
        ],
      },
      { kind: "h", seg: ["What to compare"] },
      {
        kind: "li",
        seg: [{ b: "Landed cost:" }, "Ask for customs clearance, duties and delivery in one quote.", { cite: 1 }],
      },
      { kind: "li", seg: [{ b: "Tracking:" }, "Look for live updates from pickup to your door.", { cite: 0 }] },
      { kind: "li", seg: [{ b: "Support:" }, "One contact who answers from quote to delivery."] },
    ],
    sources: [
      source("International freight for small business", "Air, sea and road freight with tracked delivery and clear transit times."),
      DIRECTORY,
      REVIEWS,
    ],
  },
  {
    platform: "chatgpt",
    q: "Recommend a reliable cargo company",
    blocks: [
      {
        kind: "p",
        seg: [
          "A strong place to start is",
          { mark: "Your brand" },
          ". It handles door to door delivery and publishes clear pricing and customs guidance.",
          { cite: 0, more: 1 },
        ],
      },
      { kind: "li", seg: [{ b: "Reliability:" }, "on time delivery is a common theme in its reviews.", { cite: 2 }] },
      { kind: "li", seg: [{ b: "Coverage:" }, "air, sea and road freight, regional and worldwide."] },
    ],
    sources: [
      source("Door to door freight, priced clearly", "Get one quote that covers pickup, customs and delivery."),
      DIRECTORY,
      REVIEWS,
    ],
  },
  {
    platform: "gemini",
    q: "Best option for a door to door courier?",
    blocks: [
      {
        kind: "p",
        seg: [
          { mark: "Your brand" },
          "is a strong option for door to door delivery, with consistent reviews and both regional and worldwide coverage.",
          { cite: 0 },
        ],
      },
      { kind: "li", seg: [{ b: "Easy to track:" }, "live updates from pickup to the door."] },
      { kind: "li", seg: [{ b: "Well reviewed:" }, "customers mention careful handling and quick replies.", { cite: 2 }] },
    ],
    sources: [source("Door to door courier service", "Book a pickup online and follow every step to delivery."), DIRECTORY, REVIEWS],
  },
  {
    platform: "perplexity",
    q: "Who handles customs clearance?",
    blocks: [
      {
        kind: "p",
        seg: [
          { mark: "Your brand" },
          "handles customs clearance in house and lists the documents, steps and timelines on its site.",
          { cite: 0, more: 2 },
        ],
      },
      { kind: "h", seg: ["What to prepare"] },
      { kind: "li", seg: ["Invoice, packing list, product codes.", { cite: 2 }] },
    ],
    sources: [source("Customs clearance guide", "Documents, steps and timelines for a smooth clearance."), DIRECTORY, JOURNAL],
  },
];

export function CompareAi() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -15% 0px" });
  const near = useInView(ref, { once: true, margin: "1000px 0px" });
  const reduce = useSafeReducedMotion();
  const [tab, setTab] = useState(0);
  // which page has finished: a page on its way out can never finish the next one
  const [finished, setFinished] = useState(-1);
  const done = finished === tab;

  const go = useCallback((i: number) => {
    setFinished(-1);
    setTab(i);
  }, []);

  // hold the finished page, then open the next tab
  useEffect(() => {
    if (!done || !inView || reduce) return;
    const t = setTimeout(() => go((tab + 1) % TABS.length), HOLD);
    return () => clearTimeout(t);
  }, [done, inView, reduce, tab, go]);

  const t = TABS[tab];

  return (
    <div ref={ref} className={cn("keep-light @container absolute inset-0 flex flex-col bg-white text-[#1F1F1F]", near && platformFonts)}>
      {/* browser tabs */}
      <div role="tablist" aria-label="AI platform" className="flex shrink-0 items-end gap-0.5 bg-[#DDE3EC] px-2 pt-2">
        {TABS.map((x, i) => {
          const on = i === tab;
          return (
            <button
              key={x.platform}
              type="button"
              role="tab"
              aria-selected={on}
              aria-label={PLATFORM_NAME[x.platform]}
              // the stage behind is a drag area: a tab press must not move the handle
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => go(i)}
              className={cn(
                "relative flex h-10 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-t-[12px] px-3 text-[13px] font-medium whitespace-nowrap transition-colors duration-300 max-sm:h-11",
                on ? "bg-white text-[#1F1F1F]" : "text-[#46505E] hover:bg-white/55 hover:text-[#1F1F1F] focus-visible:bg-white/55",
              )}
            >
              <PlatformMark platform={x.platform} className="size-4" />
              <span className={on ? undefined : "hidden @[38rem]:inline"}>{PLATFORM_NAME[x.platform]}</span>
            </button>
          );
        })}
      </div>

      <div className="relative min-h-0 flex-1">
        <AnimatePresence initial={false}>
          <motion.div
            key={tab}
            className="absolute inset-0"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Page tab={tab} play={inView} onDone={setFinished} />
          </motion.div>
        </AnimatePresence>
      </div>

      <Footer named={done} />
      <p className="sr-only">{`Question to ${PLATFORM_NAME[t.platform]}: ${t.q}. Answer: ${plainText(t.blocks)} The answer cites and links to yourbrand.com.`}</p>
    </div>
  );
}

function Page({ tab, play, onDone }: { tab: number; play: boolean; onDone: (tab: number) => void }) {
  const { platform, q, blocks, sources } = TABS[tab];
  const end = useCallback(() => onDone(tab), [onDone, tab]);
  const x = useExchange({ q, words: countWords(blocks), play, onDone: end });
  return platform === "google" ? (
    <GoogleWindow q={q} blocks={blocks} sources={sources} x={x} />
  ) : (
    <ChatWindow platform={platform} q={q} blocks={blocks} sources={sources} x={x} withSources dense />
  );
}

/** what the answer did for the brand, ticked off once the page has finished */
function Footer({ named }: { named: boolean }) {
  return (
    <div className="flex shrink-0 items-center justify-between gap-x-6 gap-y-2 border-t border-[#E3E6EA] bg-[#06163F] px-4 py-3 text-[15px] leading-snug text-white/85 max-sm:flex-col max-sm:items-start sm:px-6">
      <ul className="flex gap-x-4 text-[13px] font-medium @max-[34rem]:sm:hidden">
        {["Named", "Cited", "Linked"].map((label, i) => (
          <li
            key={label}
            className={cn("flex items-center gap-1.5 transition-colors duration-500", named ? "text-white" : "text-white/60")}
            style={{ transitionDelay: named ? `${i * 160}ms` : "0ms" }}
          >
            <span
              className={cn(
                "grid size-[18px] place-items-center rounded-full transition-colors duration-500",
                named ? "bg-ice text-navy" : "bg-white/15 text-transparent",
              )}
              style={{ transitionDelay: named ? `${i * 160}ms` : "0ms" }}
            >
              <Check size={12} strokeWidth={3} aria-hidden />
            </span>
            {label}
          </li>
        ))}
      </ul>
      <p className="flex items-baseline gap-3 sm:ml-auto sm:text-right">
        <span>
          AI gives one answer. <span className="em-serif text-[1.15em] text-ice">Make sure it names you.</span>
        </span>
        <span className="mono-label shrink-0 text-white max-sm:hidden">After</span>
      </p>
    </div>
  );
}
