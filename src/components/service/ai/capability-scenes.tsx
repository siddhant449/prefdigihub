"use client";

import { motion } from "motion/react";
import { ArrowUpRight, BadgeCheck, Check, Clock, MapPin, Phone, Quote, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { PlatformMark } from "@/components/visuals/platforms/window";
import { cn } from "@/lib/utils";

/**
 * Eight small pictures, one per AI search capability. Each plays a short loop
 * of what the work does while `play` is true; otherwise it rests in its
 * finished state. White pieces stay light in night mode, like screenshots.
 */
const LOOP = 5.6;
const ease = "easeInOut" as const;

/** play: false at rest, else the seconds this scene starts after the first */
type Play = number | false;
type Values = Record<string, (number | string)[]>;

/** keyframes over one loop; at rest: the second last value, the finished state before the reset */
function loop(play: Play, values: Values, times: number[]) {
  if (play !== false) return { initial: false as const, animate: values, transition: { duration: LOOP, times, repeat: Infinity, ease, delay: play } };
  const rest = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v[v.length - 2]]));
  return { initial: false as const, animate: rest, transition: { duration: 0 } };
}

/** appears at `from` (0 to 1 of the loop), stays, and clears just before the loop restarts */
const pop = (play: Play, from: number, rise = 8) =>
  loop(play, { opacity: [0, 0, 1, 1, 0], y: [rise, rise, 0, 0, 0] }, [0, from, from + 0.07, 0.95, 1]);

const sheet = "keep-light rounded-2xl border border-[#D9E4EE] bg-white text-[#0B1220] shadow-[0_22px_40px_-24px_rgba(6,22,63,0.5)]";

const Bar = ({ w, className }: { w: string; className?: string }) => (
  <span className={cn("block h-2 rounded-full bg-[#E1E9F1]", className)} style={{ width: w }} />
);

const Tick = ({ className }: { className?: string }) => (
  <span className={cn("grid size-[18px] shrink-0 place-items-center rounded-full bg-[#15835E] text-white", className)}>
    <Check size={12} strokeWidth={3} />
  </span>
);

const You = ({ className }: { className?: string }) => (
  <span className={cn("grid size-8 shrink-0 place-items-center rounded-full bg-[#1F5FA6] font-display text-[14px] font-semibold text-white", className)}>Y</span>
);

type P = { play: Play };

/** a page is read top to bottom; each block is marked as the light passes it */
function Crawl({ play }: P) {
  return (
    <div className={cn(sheet, "relative w-full max-w-[14.5rem] overflow-hidden")}>
      <p className="flex items-center gap-1.5 border-b border-[#E6EDF3] px-3 py-1.5 text-[13px] text-[#4A5A70]">
        <span className="size-2 rounded-full bg-[#DCE5ED]" />
        <span className="size-2 rounded-full bg-[#DCE5ED]" />
        <span className="ml-1">yourbusiness.com</span>
      </p>
      <div className="relative space-y-1.5 p-2.5">
        {[0.08, 0.2, 0.32].map((t, i) => (
          <div key={t} className="flex items-center gap-2.5 rounded-lg bg-[#F3F7FA] px-2 py-1.5">
            <span className={cn("size-5 shrink-0 rounded-md", i === 0 ? "bg-[#1F5FA6]" : "bg-[#C9DCEB]")} />
            <span className="flex-1 space-y-1">
              <Bar w={["80%", "64%", "72%"][i]} className="h-1.5 bg-[#CCD8E4]" />
              <Bar w={["56%", "84%", "48%"][i]} className="h-1.5" />
            </span>
            <motion.span {...pop(play, t, 0)}>
              <Tick />
            </motion.span>
          </div>
        ))}
        <motion.span
          className="pointer-events-none absolute inset-x-0 top-0 h-9 border-b-2 border-[#3B9CBB] bg-[linear-gradient(180deg,rgba(59,156,187,0),rgba(59,156,187,0.28))]"
          {...loop(play, { y: [-36, 96, 96, 96], opacity: [1, 1, 0, 0] }, [0, 0.4, 0.46, 1])}
        />
      </div>
    </div>
  );
}

/** a question comes in, the page answers it in its first line */
function Answer({ play }: P) {
  return (
    <div className="keep-light w-full max-w-[15rem]">
      <p className="ml-auto w-fit rounded-2xl rounded-br-md bg-[#1F5FA6] px-3.5 py-2 text-[13px] font-medium text-white">
        How long does it take?
      </p>
      <div className={cn(sheet, "mt-2.5 p-3.5")}>
        <motion.p {...pop(play, 0.06, 0)} className="w-fit rounded-md bg-[#CDEFF8] px-2 py-1 text-[13px] font-semibold">
          Three to five days.
        </motion.p>
        <div className="mt-3 space-y-2">
          {["100%", "88%", "60%"].map((w, i) => (
            <span key={w} className="relative block">
              <Bar w={w} className="bg-[#EDF2F7]" />
              <motion.span className="absolute inset-0 origin-left" {...loop(play, { scaleX: [0, 0, 1, 1, 0] }, [0, 0.12 + i * 0.07, 0.24 + i * 0.07, 0.95, 1])}>
                <Bar w={w} className="bg-[#BFD3E4]" />
              </motion.span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** the business profile fills in, line by line, then is verified */
function Entity({ play }: P) {
  return (
    <div className={cn(sheet, "w-full max-w-[14rem] p-3.5")}>
      <div className="flex items-center gap-2.5">
        <You className="size-9" />
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] leading-tight font-semibold">Your Business</span>
          <span className="block text-[13px] text-[#4A5A70]">Details confirmed</span>
        </span>
        <motion.span className="text-[#1F5FA6]" {...loop(play, { scale: [0, 0, 1.25, 1, 1, 0] }, [0, 0.36, 0.43, 0.48, 0.95, 1])}>
          <BadgeCheck size={20} strokeWidth={2} />
        </motion.span>
      </div>
      <ul className="mt-3 space-y-2 border-t border-[#E6EDF3] pt-3">
        {[MapPin, Phone, Clock].map((Icon, i) => (
          <li key={i} className="flex items-center gap-2.5 text-[#1F5FA6]">
            <Icon size={15} strokeWidth={2} className="shrink-0" />
            <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-[#EDF2F7]">
              <motion.span
                className="absolute inset-y-0 left-0 origin-left rounded-full bg-[#A9CBE6]"
                style={{ width: ["86%", "62%", "74%"][i] }}
                {...loop(play, { scaleX: [0, 0, 1, 1, 0] }, [0, 0.02 + i * 0.1, 0.14 + i * 0.1, 0.95, 1])}
              />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** three sources; yours rises to the front and gets quoted */
function Cited({ play }: P) {
  const side = cn(sheet, "absolute top-5 w-[6.5rem] space-y-2 p-3 opacity-80");
  const lines = (
    <>
      <span className="block size-6 rounded-full bg-[#DCE5ED]" />
      <Bar w="90%" className="h-1.5" />
      <Bar w="60%" className="h-1.5" />
    </>
  );
  return (
    <div className="relative h-[9rem] w-full max-w-[15rem]">
      <div className={cn(side, "left-0 -rotate-6")}>{lines}</div>
      <div className={cn(side, "right-0 rotate-6")}>{lines}</div>
      <motion.div
        className={cn(sheet, "absolute inset-x-0 top-1 mx-auto w-[8.75rem] p-3.5")}
        {...loop(play, { y: [18, 18, 0, 0, 18] }, [0, 0.04, 0.16, 0.94, 1])}
      >
        <span className="flex items-center justify-between">
          <You />
          <Quote size={18} className="fill-[#A7E3F2] text-[#A7E3F2]" />
        </span>
        <span className="mt-2.5 block text-[13px] font-semibold">Your Business</span>
        <Bar w="92%" className="mt-2 h-1.5" />
        <motion.span className="mt-2.5 flex w-fit items-center gap-1 rounded-full bg-[#1F5FA6] py-1 pr-2.5 pl-2 text-[13px] font-semibold text-white" {...pop(play, 0.18, 6)}>
          <Check size={13} strokeWidth={3} /> Cited
        </motion.span>
      </motion.div>
    </div>
  );
}

/** a neighbourhood map; the pin lands, the listing opens (fills the panel) */
function Local({ play }: P) {
  return (
    <div className="keep-light absolute inset-0 overflow-hidden bg-[#E4EFF3]">
      <svg aria-hidden viewBox="0 0 320 190" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <path d="M0 0h92v58H0z" fill="#CFE9DF" />
        <path d="M232 118h88v72h-88z" fill="#CFE9DF" />
        <path d="M0 150c60-26 96-4 140 8s60 32 60 32H0z" fill="#BFE4F1" />
        <g fill="none" stroke="#fff" strokeLinecap="round">
          <path d="M-10 92 330 58" strokeWidth="15" />
          <path d="M122 -10 168 200" strokeWidth="12" />
          <path d="M236 -10 214 200" strokeWidth="8" />
          <path d="M-10 34 330 14M60 -10 44 200M150 128 330 112" strokeWidth="6" />
        </g>
      </svg>
      <span className="absolute top-[22%] left-[20%] size-3 rounded-full border-2 border-white bg-[#8FA6BD]" />
      <span className="absolute top-[70%] left-[74%] size-3 rounded-full border-2 border-white bg-[#8FA6BD]" />
      <div className="absolute top-[47%] left-[46%]">
        <motion.span
          className="absolute -top-4 -left-4 size-8 rounded-full bg-[#1F5FA6]/30"
          {...loop(play, { scale: [0, 0, 1.7, 1.7, 1.7], opacity: [0, 0.9, 0, 0, 0] }, [0, 0.1, 0.32, 0.95, 1])}
        />
        <motion.span
          className="absolute -top-9 -left-[18px] text-[#1F5FA6] drop-shadow-[0_6px_6px_rgba(6,22,63,0.35)]"
          {...loop(play, { y: [-44, 0, -8, 0, 0, 0], opacity: [0, 1, 1, 1, 1, 0] }, [0, 0.08, 0.13, 0.18, 0.95, 1])}
        >
          <MapPin size={36} strokeWidth={1.5} className="fill-[#1F5FA6] [&_circle]:fill-white [&_circle]:stroke-white" />
        </motion.span>
      </div>
      <motion.div className={cn(sheet, "absolute inset-x-4 bottom-3 mx-auto flex max-w-[14rem] items-center gap-2.5 p-2.5")} {...pop(play, 0.16, 14)}>
        <You />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] leading-tight font-semibold">Your Business</span>
          <span className="block text-[13px] text-[#15835E]">Open now, nearby</span>
        </span>
        <ArrowUpRight size={16} className="text-[#1F5FA6]" />
      </motion.div>
    </div>
  );
}

/** the platforms checked one by one for a mention */
function Monitor({ play }: P) {
  return (
    <ul className={cn(sheet, "w-full max-w-[14.5rem] divide-y divide-[#E6EDF3] px-3.5 py-1")}>
      {(
        [
          ["google", "Google AI"],
          ["chatgpt", "ChatGPT"],
          ["gemini", "Gemini"],
          ["perplexity", "Perplexity"],
        ] as const
      ).map(([key, name], i) => (
        <li key={key} className="flex items-center gap-2.5 py-2 text-[13px] font-medium">
          <PlatformMark platform={key} className="size-4 shrink-0" />
          <span className="flex-1 truncate">{name}</span>
          <motion.span className="flex items-center gap-1 text-[13px] font-semibold text-[#15835E]" {...pop(play, 0.04 + i * 0.11, 0)}>
            <Check size={13} strokeWidth={3} /> Named
          </motion.span>
        </li>
      ))}
    </ul>
  );
}

/** an old page: the dated lines are swapped for new ones */
function Refresh({ play }: P) {
  return (
    <div className={cn(sheet, "w-full max-w-[13.5rem] p-3.5")}>
      <div className="flex items-center justify-between">
        <span className="relative h-6 flex-1 text-[13px] font-semibold">
          <motion.span
            className="absolute left-0 rounded-full bg-[#F3E9DA] px-2.5 py-1 leading-4 text-[#80561A]"
            {...loop(play, { opacity: [1, 1, 0, 0, 1] }, [0, 0.16, 0.22, 0.96, 1])}
          >
            Outdated
          </motion.span>
          <motion.span
            className="absolute left-0 rounded-full bg-[#DDF3EA] px-2.5 py-1 leading-4 text-[#0F6A4B]"
            {...loop(play, { opacity: [0, 0, 1, 1, 0] }, [0, 0.22, 0.28, 0.96, 1])}
          >
            Updated
          </motion.span>
        </span>
        <motion.span className="grid size-8 place-items-center rounded-full bg-[#1F5FA6] text-white" {...loop(play, { rotate: [0, 0, 360, 360, 360] }, [0, 0.06, 0.3, 0.96, 1])}>
          <RefreshCw size={15} strokeWidth={2.25} />
        </motion.span>
      </div>
      <Bar w="78%" className="mt-3 h-3 bg-[#0B2153]" />
      <div className="mt-3 space-y-2">
        {["100%", "86%", "94%", "58%"].map((w, i) => (
          <span key={w} className="relative block h-2">
            <Bar w={w} className="absolute inset-0" />
            {i !== 2 && (
              <motion.span
                className="absolute inset-y-0 left-0 origin-left rounded-full bg-[#5FB4D0]"
                style={{ width: w }}
                {...loop(play, { scaleX: [0, 0, 1, 1, 0] }, [0, 0.24 + i * 0.05, 0.36 + i * 0.05, 0.96, 1])}
              />
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

/** priorities in order: now, next, later */
function Roadmap({ play }: P) {
  const rows = [
    { t: "Now", w: "58%", x: "0%", c: "bg-[#1F5FA6] text-white" },
    { t: "Next", w: "54%", x: "24%", c: "bg-[#5FB4D0] text-[#06163F]" },
    { t: "Later", w: "50%", x: "50%", c: "bg-[#CDEFF8] text-[#174E8C]" },
  ];
  return (
    <div className={cn(sheet, "relative w-full max-w-[14.5rem] overflow-hidden p-3.5")}>
      <div aria-hidden className="absolute inset-y-0 right-3.5 left-3.5 grid grid-cols-4">
        {[0, 1, 2, 3].map((k) => (
          <span key={k} className={cn("border-[#EDF2F7]", k > 0 && "border-l")} />
        ))}
      </div>
      <ul className="relative space-y-2.5">
        {rows.map((r, i) => (
          <li key={r.t} className="relative rounded-lg bg-[#F1F5F9]/80" style={{ paddingLeft: r.x }}>
            <motion.span
              className={cn("flex h-8 items-center rounded-lg px-3 text-[13px] font-semibold", r.c)}
              style={{ width: `calc(${r.w} / (1 - ${parseFloat(r.x) / 100}))`, maxWidth: "100%" }}
              {...loop(play, { clipPath: ["inset(0 100% 0 0 round 8px)", "inset(0 100% 0 0 round 8px)", "inset(0 0% 0 0 round 8px)", "inset(0 0% 0 0 round 8px)", "inset(0 100% 0 0 round 8px)"] }, [0, 0.02 + i * 0.12, 0.14 + i * 0.12, 0.95, 1])}
            >
              {r.t}
            </motion.span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const SCENES: ((p: P) => ReactNode)[] = [Crawl, Answer, Entity, Cited, Local, Monitor, Refresh, Roadmap];

/** the picture for capability `i`, centred in its panel */
export function CapabilityScene({ i, play }: { i: number; play: boolean }) {
  const Scene = SCENES[i % SCENES.length];
  return (
    <div aria-hidden className="absolute inset-0 grid place-items-center px-5">
      {/* dealt unevenly, so the eight never clear at the same moment */}
      <Scene play={play && ((i * 3) % 8) * 0.35} />
    </div>
  );
}
