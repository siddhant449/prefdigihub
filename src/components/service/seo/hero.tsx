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
 * What real customers type, across the industries we work with. The stem is
 * typed into the field; the suggestions complete it the way search engines
 * suggest them, the typed part regular and the completion bold.
 */
const QUERIES = [
  { stem: "teeth whitening", rest: ["cost", "clinic reviews", "before and after"] },
  { stem: "running shoes for", rest: ["flat feet", "beginners", "trail and road"] },
  { stem: "freight forwarder for", rest: ["small exporters", "ecommerce brands", "air and sea cargo"] },
  { stem: "online mba for", rest: ["working professionals", "career switchers", "finance"] },
] as const;

type Loop = { qi: number; text: string; open: boolean; hi: number };

/** types, suggests, highlights one completion, clears, moves on; only while on screen */
function useQueryLoop(run: boolean): Loop {
  const [s, set] = useState<Loop>({ qi: 0, text: "", open: false, hi: -1 });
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
          set({ qi, text: q.stem.slice(0, c), open: c >= 2, hi: -1 });
          await wait(55 + Math.random() * 75);
        }
        await wait(700);
        const pick = qi % 3;
        for (let h = 0; h <= pick && live; h++) {
          set((v) => ({ ...v, hi: h }));
          await wait(h === pick ? 1700 : 420);
        }
        for (let c = q.stem.length - 1; c >= 0 && live; c--) {
          set((v) => ({ ...v, text: q.stem.slice(0, c), open: c >= 2, hi: -1 }));
          await wait(24);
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
 * field types real queries; the suggestions beneath it complete the typed
 * prefix live, the completion set bold, one is picked, the field clears and
 * the next query begins. Soft brand colour fields drift behind; the promise and actions sit
 * in the row beneath. Sized by the screen height so the whole hero fits the
 * first view. Reduced motion: one query, its suggestions shown, still.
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
  const s: Loop = reduce ? { qi: 0, text: QUERIES[0].stem, open: true, hi: -1 } : loop;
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
            className="overflow-hidden rounded-[clamp(1.75rem,3.4vw,3rem)] border border-line bg-surface shadow-soft"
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

            <ul className={cn("transition-opacity duration-300", s.open ? "opacity-100" : "opacity-0")}>
              <li className="mx-[clamp(1.25rem,2.8vw,2.75rem)] h-px bg-line" />
              {q.rest.map((r, i) => (
                <li
                  key={i}
                  className={cn(
                    "flex h-[clamp(2.6rem,6.2svh,3.6rem)] items-center gap-[clamp(0.9rem,2vw,1.75rem)] px-[clamp(1.25rem,2.8vw,2.75rem)] transition-colors duration-300",
                    s.hi === i ? "bg-mist" : "bg-transparent",
                    i === q.rest.length - 1 && "mb-[clamp(0.5rem,1.4svh,1rem)]",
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
            </ul>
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
