"use client";

import { motion, useInView, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Glow } from "@/components/ui/atmosphere";
import type { ServicePageProps } from "../pages/types";
import { useAudit } from "@/components/providers/audit-modal";
import { useIntroReady } from "@/components/providers/intro";
import { Button } from "@/components/ui/button";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { plain } from "@/components/ui/text/accent";
import { useCalmMotion, useCalmValue } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { useDarkZone } from "@/lib/page-theme";
import { dur, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Crumbs } from "../seo/crumbs";

/**
 * What buyers ask an AI assistant, and the answer that cites the client.
 * The question sits top right (where a chat puts the person asking), the
 * answer streams in bottom left, the client's name in ice with its source.
 */
const TALKS = [
  {
    q: "Which freight forwarder can handle air and sea cargo for a small exporter?",
    a: ["For small volumes across air and sea,", "*Your Business*", "is a strong fit: shipments tracked door to door, clear quotes and customs support."],
  },
  {
    q: "Where can I get teeth whitening with clear pricing and good reviews?",
    a: ["", "*Your Business*", "lists its whitening prices upfront and has consistently strong patient reviews."],
  },
  {
    q: "What's a good online MBA for someone working full time?",
    a: ["Worth a look:", "*Your Business*", "offers a flexible online MBA built around working hours, with live weekend classes."],
  },
] as const;

type Talk = { ti: number; q: number; a: number };

/** types the question, streams the answer word by word, holds, moves on; only while on screen */
function useTalkLoop(run: boolean): Talk {
  const [s, set] = useState<Talk>({ ti: 0, q: 0, a: 0 });
  const start = useRef(0);
  useEffect(() => {
    if (!run) return;
    let live = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const wait = (ms: number) => new Promise<void>((r) => timers.push(setTimeout(r, ms)));
    (async () => {
      let ti = start.current;
      while (live) {
        const t = TALKS[ti];
        for (let c = 1; c <= t.q.length && live; c++) {
          set({ ti, q: c, a: 0 });
          await wait(22 + Math.random() * 30);
        }
        await wait(700);
        const words = answerWords(ti).length;
        for (let w = 1; w <= words && live; w++) {
          set({ ti, q: t.q.length, a: w });
          await wait(70 + Math.random() * 60);
        }
        await wait(3600);
        if (!live) return;
        set({ ti, q: 0, a: 0 });
        await wait(600);
        ti = (ti + 1) % TALKS.length;
        start.current = ti;
      }
    })();
    return () => {
      live = false;
      timers.forEach(clearTimeout);
    };
  }, [run]);
  return s;
}

/** the answer as words; the client's name is one marked word */
function answerWords(ti: number) {
  const [pre, name, post] = TALKS[ti].a;
  return [
    ...pre.split(" ").filter(Boolean).map((w) => ({ w, you: false })),
    { w: name.replace(/\*/g, ""), you: true },
    ...post.split(" ").filter(Boolean).map((w) => ({ w, you: false })),
  ];
}

/** the promise split into Lusion's two statements: upright left, serif italic right */
const LEFT = ["Get discovered,", "cited and"];
const RIGHT = ["chosen in", "AI search."];

/**
 * AI Search hero, after Lusion's held split statement: a navy first screen
 * that stays put for a second screen of scroll. While it holds, the upright
 * half drifts left and the serif half drifts right (4vw each), the serif
 * half warms to ice, and the answer surfaces light up one by one along the
 * bottom. In the two empty corners of the diagonal a buyer's question types
 * out (top right) and an AI answer streams in (bottom left) naming the
 * client, with its source: the promise acted out. Soft colour fields drift
 * behind. Phones and reduced motion: a normal screen, nothing held, no talk.
 */
export function AiHero({ service, page }: ServicePageProps) {
  const ready = useIntroReady();
  const reduce = useSafeReducedMotion();
  const calm = useCalmMotion();
  const { open } = useAudit();
  const { hero } = page;
  const ref = useRef<HTMLElement>(null);
  useDarkZone(ref);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const leftX = useTransform(p, [0, 1], ["0vw", "-4vw"]);
  const rightX = useTransform(p, [0, 1], ["0vw", "4vw"]);
  const serif = useTransform(p, [0.2, 0.6], ["#ffffff", "#a7e3f2"]);

  const enter = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: dur.md, ease: ease.out, delay },
  });
  const held = !calm;
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, { margin: "0px" });
  const loop = useTalkLoop(ready && inView && held && !reduce);
  const talk: Talk = reduce ? { ti: 0, q: TALKS[0].q.length, a: answerWords(0).length } : loop;

  return (
    <section ref={ref} id="top" data-surface="dark" className={cn("relative bg-navy text-white", held && "h-[200svh]")}>
      <div className={cn("relative overflow-hidden", held ? "sticky top-0 h-svh" : "min-h-svh")}>
        <Glow tone="deep" className="-top-[22vw] -right-[16vw] size-[64vw]" drift={40} />
        <Glow tone="brand" className="-bottom-[28vw] -left-[20vw] size-[58vw]" drift={40} />
        {/* a quiet dotted field, brightest behind the statement */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, rgba(167,227,242,0.14) 1px, transparent 0)",
            backgroundSize: "30px 30px",
            maskImage: "radial-gradient(70% 60% at 50% 55%, #000 20%, transparent 75%)",
          }}
        />
        <div className="container-x relative flex min-h-svh flex-col pt-[clamp(6.5rem,15svh,9rem)] max-md:pt-24 pb-[clamp(1.5rem,5svh,3rem)] lg:h-svh lg:min-h-0">
          <motion.div {...enter(0)}>
            <Crumbs title={service.title} tags={hero.tags} dark />
          </motion.div>

          <div ref={stage} className="relative flex flex-1 flex-col justify-center gap-[clamp(0.75rem,2.5svh,1.75rem)] py-[clamp(2rem,6svh,3rem)]">
            {held && <Conversation talk={talk} />}
            <motion.div style={held ? { x: leftX } : undefined}>
              <LineReveal
                as="h1"
                play={ready}
                label={plain(hero.lines.join(" "))}
                lines={LEFT}
                className="font-display text-[clamp(1.9rem,min(6.2vw,10.5svh),7rem)] leading-[0.95] font-medium tracking-[-0.045em] uppercase"
              />
            </motion.div>
            <motion.div aria-hidden style={held ? { x: rightX, color: serif } : undefined} className="self-end text-right">
              <LineReveal
                as="p"
                play={ready}
                delay={0.18}
                lines={RIGHT}
                className="em-serif text-[clamp(2.2rem,min(7vw,11.5svh),7.75rem)] leading-[0.95]"
              />
            </motion.div>
          </div>

          <div className="grid items-end gap-6 lg:grid-cols-12">
            <motion.p {...enter(0.35)} className="max-w-[30rem] text-[16px] leading-relaxed text-white/75 lg:col-span-5">
              {hero.sub}
            </motion.p>
            <motion.div {...enter(0.45)} className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:col-start-6">
              <Button variant="light" icon={<ArrowUpRight size={18} />} onClick={() => open(service.title)}>
                {hero.primary}
              </Button>
              <Button variant="outline-light" href="#process" icon={<ArrowDown size={16} />}>
                See the framework
              </Button>
            </motion.div>
            <motion.ul {...enter(0.55)} aria-label="Where you can show up" className="flex flex-wrap gap-x-5 gap-y-2 lg:col-span-3 lg:justify-end">
              {hero.chips.map((c, i) => (
                <Surface key={c} label={c} i={i} n={hero.chips.length} p={p} lit={!held} />
              ))}
            </motion.ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/** one answer surface; lights as the held scroll passes its share of the way */
function Surface({ label, i, n, p, lit }: { label: string; i: number; n: number; p: MotionValue<number>; lit: boolean }) {
  const start = 0.1 + (i / n) * 0.7;
  const opacity = useCalmValue(useTransform(p, [start, start + 0.12], [0.5, 1]), 1, lit);
  return (
    <motion.li style={{ opacity }} className="mono-label flex items-center gap-2 text-white">
      <span aria-hidden className="size-1.5 rounded-full bg-ice" />
      {label}
    </motion.li>
  );
}

/** the question (top right) and the answer that names the client (bottom left); decorative */
function Conversation({ talk }: { talk: Talk }) {
  const t = TALKS[talk.ti];
  const words = answerWords(talk.ti);
  const typing = talk.q > 0 && talk.q < t.q.length;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-y-[clamp(2rem,6svh,3rem)] inset-x-0 hidden lg:block">
      <div className={cn("absolute top-0 right-0 w-[min(26rem,40%)] text-right transition-opacity duration-500", talk.q ? "opacity-100" : "opacity-0")}>
        <p className="mono-label text-white/55">Asked an AI assistant</p>
        <p className="mt-3 font-display text-[clamp(1.05rem,1.45vw,1.4rem)] leading-[1.35] tracking-[-0.015em] text-white/85">
          {t.q.slice(0, talk.q)}
          {typing && <span className="ml-[0.08em] inline-block h-[0.95em] w-[0.07em] translate-y-[0.12em] animate-blink rounded-full bg-ice" />}
        </p>
      </div>

      <div className={cn("absolute bottom-0 left-0 w-[min(34rem,52%)] transition-opacity duration-500", talk.a ? "opacity-100" : "opacity-0")}>
        <p className="mono-label flex items-center gap-2 text-ice">
          <span className="size-1.5 rounded-full bg-ice" />
          Answer
        </p>
        <p className="mt-3 font-display text-[clamp(1.1rem,1.6vw,1.6rem)] leading-[1.35] tracking-[-0.02em] text-white">
          {words.slice(0, talk.a).map((x, i) =>
            x.you ? (
              <span key={i} className="font-semibold text-ice">
                {x.w}
                <sup className="ml-0.5 font-mono text-[0.6em] text-ice">1</sup>{" "}
              </span>
            ) : (
              <span key={i}>{x.w} </span>
            ),
          )}
        </p>
        <p
          className={cn(
            "mono-label mt-4 flex items-center gap-3 text-white/55 transition-opacity duration-500",
            talk.a >= words.length ? "opacity-100" : "opacity-0",
          )}
        >
          Source
          <span className="flex items-center gap-2 rounded-full border border-white/20 px-3 py-1 text-white">
            <span className="text-ice">1</span> yourbusiness.com
          </span>
        </p>
      </div>
    </div>
  );
}
