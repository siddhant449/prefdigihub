"use client";

import { motion, useInView } from "motion/react";
import { Bookmark, Check, Heart, Link2, MessageCircle, Send, Users } from "lucide-react";
import { useRef, type ReactNode } from "react";
import type { ServicePageProps } from "../pages/types";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { cn } from "@/lib/utils";
import { WordRise } from "./kit";
import { Columns, Glow } from "@/components/ui/atmosphere";

/** seconds per loop of every card's little scene */
const LOOP = 5;

/**
 * Social measures: the display heading across the width, then one card per
 * measure, each with a small live scene of that signal on a feed.
 *  - Reach: the feed moves and your post lands in front of the right people.
 *  - Engagement: save, comment, share and like light up in turn (no counts).
 *  - Traffic: a tap on the profile link opens your website.
 *  - Leads: a direct message turns into an enquiry.
 * Scenes loop on their own while on screen; nothing follows the scroll.
 * Reduced motion: each scene in its finished state.
 */
export function SocialFocus({ page }: ServicePageProps) {
  const f = page.focus;
  const row = useRef<HTMLUListElement>(null);
  const inView = useInView(row, { margin: "0px 0px -10% 0px" });
  const reduce = useSafeReducedMotion();
  if (!f) return null;
  const play = inView && !reduce;
  const scenes = [ReachScene, EngageScene, TrafficScene, LeadScene];

  return (
    <section aria-label={f.label} className="relative overflow-clip bg-surface py-[clamp(4rem,11svh,7rem)] max-md:py-12 text-ink">
      <Columns count={6} />
      <Glow tone="teal" className="-top-[16vw] -right-[18vw] size-[50vw]" />
      <div className="relative container-x">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <WordRise
            as="h2"
            lines={f.lines}
            stagger={0.05}
            duration={0.8}
            ease={[0.16, 1, 0.3, 1]}
            className="font-display text-[clamp(2.75rem,min(6.4vw,11svh),7.5rem)] leading-[0.92] font-medium tracking-[-0.05em]"
          />
          {f.body && <p className="max-w-[24rem] text-[18px] leading-relaxed max-md:text-[16px] text-slate">{f.body}</p>}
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
                className="flex flex-col rounded-[24px] border border-line bg-mist p-3"
              >
                <div className="relative h-[clamp(10.5rem,24svh,13rem)] max-md:h-[10.5rem] overflow-hidden rounded-[18px] border border-line bg-surface">
                  <Scene play={play} />
                </div>
                <div className="px-3 pt-5 pb-3 max-md:px-2 max-md:pt-4 max-md:pb-2">
                  <h3 className="font-display text-[clamp(1.4rem,1.8vw,1.9rem)] leading-[1.05] font-semibold tracking-[-0.04em]">{it.title}</h3>
                  <p className="mt-2.5 text-[16px] leading-relaxed text-slate">{it.text}</p>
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
    <span className={cn("inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-[14px] font-medium whitespace-nowrap text-brand night:bg-brand/25", className)}>
      {children}
    </span>
  );
}

const fadeTag = (play: boolean, at: number) =>
  loop(play, [{ opacity: 0, y: 8 }, { opacity: 0, y: 8 }, { opacity: 1, y: 0 }, { opacity: 1, y: 0 }, { opacity: 0, y: 8 }], [0, at, at + 0.06, 0.92, 1]);

/** the account avatar used across the scenes */
function Avatar({ className }: { className?: string }) {
  return <span className={cn("grid size-6 shrink-0 place-items-center rounded-full bg-brand text-[14px] font-semibold text-white", className)}>Y</span>;
}

/* 01 Reach: the feed moves, your post lands in front of the right people */
function ReachScene({ play }: SceneProps) {
  const feed = loop(play, [{ y: 0 }, { y: 0 }, { y: -58 }, { y: -58 }, { y: 0 }], [0, 0.12, 0.4, 0.92, 1]);
  const people = [0, 1, 2, 3, 4];
  return (
    <div className="absolute inset-0 flex gap-2.5 p-3">
      <div className="relative w-[9.75rem] shrink-0 overflow-hidden rounded-[12px] border border-line bg-mist">
        <motion.div className="flex flex-col gap-2 p-1.5" {...feed}>
          {[0, 1, 2].map((k) => {
            const mine = k === 1;
            return (
              <div key={k} className={cn("rounded-[9px] border p-2", mine ? "border-brand/40 bg-surface" : "border-line bg-surface/60")}>
                <div className="flex items-center gap-1.5">
                  {mine ? <Avatar className="size-5 text-[14px]" /> : <span className="size-5 rounded-full bg-line" />}
                  <span className={cn("text-[13px]", mine ? "font-semibold text-ink" : "text-slate")}>{mine ? "@yourbusiness" : "@account"}</span>
                </div>
                <div className={cn("mt-1.5 h-9 rounded-[6px]", mine ? "bg-gradient-to-br from-brand to-[#3b9cbb]" : "bg-line")} />
              </div>
            );
          })}
        </motion.div>
      </div>
      <div className="flex flex-1 flex-col justify-center gap-2">
        {people.map((k) => (
          <motion.span
            key={k}
            aria-hidden
            className="flex items-center gap-1.5"
            {...loop(play, [{ opacity: 0, x: -6 }, { opacity: 0, x: -6 }, { opacity: 1, x: 0 }, { opacity: 1, x: 0 }, { opacity: 0, x: -6 }], [0, 0.42 + k * 0.06, 0.48 + k * 0.06, 0.92, 1])}
          >
            <span className={cn("size-4 rounded-full", k === 3 ? "bg-line" : "bg-[#a7e3f2]")} />
            <span className={cn("h-1.5 rounded-full", k === 3 ? "w-6 bg-line" : "w-10 bg-brand/40")} />
          </motion.span>
        ))}
        <span className="mt-1 flex items-center gap-1.5 text-[13px] leading-tight text-slate">
          <Users size={13} strokeWidth={1.8} className="shrink-0 max-md:hidden" /> Right audience
        </span>
      </div>
    </div>
  );
}

/* 02 Engagement: save, comment, share and like light up in turn */
function EngageScene({ play }: SceneProps) {
  const icons = [Heart, MessageCircle, Send, Bookmark];
  return (
    <div className="absolute inset-0 p-4">
      <div className="rounded-[12px] border border-line bg-mist p-2.5">
        <div className="flex items-center gap-1.5">
          <Avatar className="size-5 text-[14px]" />
          <span className="text-[14px] font-semibold">@yourbusiness</span>
        </div>
        <div className="mt-2 h-[4.25rem] rounded-[8px] bg-gradient-to-br from-[#a7e3f2] to-brand/70" />
      </div>
      <div className="mt-3 flex items-center gap-4 px-1">
        {icons.map((Icon, k) => {
          const pop = loop(
            play,
            [{ scale: 1 }, { scale: 1 }, { scale: 1.3 }, { scale: 1 }, { scale: 1 }, { scale: 1 }],
            [0, 0.12 + k * 0.14, 0.17 + k * 0.14, 0.23 + k * 0.14, 0.92, 1],
          );
          const fill = loop(play, [{ opacity: 0 }, { opacity: 0 }, { opacity: 1 }, { opacity: 1 }, { opacity: 0 }], [0, 0.14 + k * 0.14, 0.18 + k * 0.14, 0.92, 1]);
          return (
            <motion.span key={k} aria-hidden className="relative grid size-6 place-items-center text-slate" {...pop}>
              <Icon size={20} strokeWidth={1.8} />
              <motion.span className="absolute inset-0 grid place-items-center text-brand" {...fill}>
                <Icon size={20} strokeWidth={1.8} className={k === 0 || k === 3 ? "fill-brand" : undefined} />
              </motion.span>
            </motion.span>
          );
        })}
      </div>
    </div>
  );
}

/* 03 Traffic: a tap on the profile link opens your website */
function TrafficScene({ play }: SceneProps) {
  const tap = loop(play, [{ scale: 1 }, { scale: 1 }, { scale: 0.93 }, { scale: 1 }, { scale: 1 }, { scale: 1 }], [0, 0.3, 0.34, 0.38, 0.92, 1]);
  const ring = loop(play, [{ scale: 0.4, opacity: 0 }, { scale: 0.4, opacity: 0 }, { scale: 0.4, opacity: 0.8 }, { scale: 1.9, opacity: 0 }, { scale: 1.9, opacity: 0 }, { scale: 0.4, opacity: 0 }], [0, 0.3, 0.34, 0.48, 0.92, 1]);
  const site = loop(play, [{ y: 70, opacity: 0 }, { y: 70, opacity: 0 }, { y: 0, opacity: 1 }, { y: 0, opacity: 1 }, { y: 70, opacity: 0 }], [0, 0.42, 0.56, 0.92, 1]);
  return (
    <div className="absolute inset-0 p-4">
      <div className="flex items-center gap-2.5">
        <Avatar className="size-9 text-[14px]" />
        <span className="text-[14px] leading-tight">
          <span className="block font-semibold">@yourbusiness</span>
          <span className="block text-slate">Profile</span>
        </span>
      </div>
      <div className="relative mt-3 inline-block">
        <motion.span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-mist px-3 py-1.5 text-[14px] font-medium" {...tap}>
          <Link2 size={13} strokeWidth={2} className="text-brand" /> Link in bio
        </motion.span>
        <motion.span aria-hidden className="absolute top-1/2 left-1/2 size-8 -translate-1/2 rounded-full border-2 border-brand" {...ring} />
      </div>
      <motion.div className="absolute inset-x-4 bottom-3 rounded-[10px] border border-line bg-mist shadow-sm" {...site}>
        <div className="flex items-center gap-1.5 border-b border-line px-2.5 py-1.5">
          <span className="size-1.5 rounded-full bg-line" />
          <span className="size-1.5 rounded-full bg-line" />
          <span className="ml-1.5 text-[14px] text-slate">yourbusiness.com</span>
        </div>
        <div className="flex items-center gap-2 px-2.5 py-2">
          <span className="h-1.5 w-1/2 rounded-full bg-ink/20" />
          <span className="ml-auto rounded-full bg-brand px-2 py-0.5 text-[14px] font-medium text-white">Shop</span>
        </div>
      </motion.div>
    </div>
  );
}

/* 04 Leads: a direct message turns into an enquiry */
function LeadScene({ play }: SceneProps) {
  const ask = loop(play, [{ opacity: 0, y: 8 }, { opacity: 0, y: 8 }, { opacity: 1, y: 0 }, { opacity: 1, y: 0 }, { opacity: 0, y: 8 }], [0, 0.08, 0.16, 0.92, 1]);
  const reply = loop(play, [{ opacity: 0, y: 8 }, { opacity: 0, y: 8 }, { opacity: 1, y: 0 }, { opacity: 1, y: 0 }, { opacity: 0, y: 8 }], [0, 0.34, 0.42, 0.92, 1]);
  return (
    <div className="absolute inset-0 flex flex-col p-4">
      <span className="mono-label text-slate">Direct message</span>
      <motion.p className="mt-2 max-w-[85%] self-start rounded-[12px] rounded-bl-[4px] border border-line bg-mist px-3 py-1.5 text-[13px] leading-snug" {...ask}>
        Saw your post. Can I book a consultation?
      </motion.p>
      <motion.p className="mt-2 max-w-[80%] self-end rounded-[12px] rounded-br-[4px] bg-brand px-3 py-1.5 text-[13px] leading-snug text-white" {...reply}>
        Of course, here is the booking link.
      </motion.p>
      <motion.div className="mt-auto self-start" {...fadeTag(play, 0.6)}>
        <Tag>
          <Check size={12} strokeWidth={2.6} /> Enquiry from social
        </Tag>
      </motion.div>
    </div>
  );
}
