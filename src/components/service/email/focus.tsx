"use client";

import { motion, useInView } from "motion/react";
import { Check, Globe, Inbox, Mail, MousePointer2, ShieldAlert, ShoppingBag } from "lucide-react";
import { useRef, type ReactNode } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { accent } from "@/components/ui/text/accent";
import { cn } from "@/lib/utils";
import { Rise, pad2 } from "../parts";
import { expo } from "./kit";
import { Glow } from "@/components/ui/atmosphere";

/** seconds per loop of every card's little scene */
const LOOP = 4.8;

/**
 * Email measures: four cards, each with a small live scene of what that
 * measure means, so no card is an empty box with a word in it.
 *  - Clicks: a pointer finds the button in an email, the click is logged.
 *  - Conversions: a signal runs email, visit, order; the order is traced back.
 *  - Deliverability: envelopes drop into the inbox, the spam folder stays empty.
 *  - List health: a field of subscribers lighting up, new ones joining.
 * Scenes loop on their own while the row is on screen; nothing follows the
 * scroll. Reduced motion: each scene shown in its finished state.
 */
export function EmailFocus({ page }: { page: ServicePage }) {
  const f = page.focus;
  const row = useRef<HTMLUListElement>(null);
  const inView = useInView(row, { margin: "0px 0px -10% 0px" });
  const reduce = useSafeReducedMotion();
  if (!f) return null;
  const play = inView && !reduce;
  const scenes = [ClickScene, ConversionScene, DeliveryScene, ListScene];

  return (
    <section className="relative overflow-hidden bg-surface py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-ink">
      <Glow tone="ice" className="top-[35%] -right-[18vw] size-[52vw]" />
      <Glow tone="brand" className="-bottom-[22vw] -left-[20vw] size-[44vw]" drift={50} />
      <div className="relative container-x">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <Rise>
              <p className="mono-label text-slate">{f.label}</p>
            </Rise>
            <Rise delay={0.08}>
              <h2 className="mt-3 font-display text-[clamp(1.9rem,3.2vw,3.25rem)] leading-[1.05] font-medium tracking-[-0.04em]">
                {accent(f.lines.join(" "), "em-serif text-brand")}
              </h2>
            </Rise>
          </div>
          {f.body && (
            <Rise delay={0.15}>
              <p className="max-w-[24rem] text-[16px] leading-relaxed text-slate">{f.body}</p>
            </Rise>
          )}
        </div>

        <ul ref={row} className="mt-[clamp(2.25rem,6svh,4rem)] max-md:mt-7 grid gap-[clamp(0.9rem,1.5vw,1.5rem)] sm:grid-cols-2 lg:grid-cols-4 phone-rail">
          {f.items.map((it, i) => {
            const Scene = scenes[i % scenes.length];
            return (
              <motion.li
                key={it.title}
                initial={reduce ? false : { opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -5% 0px" }}
                transition={{ duration: 0.7, ease: expo, delay: 0.08 * i }}
                className="flex flex-col rounded-[24px] border border-line bg-mist p-3"
              >
                <div className="relative h-[clamp(10.5rem,24svh,13rem)] max-md:h-[10.5rem] overflow-hidden rounded-[18px] border border-line bg-surface">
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
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-medium whitespace-nowrap", className)}>
      {children}
    </span>
  );
}

/* 01 Clicks: an email, a pointer moving to its button, the click logged */
function ClickScene({ play }: SceneProps) {
  const T = [0, 0.3, 0.45, 0.5, 0.88, 1];
  const pointer = loop(play, [
    { x: 70, y: 60, scale: 1 },
    { x: 0, y: 0, scale: 1 },
    { x: 0, y: 0, scale: 0.85 },
    { x: 0, y: 0, scale: 1 },
    { x: 0, y: 0, scale: 1 },
    { x: 70, y: 60, scale: 1 },
  ], T);
  const ring = loop(play, [
    { scale: 0.4, opacity: 0 },
    { scale: 0.4, opacity: 0 },
    { scale: 0.4, opacity: 0.9 },
    { scale: 1.8, opacity: 0 },
    { scale: 1.8, opacity: 0 },
    { scale: 0.4, opacity: 0 },
  ], T);
  const tag = loop(play, [
    { opacity: 0, y: 8 },
    { opacity: 0, y: 8 },
    { opacity: 0, y: 8 },
    { opacity: 1, y: 0 },
    { opacity: 1, y: 0 },
    { opacity: 0, y: 8 },
  ], T);
  return (
    <div className="absolute inset-0 p-4">
      <div className="flex items-center gap-2">
        <span className="grid size-7 place-items-center rounded-full bg-brand text-[12px] font-semibold text-white">Y</span>
        <span className="text-[13px] leading-tight">
          <span className="block font-semibold">Your Business</span>
          <span className="block text-slate">The new collection is here</span>
        </span>
      </div>
      <span aria-hidden className="mt-3 block h-1.5 w-[85%] rounded-full bg-line" />
      <span aria-hidden className="mt-1.5 block h-1.5 w-[62%] rounded-full bg-line" />
      <div className="relative mt-4 inline-block">
        <span className="inline-block rounded-full bg-brand px-4 py-2 text-[13px] font-medium text-white">Shop the collection</span>
        <motion.span aria-hidden className="absolute top-1/2 left-[70%] size-8 -translate-1/2 rounded-full border-2 border-brand" {...ring} />
        <motion.span aria-hidden className="absolute top-[55%] left-[68%] text-ink" {...pointer}>
          <MousePointer2 size={20} className="fill-surface" strokeWidth={1.8} />
        </motion.span>
      </div>
      <motion.div className="absolute right-4 bottom-4" {...tag}>
        <Tag className="bg-brand/10 text-brand night:bg-brand/25">
          <Check size={12} strokeWidth={2.6} /> Click tracked
        </Tag>
      </motion.div>
    </div>
  );
}

/* 02 Conversions: email, visit, order, with the order traced back to the email */
function ConversionScene({ play }: SceneProps) {
  const nodes = [
    { Icon: Mail, label: "Email" },
    { Icon: Globe, label: "Visit" },
    { Icon: ShoppingBag, label: "Order" },
  ];
  const T = [0, 0.12, 0.55, 0.9, 1];
  const dot = loop(play, [{ left: "16%" }, { left: "16%" }, { left: "84%" }, { left: "84%" }, { left: "16%" }], T);
  const bar = loop(play, [{ scaleX: 0 }, { scaleX: 0 }, { scaleX: 1 }, { scaleX: 1 }, { scaleX: 0 }], T);
  const tag = loop(play, [{ opacity: 0, y: 8 }, { opacity: 0, y: 8 }, { opacity: 0, y: 8 }, { opacity: 1, y: 0 }, { opacity: 0, y: 8 }], [0, 0.3, 0.58, 0.66, 1]);
  return (
    <div className="absolute inset-0 flex flex-col justify-center px-4">
      <div className="relative">
        <span aria-hidden className="absolute top-5 right-[16%] left-[16%] h-px bg-line" />
        <motion.span aria-hidden className="absolute top-5 right-[16%] left-[16%] h-[2px] origin-left bg-brand" {...bar} />
        {play && (
          <motion.span aria-hidden className="absolute top-5 size-3 -translate-1/2 rounded-full bg-brand ring-4 ring-brand/20" {...dot} />
        )}
        <ol className="relative grid grid-cols-3">
          {nodes.map(({ Icon, label }, k) => (
            <li key={label} className="flex flex-col items-center gap-2">
              <motion.span
                className="grid size-10 place-items-center rounded-full border border-line bg-surface text-slate"
                {...loop(play, [
                  { scale: 1 },
                  { scale: 1 },
                  { scale: 1.12 },
                  { scale: 1 },
                  { scale: 1 },
                ], [0, 0.12 + k * 0.21, 0.16 + k * 0.21, 0.24 + k * 0.21, 1])}
              >
                <Icon size={17} strokeWidth={1.8} className={k === 2 ? "text-brand" : undefined} />
              </motion.span>
              <span className="text-[13px] text-slate">{label}</span>
            </li>
          ))}
        </ol>
      </div>
      <motion.div className="mt-5 flex justify-center" {...tag}>
        <Tag className="bg-brand/10 text-brand night:bg-brand/25">
          <Check size={12} strokeWidth={2.6} /> Traced to the email
        </Tag>
      </motion.div>
    </div>
  );
}

/* 03 Deliverability: envelopes land in the inbox, the spam folder stays empty */
function DeliveryScene({ play }: SceneProps) {
  return (
    <div className="absolute inset-0 grid grid-cols-[1.4fr_1fr] gap-3 p-4">
      <div className="relative flex flex-col justify-end overflow-hidden rounded-[14px] border border-brand/40 bg-brand/[0.06] night:bg-brand/15">
        {[0, 1, 2].map((k) => (
          <motion.span
            key={k}
            aria-hidden
            className="absolute bottom-[38px] left-1/2 grid h-7 w-10 -translate-x-1/2 place-items-center rounded-md bg-brand text-white shadow-sm"
            {...(play
              ? {
                  animate: { y: [-190, -190, -k * 32, -k * 32, -k * 32], opacity: [0, 1, 1, 1, 0] },
                  transition: { duration: LOOP, times: [0, 0.1 + k * 0.18, 0.24 + k * 0.18, 0.9, 1], repeat: Infinity, ease: "easeOut" as const },
                }
              : { animate: { y: -k * 32, opacity: 1 }, transition: { duration: 0 } })}
          >
            <Mail size={14} strokeWidth={2} />
          </motion.span>
        ))}
        <span className="relative m-2.5 flex items-center gap-1.5 text-[13px] font-medium text-brand">
          <Inbox size={14} strokeWidth={2} /> Inbox
        </span>
      </div>
      <div className="flex flex-col justify-end rounded-[14px] border border-dashed border-line">
        <span className="m-2.5 flex items-center gap-1.5 text-[13px] text-slate">
          <ShieldAlert size={14} strokeWidth={1.8} /> Spam
        </span>
      </div>
    </div>
  );
}

/* 04 List health: subscribers lighting up as they engage, new ones joining */
const COLS = 8;
const ROWS = 4;
const FRESH = new Set([5, 18, 27]);
const LAPSED = new Set([11]);

function ListScene({ play }: SceneProps) {
  return (
    <div className="absolute inset-0 flex flex-col justify-between p-4">
      <ul aria-hidden className="grid gap-2" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0,1fr))` }}>
        {Array.from({ length: COLS * ROWS }, (_, k) => {
          const col = k % COLS;
          const fresh = FRESH.has(k);
          const lapsed = LAPSED.has(k);
          const at = 0.08 + (col / COLS) * 0.45;
          const lit = fresh ? "var(--color-ice)" : lapsed ? "var(--color-line)" : "var(--color-brand)";
          return (
            <li key={k} className="grid place-items-center">
              <motion.span
                className="block aspect-square w-full max-w-4 rounded-full"
                style={{ backgroundColor: "var(--color-line)" }}
                {...(play
                  ? {
                      animate: {
                        backgroundColor: ["var(--color-line)", "var(--color-line)", lit, lit, "var(--color-line)"],
                        scale: fresh ? [0, 0, 1.15, 1, 0] : [1, 1, 1, 1, 1],
                      },
                      transition: { duration: LOOP, times: [0, at, at + 0.08, 0.9, 1], repeat: Infinity, ease: "easeOut" as const },
                    }
                  : { animate: { backgroundColor: lit, scale: 1 }, transition: { duration: 0 } })}
              />
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-slate">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-brand" /> Engaged
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#a7e3f2]" /> New
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full border border-slate/50 bg-line" /> Gone quiet
        </span>
      </div>
    </div>
  );
}
