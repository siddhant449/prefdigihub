"use client";

import { motion, useInView, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ServicePageProps } from "../pages/types";
import { useAudit } from "@/components/providers/audit-modal";
import { useIntroReady } from "@/components/providers/intro";
import { Button } from "@/components/ui/button";
import { Glow } from "@/components/ui/atmosphere";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { dur, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Heading } from "../parts";
import { Crumbs } from "./crumbs";

/**
 * What real customers search for, across the industries we work with. The
 * stem is typed; the suggestions complete it the way search engines do (typed
 * part regular, completion bold). One is picked, the results come in, and the
 * client's own site climbs from third to first: the promise of the page.
 * The other results are generic stand-ins, not real sites.
 */
const QUERIES = [
  {
    stem: "freight forwarding",
    rest: ["company", "rates", "for ecommerce"],
    others: [
      { site: "freightdirectory.com", title: "Top 20 freight forwarders, compared" },
      { site: "cargomarket.com", title: "Get quotes from freight forwarders" },
    ],
    you: "Air, sea and road freight, tracked door to door",
  },
  {
    stem: "teeth whitening",
    rest: ["clinic", "cost", "at home"],
    others: [
      { site: "dentalfinder.com", title: "Compare dental clinics and reviews" },
      { site: "healthguide.com", title: "Teeth whitening: costs and how it works" },
    ],
    you: "Professional teeth whitening, booked in two minutes",
  },
  {
    stem: "running shoes for",
    rest: ["flat feet", "beginners", "trail and road"],
    others: [
      { site: "shoereviews.com", title: "The 12 best running shoes for flat feet" },
      { site: "megamarket.com", title: "Running shoes: thousands of styles" },
    ],
    you: "Running shoes fitted for flat feet, free returns",
  },
  {
    stem: "online mba",
    rest: ["programs", "fees", "for working professionals"],
    others: [
      { site: "coursecompare.com", title: "Compare online MBA programs and fees" },
      { site: "edureview.com", title: "Is an online MBA worth it?" },
    ],
    you: "A flexible online MBA, built around your job",
  },
] as const;

/** the suggestion each query picks */
const PICK = 0;

type Mode = "closed" | "suggest" | "results";
type Loop = { qi: number; text: string; mode: Mode; hi: number; top: boolean };

const full = (qi: number) => `${QUERIES[qi].stem} ${QUERIES[qi].rest[PICK]}`;

/** types, suggests, picks, shows results where the client climbs to first, clears; only while on screen */
function useQueryLoop(run: boolean): Loop {
  const [s, set] = useState<Loop>({ qi: 0, text: "", mode: "closed", hi: -1, top: false });
  const start = useRef(0);

  useEffect(() => {
    if (!run) return;
    let live = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const wait = (ms: number) => new Promise<void>((r) => timers.push(setTimeout(r, ms)));
    (async () => {
      let qi = start.current;
      while (live) {
        const q = QUERIES[qi];
        for (let c = 1; c <= q.stem.length && live; c++) {
          set({ qi, text: q.stem.slice(0, c), mode: c >= 2 ? "suggest" : "closed", hi: -1, top: false });
          await wait(55 + Math.random() * 75);
        }
        await wait(650);
        if (!live) return;
        set((v) => ({ ...v, hi: PICK }));
        await wait(900);
        if (!live) return;
        // enter: the field takes the full query and the results come in, the client third
        set((v) => ({ ...v, text: full(qi), mode: "results", hi: -1, top: false }));
        await wait(1100);
        if (!live) return;
        set((v) => ({ ...v, top: true }));
        await wait(2800);
        const t = full(qi);
        for (let c = t.length - 1; c >= 0 && live; c--) {
          set((v) => ({ ...v, text: t.slice(0, c), mode: "closed" }));
          await wait(20);
        }
        await wait(420);
        qi = (qi + 1) % QUERIES.length;
        start.current = qi;
      }
    })();
    return () => {
      live = false;
      timers.forEach(clearTimeout);
    };
  }, [run]);

  return s;
}

/**
 * SEO hero: the page opens on what the customer does. An oversized search
 * field types real queries; the suggestions beneath complete the typed prefix
 * live, one is picked, and the results come in with the client's site third;
 * it climbs to first and lights up, then the next query begins. Soft brand
 * colour fields drift behind; the promise and actions sit in the row beneath.
 * Sized by the screen height so the whole hero fits the first view.
 * Reduced motion: one query's results, the client already first.
 */
export function SeoHero({ service, page }: ServicePageProps) {
  const ready = useIntroReady();
  const reduce = useSafeReducedMotion();
  const calm = useCalmMotion();
  const { open } = useAudit();
  const { hero } = page;
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, { margin: "0px" });

  const loop = useQueryLoop(ready && inView && !reduce);
  const s: Loop = reduce ? { qi: 0, text: full(0), mode: "results", hi: -1, top: true } : loop;
  const q = QUERIES[s.qi];

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const sink = useTransform(scrollYProgress, [0, 1], [0, -90]);

  const enter = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: dur.md, ease: ease.out, delay },
  });

  return (
    <section ref={ref} id="top" className="relative overflow-hidden bg-mist pt-[clamp(6.5rem,15svh,9rem)] text-ink">
      <Glow tone="ice" className="-top-[18vw] -right-[12vw] size-[62vw]" />
      <Glow tone="brand" className="top-[20%] -left-[22vw] size-[48vw]" drift={60} />

      <div className="relative container-x">
        <motion.div {...enter(0)}>
          <Crumbs title={service.title} tags={hero.tags} />
        </motion.div>

        {/* the search stage (decorative; the H1 carries the meaning). Its rows keep
            their height while hidden, so nothing below moves. */}
        <motion.div
          ref={stage}
          aria-hidden
          style={calm ? undefined : { y: sink }}
          className="relative mt-[clamp(1.5rem,4svh,2.5rem)]"
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 30, scale: 0.98 }}
            animate={ready ? { opacity: 1, y: 0, scale: 1 } : undefined}
            transition={{ duration: dur.lg, ease: ease.out, delay: 0.12 }}
            className="overflow-hidden rounded-[clamp(1.75rem,3.4vw,3rem)] border border-line bg-surface shadow-soft [--row:clamp(2.6rem,6.2svh,3.6rem)]"
          >
            <div className="flex h-[clamp(4.25rem,12svh,7.5rem)] items-center gap-[clamp(0.9rem,2vw,1.75rem)] px-[clamp(1.25rem,2.8vw,2.75rem)]">
              <Search className="size-[clamp(1.4rem,2.6vw,2.4rem)] shrink-0 text-slate" strokeWidth={1.6} />
              <p className="min-w-0 flex-1 truncate py-[0.14em] font-display text-[clamp(1.35rem,min(4.4vw,8svh),4.75rem)] leading-[1.1] font-medium tracking-[-0.045em]">
                {s.text}
                <span className="ml-[0.06em] inline-block h-[0.86em] w-[0.06em] translate-y-[0.1em] animate-blink rounded-full bg-brand" />
              </p>
              <span className="grid size-[clamp(2.75rem,6.5svh,4.25rem)] shrink-0 place-items-center rounded-full bg-brand text-white">
                <ArrowUpRight className="size-[45%]" strokeWidth={1.8} />
              </span>
            </div>

            <div className="relative">
              <div className="mx-[clamp(1.25rem,2.8vw,2.75rem)] h-px bg-line" />
              <motion.ul
                key={s.mode === "results" ? `r${s.qi}` : "s"}
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: s.mode === "closed" ? 0 : 1 }}
                transition={{ duration: 0.3 }}
                className="mb-[clamp(0.5rem,1.4svh,1rem)]"
              >
                {s.mode === "results"
                  ? (s.top ? (["you", 0, 1] as const) : ([0, 1, "you"] as const)).map((id, i) => (
                      <ResultRow key={id} id={id} q={q} rank={i + 1} first={i === 0 && id === "you"} reduce={reduce} />
                    ))
                  : q.rest.map((r, i) => (
                      <li
                        key={i}
                        className={cn(
                          "flex h-[var(--row)] items-center gap-[clamp(0.9rem,2vw,1.75rem)] px-[clamp(1.25rem,2.8vw,2.75rem)] transition-colors duration-300",
                          s.hi === i ? "bg-mist" : "bg-transparent",
                        )}
                      >
                        <Search className="size-[clamp(1rem,1.5vw,1.35rem)] shrink-0 text-slate/70" strokeWidth={1.8} />
                        <span className="min-w-0 truncate font-display text-[clamp(1.05rem,min(1.9vw,3.4svh),1.75rem)] tracking-[-0.02em]">
                          <span className="text-slate">{s.text}</span>
                          <span className="font-semibold text-ink">
                            {q.stem.slice(s.text.length)} {r}
                          </span>
                        </span>
                        <span
                          className={cn(
                            "mono-label ml-auto hidden shrink-0 text-brand transition-opacity duration-300 sm:block",
                            s.hi === i ? "opacity-100" : "opacity-0",
                          )}
                        >
                          Enter
                        </span>
                      </li>
                    ))}
              </motion.ul>
            </div>
          </motion.div>
        </motion.div>

        <div className="relative mt-[clamp(1.75rem,5svh,3rem)] grid items-end gap-x-8 gap-y-6 pb-[clamp(2.5rem,7svh,4.5rem)] lg:grid-cols-12">
          <Heading
            as="h1"
            play={ready}
            lines={hero.lines}
            className="text-[clamp(2.1rem,min(3.6vw,6.2svh),4rem)] leading-[1] tracking-[-0.045em] lg:col-span-7"
          />
          <div className="lg:col-span-5 lg:col-start-8">
            <motion.p {...enter(0.3)} className="max-w-[28rem] text-[16px] leading-relaxed text-slate">
              {hero.sub}
            </motion.p>
            <motion.div {...enter(0.42)} className="mt-6 flex flex-wrap items-center gap-3">
              <Button variant="primary" icon={<ArrowUpRight size={18} />} onClick={() => open(service.title)}>
                {hero.primary}
              </Button>
              <Button variant="outline" href="#process" icon={<ArrowDown size={16} />}>
                See the process
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** one search result; the client's own row is lit and labelled when it reaches the top */
function ResultRow({
  id,
  q,
  rank,
  first,
  reduce,
}: {
  id: "you" | 0 | 1;
  q: (typeof QUERIES)[number];
  rank: number;
  first: boolean;
  reduce: boolean;
}) {
  const you = id === "you";
  const r = you ? { site: "yourbusiness.com", title: q.you } : q.others[id];
  return (
    <motion.li
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ layout: { duration: 0.9, ease: [0.76, 0, 0.24, 1] }, default: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } }}
      className={cn(
        "relative flex h-[var(--row)] items-center gap-[clamp(0.9rem,2vw,1.75rem)] px-[clamp(1.25rem,2.8vw,2.75rem)] transition-colors duration-700",
        first ? "bg-brand/10 night:bg-brand/25" : "bg-transparent",
      )}
    >
      <span className={cn("mono-label w-5 shrink-0 tabular-nums", first ? "text-brand" : "text-slate/70")}>{rank}</span>
      <span
        className={cn(
          "grid size-[clamp(1.4rem,2vw,1.9rem)] shrink-0 place-items-center rounded-full font-display text-[13px] font-semibold uppercase",
          you ? "bg-brand text-white" : "bg-mist text-slate",
        )}
      >
        {r.site[0]}
      </span>
      <span className="hidden w-[clamp(10rem,16vw,15rem)] shrink-0 truncate font-mono text-[13px] text-slate md:block">{r.site}</span>
      <span
        className={cn(
          "min-w-0 truncate font-display text-[clamp(1.05rem,min(1.9vw,3.4svh),1.75rem)] tracking-[-0.02em]",
          you ? "font-semibold text-brand" : "text-ink",
        )}
      >
        {r.title}
      </span>
      <span
        className={cn(
          "mono-label ml-auto hidden shrink-0 items-center gap-2 text-brand transition-opacity duration-500 sm:flex",
          first ? "opacity-100" : "opacity-0",
        )}
      >
        <span className="size-1.5 rounded-full bg-brand" />
        No. 1
      </span>
    </motion.li>
  );
}
