"use client";

import Image from "next/image";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { Check, Heart, Play, Trophy } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SocialMark, type SocialKey } from "./marks";

/**
 * One small scene per social media activity, all for the same sample
 * restaurant, so the five read as one campaign. Each plays once when its
 * panel opens; `still` shows the finished scene (reduced motion).
 */
type P = { still: boolean };
const out = [0.16, 1, 0.3, 1] as const;

const rise = (still: boolean, delay: number, y = 12) => ({
  initial: still ? (false as const) : { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, ease: out, delay },
});
const pop = (still: boolean, delay: number) => ({
  initial: still ? (false as const) : { opacity: 0, scale: 0.5 },
  animate: { opacity: 1, scale: 1 },
  transition: { type: "spring" as const, stiffness: 420, damping: 22, delay },
});

const sheet = "keep-light rounded-2xl bg-white text-[#0B1220] shadow-[0_26px_50px_-26px_rgba(6,22,63,0.6)]";

const Shot = ({ name, className }: { name: string; className?: string }) => (
  <span className={cn("relative block overflow-hidden bg-[#0B2153]", className)}>
    <Image src={`/media/story-${name}.webp`} alt="" fill sizes="200px" className="object-cover" />
  </span>
);

const Brand = ({ note }: { note: string }) => (
  <span className="flex items-center gap-2">
    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#1F5FA6] font-display text-[13px] font-semibold text-white">Y</span>
    <span className="min-w-0 leading-tight">
      <span className="block truncate text-[13px] font-semibold">Your Business</span>
      <span className="block text-[12px] text-[#4A5A70]">{note}</span>
    </span>
  </span>
);

/** a month's plan fills with posts, each on the platform it suits */
const PLAN: Record<number, SocialKey> = { 0: "Instagram", 2: "LinkedIn", 4: "YouTube", 6: "Facebook", 8: "Instagram", 10: "YouTube", 12: "Instagram", 13: "Facebook" };
function Plan({ still }: P) {
  const order = Object.keys(PLAN).map(Number);
  return (
    <div className={cn(sheet, "w-full max-w-[21rem] p-4")}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[14px] font-semibold">Content plan</span>
        <motion.span {...rise(still, 0.35, 6)} className="rounded-full bg-[#DDF3EA] px-2.5 py-1 text-[12px] font-semibold text-[#0F6A4B]">
          Goal: more bookings
        </motion.span>
      </div>
      <div className="mt-3 grid grid-cols-5 gap-1.5 text-center text-[12px] text-[#4A5A70]">
        {["Mon", "Tue", "Wed", "Thu", "Fri"].map((d) => (
          <span key={d}>{d}</span>
        ))}
        {Array.from({ length: 15 }, (_, i) => (
          <span key={i} className="grid h-10 place-items-center rounded-lg bg-[#EFF4F8]">
            {PLAN[i] && (
              <motion.span {...pop(still, 0.5 + order.indexOf(i) * 0.16)} className="grid place-items-center">
                <SocialMark name={PLAN[i]} className="block size-5" />
              </motion.span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

/** three takes, one picked and turned into a reel */
function Create({ still }: P) {
  return (
    <div className="keep-light flex h-full max-h-[15.5rem] w-full max-w-[20rem] items-center justify-center gap-4">
      <motion.div {...rise(still, 0.2, 20)} className="relative h-full w-[8.75rem] overflow-hidden rounded-[18px] border-[3px] border-white shadow-[0_26px_50px_-24px_rgba(6,22,63,0.7)]">
        <Shot name="noodles" className="absolute inset-0" />
        <motion.span
          className="absolute inset-0"
          initial={still ? false : { clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1], delay: 1.5 }}
        >
          <Shot name="stirfry" className="absolute inset-0" />
        </motion.span>
        <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent" />
        <span className="absolute top-2.5 left-2.5 rounded-full bg-black/55 px-2 py-0.5 text-[12px] font-medium text-white">Reel</span>
        <motion.span {...pop(still, 2.1)} className="absolute inset-0 m-auto grid size-11 place-items-center rounded-full bg-white/95 text-[#0B1220]">
          <Play size={18} className="ml-0.5 fill-current" />
        </motion.span>
        <motion.span
          className="absolute inset-x-3 bottom-3 text-[13px] leading-tight font-semibold text-white"
          initial={still ? false : { clipPath: "inset(0 100% 0 0)" }}
          animate={{ clipPath: "inset(0 0% 0 0)" }}
          transition={{ duration: 0.9, ease: "linear", delay: 2.2 }}
        >
          Fresh from the wok
        </motion.span>
      </motion.div>
      <div className="flex flex-col gap-2.5">
        {["noodles", "dumpling", "stirfry"].map((n, i) => (
          <motion.span key={n} {...rise(still, 0.35 + i * 0.12)} className="relative block size-[4.25rem]">
            <Shot name={n} className="size-full rounded-xl border-2 border-white" />
            {n === "stirfry" && (
              <motion.span {...pop(still, 1.2)} className="absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-full bg-[#1F5FA6] text-white ring-2 ring-white">
                <Check size={13} strokeWidth={3} />
              </motion.span>
            )}
          </motion.span>
        ))}
      </div>
    </div>
  );
}

function Count({ to, still }: { to: number; still: boolean }) {
  const v = useMotionValue(still ? to : 0);
  const text = useTransform(v, (n) => Math.round(n).toLocaleString("en-US"));
  useEffect(() => {
    if (still) return v.set(to);
    const c = animate(v, to, { duration: 2, delay: 1, ease: out });
    return () => c.stop();
  }, [still, to, v]);
  return <motion.span className="tabular-nums">{text}</motion.span>;
}

/** a promoted post, the people it is shown to, and the reach climbing */
function Reach({ still }: P) {
  return (
    <div className="keep-light flex w-full max-w-[22rem] items-center gap-3.5">
      <motion.div {...rise(still, 0.2, 20)} className={cn(sheet, "w-[9.75rem] shrink-0 overflow-hidden p-2.5")}>
        <Brand note="Sponsored" />
        <Shot name="xlb" className="mt-2.5 aspect-square w-full rounded-lg" />
        <span className="mt-2.5 block rounded-lg bg-[#1F5FA6] py-1.5 text-center text-[13px] font-semibold text-white">Book a table</span>
      </motion.div>
      <div className="min-w-0 flex-1 space-y-2">
        {["People nearby", "Food lovers", "Past visitors"].map((t, i) => (
          <motion.span key={t} {...rise(still, 0.6 + i * 0.2)} className={cn(sheet, "flex w-fit items-center gap-2 rounded-full py-1.5 pr-3 pl-1.5 text-[13px] font-medium whitespace-nowrap")}>
            <span className="grid size-5 place-items-center rounded-full bg-[#15835E] text-white">
              <Check size={12} strokeWidth={3} />
            </span>
            {t}
          </motion.span>
        ))}
        <motion.div {...rise(still, 0.95)} className={cn(sheet, "p-3")}>
          <span className="block text-[12px] text-[#4A5A70]">People reached</span>
          <span className="block font-display text-[1.5rem] leading-tight font-semibold tracking-[-0.03em] text-[#1F5FA6]">
            <Count to={18600} still={still} />
          </span>
        </motion.div>
      </div>
    </div>
  );
}

/** a comment, a quick reply, a like */
function Community({ still }: P) {
  return (
    <div className="keep-light relative w-full max-w-[20.5rem] space-y-2.5">
      <motion.div {...rise(still, 0.25, 18)} className={cn(sheet, "flex w-fit max-w-[88%] items-start gap-2.5 rounded-bl-md p-3")}>
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#F4C9A4] font-display text-[14px] font-semibold text-[#5A3210]">P</span>
        <span className="text-[14px] leading-snug">
          <span className="block font-semibold">Priya</span>
          This looks amazing! Are you open on Sunday?
        </span>
      </motion.div>
      <motion.div
        {...rise(still, 1.25, 18)}
        className="relative ml-auto flex w-fit max-w-[90%] items-start gap-2.5 rounded-2xl rounded-br-md bg-[#06163F] p-3 text-white shadow-[0_26px_50px_-26px_rgba(6,22,63,0.8)] ring-1 ring-white/15"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white font-display text-[14px] font-semibold text-[#1F5FA6]">Y</span>
        <span className="text-[14px] leading-snug">
          <span className="block font-semibold">Your Business</span>
          Yes, until 11 pm. Shall we save you a table?
        </span>
        <motion.span {...pop(still, 2.2)} className="absolute -bottom-3 left-4 flex items-center gap-1.5 rounded-full bg-white py-1 pr-2.5 pl-2 text-[12px] font-semibold text-[#0B1220] shadow-[0_8px_18px_-8px_rgba(6,22,63,0.6)]">
          <Heart size={14} className="fill-[#E8406F] text-[#E8406F]" /> 24
        </motion.span>
      </motion.div>
      <motion.p {...rise(still, 2.6, 10)} className={cn(sheet, "!mt-6 w-fit rounded-full px-3.5 py-2 text-[13px] font-medium")}>
        Priya: Yes please, for four!
      </motion.p>
    </div>
  );
}

/** the month's posts compared; the winner shows what to make next */
const BARS = [
  { h: 42, n: "sweetsour" },
  { h: 58, n: "dumpling" },
  { h: 34, n: "interior" },
  { h: 100, n: "stirfry" },
  { h: 50, n: "xlb" },
];
function Results({ still }: P) {
  return (
    <div className={cn(sheet, "w-full max-w-[21rem] p-4")}>
      <div className="flex h-7 items-center justify-between gap-3">
        <span className="text-[14px] font-semibold">Posts this month</span>
        <motion.span {...rise(still, 1.6, 6)} className="flex items-center gap-1.5 rounded-full bg-[#CDEFF8] px-2.5 py-1 text-[12px] font-semibold text-[#174E8C]">
          <Trophy size={13} strokeWidth={2.25} /> Make more of this
        </motion.span>
      </div>
      <div className="mt-3 grid h-[7.25rem] grid-cols-5 items-end gap-2.5">
        {BARS.map((b, i) => (
          <motion.span
            key={b.n}
            className={cn("block origin-bottom rounded-t-lg rounded-b-sm", b.h === 100 ? "bg-[linear-gradient(180deg,#3B9CBB,#1F5FA6)]" : "bg-[#CBDCEA]")}
            style={{ height: `${b.h}%` }}
            initial={still ? false : { scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.8, ease: out, delay: 0.4 + i * 0.12 }}
          />
        ))}
      </div>
      <div className="mt-2.5 grid grid-cols-5 gap-2.5">
        {BARS.map((b) => (
          <Shot key={b.n} name={b.n} className={cn("aspect-square w-full rounded-lg", b.h === 100 && "ring-2 ring-[#1F5FA6] ring-offset-2")} />
        ))}
      </div>
    </div>
  );
}

const SCENES: ((p: P) => ReactNode)[] = [Plan, Create, Reach, Community, Results];

export function ActivityScene({ i, still }: { i: number; still: boolean }) {
  const Scene = SCENES[i % SCENES.length];
  return <Scene still={still} />;
}

/* ---------- the closed panels: each activity as one small still ---------- */
const mini = cn(sheet, "rounded-[14px]");
const MINIS = [
  <div key="plan" className={cn(mini, "grid w-[7.25rem] grid-cols-3 gap-1.5 p-2.5")}>
    {(["Instagram", null, "YouTube", null, "LinkedIn", null, "Facebook", null, "Instagram"] as (SocialKey | null)[]).map((n, i) => (
      <span key={i} className="grid aspect-square place-items-center rounded-md bg-[#EFF4F8]">{n && <SocialMark name={n} className="block size-4" />}</span>
    ))}
  </div>,
  <div key="create" className="relative h-[9.25rem] w-[5.75rem] overflow-hidden rounded-[14px] border-[3px] border-white shadow-[0_22px_40px_-22px_rgba(6,22,63,0.7)]">
    <Shot name="stirfry" className="absolute inset-0" />
    <span className="absolute inset-0 m-auto grid size-9 place-items-center rounded-full bg-white/95 text-[#0B1220]">
      <Play size={15} className="ml-0.5 fill-current" />
    </span>
  </div>,
  <div key="reach" className={cn(mini, "w-[7.5rem] p-3")}>
    <span className="flex -space-x-2">
      {[
        ["P", "bg-[#F4C9A4] text-[#5A3210]"],
        ["A", "bg-[#BFE3D3] text-[#0F5A3F]"],
        ["M", "bg-[#CFD9F5] text-[#26407E]"],
      ].map(([l, c]) => (
        <span key={l} className={cn("grid size-8 place-items-center rounded-full font-display text-[13px] font-semibold ring-2 ring-white", c)}>
          {l}
        </span>
      ))}
    </span>
    <span className="mt-2.5 block font-display text-[1.25rem] leading-none font-semibold tracking-[-0.03em] text-[#1F5FA6]">18,600</span>
    <span className="mt-1 block text-[12px] text-[#4A5A70]">people reached</span>
  </div>,
  <div key="community" className="keep-light w-[8rem] space-y-2 text-[13px] leading-snug font-medium">
    <span className={cn(mini, "block w-fit rounded-bl-[4px] px-3 py-2")}>Open Sunday?</span>
    <span className="relative ml-auto block w-fit rounded-[14px] rounded-br-[4px] bg-[#06163F] px-3 py-2 text-white ring-1 ring-white/15">
      Yes, until 11
      <span className="absolute -bottom-3 -left-3 grid size-6 place-items-center rounded-full bg-white shadow-[0_6px_14px_-6px_rgba(6,22,63,0.7)]">
        <Heart size={13} className="fill-[#E8406F] text-[#E8406F]" />
      </span>
    </span>
  </div>,
  <div key="results" className={cn(mini, "grid h-[7rem] w-[7.5rem] grid-cols-4 items-end gap-1.5 p-3")}>
    {[40, 62, 100, 52].map((h) => (
      <span key={h} className={cn("block rounded-t-md rounded-b-[3px]", h === 100 ? "bg-[linear-gradient(180deg,#3B9CBB,#1F5FA6)]" : "bg-[#CBDCEA]")} style={{ height: `${h}%` }} />
    ))}
  </div>,
];

export const ActivityMini = ({ i }: { i: number }) => MINIS[i % MINIS.length];
