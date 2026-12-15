"use client";

import { motion, useInView } from "motion/react";
import { Check, Eye, MousePointer2, Send, TrendingUp } from "lucide-react";
import { useRef, type ReactNode } from "react";
import type { ServicePageProps } from "../pages/types";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { cn } from "@/lib/utils";
import { Heading, Rise, pad2 } from "../parts";
import { Glow } from "@/components/ui/atmosphere";

/** seconds per loop of every card's little scene */
const LOOP = 5;

/**
 * 05 What we report: the centered heading, then one card per measure, each
 * with a small live scene of what that measure looks like in search.
 *  - Rankings: your result climbs from third to first.
 *  - Clicks: results get seen, then yours is the one clicked.
 *  - Leads: an organic visitor fills the enquiry form and sends it.
 *  - Growth: a trend line draws itself upward (no numbers).
 * Scenes loop on their own while on screen; nothing follows the scroll.
 * Reduced motion: each scene in its finished state.
 */
export function SeoFocus({ page }: ServicePageProps) {
  const f = page.focus;
  const row = useRef<HTMLUListElement>(null);
  const inView = useInView(row, { margin: "0px 0px -10% 0px" });
  const reduce = useSafeReducedMotion();
  if (!f) return null;
  const play = inView && !reduce;
  const scenes = [RankScene, ClickScene, LeadScene, GrowthScene];

  return (
    <section className="relative overflow-clip bg-mist py-[clamp(4rem,11svh,7rem)] max-md:py-12 text-ink">
      <Glow tone="ice" className="top-[18%] left-1/2 size-[70vw] -translate-x-1/2" drift={60} />
      <Glow tone="brand" className="-bottom-[30vw] -left-[20vw] size-[46vw]" drift={40} breathe={false} />
      <div className="relative container-x">
        <div className="flex flex-col items-center text-center">
          <Rise>
            <p className="mono-label text-slate">
              <span className="text-brand">05</span>&nbsp;&nbsp;{f.label}
            </p>
          </Rise>
          <Heading lines={f.lines} className="mt-5 text-[clamp(2rem,min(3.6vw,6.5svh),3.9rem)] leading-[1.05] tracking-[-0.035em]" />
          {f.body && (
            <Rise delay={0.15}>
              <p className="mx-auto mt-5 max-w-[36rem] text-[17px] leading-relaxed max-md:text-[16px] text-slate">{f.body}</p>
            </Rise>
          )}
        </div>

        <ul ref={row} className="mt-[clamp(2.5rem,7svh,4.5rem)] max-md:mt-7 grid gap-[clamp(0.9rem,1.5vw,1.5rem)] sm:grid-cols-2 xl:grid-cols-4 phone-rail">
          {f.items.map((it, i) => {
            const Scene = scenes[i % scenes.length];
            return (
              <motion.li
                key={it.title}
                initial={reduce ? false : { opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -5% 0px" }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.08 * i }}
                className="flex flex-col rounded-[24px] border border-line bg-surface p-3"
              >
                <div className="relative h-[clamp(10.5rem,24svh,13rem)] max-md:h-[10.5rem] overflow-hidden rounded-[18px] border border-line bg-mist">
                  <Scene play={play} />
                </div>
                <div className="px-3 pt-5 pb-3 max-md:px-2 max-md:pt-4 max-md:pb-2">
                  <p className="flex items-baseline gap-3">
                    <span className="mono-label text-[13px] text-brand tabular-nums">{pad2(i + 1)}</span>
                    <span className="font-display text-[clamp(1.4rem,1.8vw,1.9rem)] leading-[1.05] font-medium tracking-[-0.035em]">{it.title}</span>
                  </p>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-slate">{it.text}</p>
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

type SceneProps = { play: boolean };
type Frame = Record<string, number | string>;

/**
 * Keyframes that loop while playing, given as one object per frame (turned
 * into per-property arrays for motion). Not playing: hold the second last
 * frame, the scene's finished state before it resets.
 */
function loop(play: boolean, frames: Frame[], times: number[]) {
  if (!play) return { animate: frames[Math.max(0, frames.length - 2)], transition: { duration: 0 } };
  const animate: Record<string, (number | string)[]> = {};
  for (const key of Object.keys(frames[0])) animate[key] = frames.map((f) => f[key]);
  return { animate, transition: { duration: LOOP, times, repeat: Infinity, ease: "easeInOut" as const } };
}

function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-[13px] font-medium whitespace-nowrap text-brand night:bg-brand/25", className)}>
      {children}
    </span>
  );
}

/** a search result row: rank, favicon letter, site; brand when it is yours */
function Result({ rank, site, mine }: { rank?: ReactNode; site: string; mine?: boolean }) {
  return (
    <div
      className={cn(
        "flex h-9 items-center gap-2.5 rounded-[10px] border px-2.5 text-[13px]",
        mine ? "border-brand/40 bg-[#e9f0f8] font-semibold text-brand night:bg-[#13244a]" : "border-line bg-surface text-slate",
      )}
    >
      {rank}
      <span className={cn("grid size-5 shrink-0 place-items-center rounded-full text-[12px] font-semibold", mine ? "bg-brand text-white" : "bg-line text-slate")}>
        {site[0].toUpperCase()}
      </span>
      <span className="truncate">{site}</span>
    </div>
  );
}

/* 01 Rankings: your result climbs from third to first */
const ROW = 44;
function RankScene({ play }: SceneProps) {
  const T = [0, 0.25, 0.55, 0.9, 1];
  const mine = loop(play, [{ y: ROW * 2 }, { y: ROW * 2 }, { y: 0 }, { y: 0 }, { y: ROW * 2 }], T);
  const first = loop(play, [{ y: 0 }, { y: 0 }, { y: ROW }, { y: ROW }, { y: 0 }], T);
  const second = loop(play, [{ y: ROW }, { y: ROW }, { y: ROW * 2 }, { y: ROW * 2 }, { y: ROW }], T);
  const tag = loop(play, [{ opacity: 0 }, { opacity: 0 }, { opacity: 1 }, { opacity: 1 }, { opacity: 0 }], [0, 0.5, 0.6, 0.9, 1]);
  return (
    <div className="absolute inset-0 p-4">
      <div className="flex gap-2.5">
        <ol aria-hidden className="mono-label flex flex-col text-[13px] text-slate tabular-nums">
          {[1, 2, 3].map((r) => (
            <li key={r} className="grid h-9 place-items-center" style={{ marginBottom: ROW - 36 }}>
              {r}
            </li>
          ))}
        </ol>
        <div className="relative flex-1" style={{ height: ROW * 3 }}>
          <motion.div className="absolute inset-x-0 top-0" {...first}>
            <Result site="industrydirectory.com" />
          </motion.div>
          <motion.div className="absolute inset-x-0 top-0" {...second}>
            <Result site="marketplace.com" />
          </motion.div>
          <motion.div className="absolute inset-x-0 top-0 z-10" {...mine}>
            <Result site="yourbusiness.com" mine />
          </motion.div>
        </div>
      </div>
      <motion.div className="absolute right-4 bottom-3" {...tag}>
        <Tag>
          <TrendingUp size={13} strokeWidth={2.4} /> Moved to No. 1
        </Tag>
      </motion.div>
    </div>
  );
}

/* 02 Clicks: every result gets seen, yours is the one clicked */
function ClickScene({ play }: SceneProps) {
  const sites = ["guide.com", "yourbusiness.com", "reviews.com"];
  const pointer = loop(play, [
    { x: 60, y: 70, scale: 1 },
    { x: 60, y: 70, scale: 1 },
    { x: 0, y: 0, scale: 1 },
    { x: 0, y: 0, scale: 0.85 },
    { x: 0, y: 0, scale: 1 },
    { x: 60, y: 70, scale: 1 },
  ], [0, 0.45, 0.62, 0.68, 0.92, 1]);
  const tag = loop(play, [{ opacity: 0, y: 8 }, { opacity: 0, y: 8 }, { opacity: 1, y: 0 }, { opacity: 1, y: 0 }, { opacity: 0, y: 8 }], [0, 0.68, 0.74, 0.92, 1]);
  return (
    <div className="absolute inset-0 p-4">
      <div className="flex flex-col gap-2">
        {sites.map((s, k) => {
          const mine = k === 1;
          const seen = loop(play, [{ opacity: 0 }, { opacity: 0 }, { opacity: 1 }, { opacity: 1 }, { opacity: 0 }], [0, 0.08 + k * 0.1, 0.14 + k * 0.1, 0.92, 1]);
          return (
            <div key={s} className="relative flex items-center gap-2">
              <div className="flex-1">
                <Result site={s} mine={mine} />
              </div>
              <motion.span aria-hidden className="text-slate" {...seen}>
                <Eye size={15} strokeWidth={1.8} />
              </motion.span>
              {mine && (
                <motion.span aria-hidden className="absolute top-[55%] left-[55%] text-ink" {...pointer}>
                  <MousePointer2 size={20} className="fill-surface" strokeWidth={1.8} />
                </motion.span>
              )}
            </div>
          );
        })}
      </div>
      <motion.div className="absolute right-4 bottom-3" {...tag}>
        <Tag>
          <Check size={12} strokeWidth={2.6} /> Organic click
        </Tag>
      </motion.div>
    </div>
  );
}

/* 03 Leads: an organic visitor fills the enquiry form and sends it */
function LeadScene({ play }: SceneProps) {
  const field = (k: number) =>
    loop(play, [{ scaleX: 0 }, { scaleX: 0 }, { scaleX: 1 }, { scaleX: 1 }, { scaleX: 0 }], [0, 0.08 + k * 0.18, 0.24 + k * 0.18, 0.92, 1]);
  const press = loop(play, [{ scale: 1 }, { scale: 1 }, { scale: 0.94 }, { scale: 1 }, { scale: 1 }, { scale: 1 }], [0, 0.58, 0.62, 0.66, 0.92, 1]);
  const tag = loop(play, [{ opacity: 0, y: 8 }, { opacity: 0, y: 8 }, { opacity: 1, y: 0 }, { opacity: 1, y: 0 }, { opacity: 0, y: 8 }], [0, 0.66, 0.72, 0.92, 1]);
  return (
    <div className="absolute inset-0 p-4">
      <p className="mono-label text-[12px] text-slate">From organic search</p>
      <div className="mt-2.5 flex flex-col gap-2">
        {["Name", "Email"].map((label, k) => (
          <div key={label} className="relative h-8 overflow-hidden rounded-[9px] border border-line bg-surface px-2.5">
            <span className="absolute top-1/2 left-2.5 -translate-y-1/2 text-[13px] text-slate">{label}</span>
            <motion.span aria-hidden className="absolute top-1/2 right-2.5 left-16 h-1.5 origin-left -translate-y-1/2 rounded-full bg-ink/25" {...field(k)} />
          </div>
        ))}
      </div>
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <motion.span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap text-white" {...press}>
          <Send size={12} strokeWidth={2.2} /> Send enquiry
        </motion.span>
        <motion.div {...tag}>
          <Tag>
            <Check size={12} strokeWidth={2.6} /> Lead
          </Tag>
        </motion.div>
      </div>
    </div>
  );
}

/* 04 Growth: a trend line draws itself upward, no axis numbers */
function GrowthScene({ play }: SceneProps) {
  const d = "M8 104 C 40 98, 52 90, 74 88 S 110 70, 132 66 S 170 44, 196 34 S 236 14, 252 10";
  const line = loop(play, [{ pathLength: 0 }, { pathLength: 0 }, { pathLength: 1 }, { pathLength: 1 }, { pathLength: 0 }], [0, 0.06, 0.6, 0.92, 1]);
  const area = loop(play, [{ opacity: 0 }, { opacity: 0 }, { opacity: 1 }, { opacity: 1 }, { opacity: 0 }], [0, 0.3, 0.62, 0.92, 1]);
  const dot = loop(play, [{ scale: 0 }, { scale: 0 }, { scale: 1 }, { scale: 1 }, { scale: 0 }], [0, 0.58, 0.64, 0.92, 1]);
  return (
    <div className="absolute inset-0 flex flex-col p-4">
      <div className="flex items-center justify-between">
        <span className="mono-label text-[12px] whitespace-nowrap text-slate">Organic value</span>
        <Tag>
          <TrendingUp size={13} strokeWidth={2.4} /> Trending up
        </Tag>
      </div>
      <svg aria-hidden viewBox="0 0 260 112" preserveAspectRatio="none" className="mt-2 w-full flex-1 overflow-visible">
        {[28, 56, 84].map((y) => (
          <line key={y} x1="0" x2="260" y1={y} y2={y} className="stroke-line" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        ))}
        <motion.path d={`${d} L252 112 L8 112 Z`} className="fill-brand/10 night:fill-brand/20" {...area} />
        <motion.path d={d} fill="none" className="stroke-brand" strokeWidth={2.5} strokeLinecap="round" vectorEffect="non-scaling-stroke" {...line} />
        <motion.circle cx="252" cy="10" r="5" className="fill-brand" style={{ transformOrigin: "252px 10px" }} {...dot} />
      </svg>
    </div>
  );
}
