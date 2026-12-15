"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { Check, Search, ShieldCheck, Star } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ServicePageProps } from "../pages/types";
import { Glow } from "@/components/ui/atmosphere";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { GoogleMark, OverviewMark } from "@/components/visuals/platforms/marks";
import { useHydrated } from "@/lib/use-hydrated";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Heading, Rise, pad2 } from "../parts";

/**
 * 01 SEO intro as a journey: four scenes, one per point, joined by a line that
 * fills from a search to "You're found". Each scene completes when the line
 * reaches it; after the last one the whole path holds, then starts again. It
 * plays on its own while on screen, and any step can be picked.
 * Phones and tablets show one scene at a time with the list of steps.
 */
const STEP = 2600;
const HOLD = 3800;

export function SeoIntro({ page }: ServicePageProps) {
  const { intro } = page;
  const points = intro.points;
  const last = points.length - 1;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduce = useSafeReducedMotion();
  const hydrated = useHydrated();
  const [step, setStep] = useState(0);
  // reduced motion: the finished path, at rest
  const still = hydrated && reduce;
  const [picked, setPicked] = useState<number | null>(null);
  const at = still ? (picked ?? last) : step;

  useEffect(() => {
    if (!inView || reduce) return;
    const t = setTimeout(() => setStep((s) => (s === last ? 0 : s + 1)), step === last ? HOLD : STEP);
    return () => clearTimeout(t);
  }, [inView, reduce, step, last]);

  const pick = (i: number) => {
    setStep(i);
    setPicked(i);
  };

  return (
    <section className="relative overflow-clip bg-surface py-[clamp(4rem,11svh,7rem)] text-ink max-md:py-12">
      <Glow tone="ice" className="-top-[16vw] -left-[20vw] size-[54vw]" />
      <Glow tone="brand" className="-right-[20vw] -bottom-[24vw] size-[44vw]" drift={50} />
      <div className="relative container-x">
        <Rise>
          <p className="mono-label text-slate">
            <span className="text-brand">01</span>&nbsp;&nbsp;{intro.label}
          </p>
        </Rise>
        <div className="mt-5 grid gap-x-12 gap-y-4 max-md:mt-3 lg:grid-cols-12 lg:items-end">
          <Heading lines={intro.lines} className="text-[clamp(2.1rem,min(3.8vw,7svh),4.25rem)] leading-[1.02] tracking-[-0.04em] lg:col-span-7" />
          <Rise delay={0.15} className="lg:col-span-5">
            <p className="max-w-[34rem] text-[17px] leading-relaxed text-slate max-md:text-[16px]">{intro.body}</p>
          </Rise>
        </div>

        <div
          ref={ref}
          className="relative mt-[clamp(1.75rem,5svh,3rem)] overflow-hidden rounded-[clamp(1.25rem,2vw,1.75rem)] border border-line bg-[linear-gradient(180deg,#E3F3FA,#F3F8FC_62%)] max-md:mt-6 night:bg-[linear-gradient(180deg,#10234A,#0B1428_70%)]"
        >
          {/* ---------- desktop: the whole path ---------- */}
          <div className="hidden px-[clamp(1.25rem,2.4vw,2.5rem)] pt-[clamp(2rem,5svh,3rem)] pb-[clamp(1.75rem,4.5svh,2.75rem)] lg:block">
            <div aria-hidden className="grid h-[13.5rem] grid-cols-4 items-end gap-[clamp(0.9rem,1.8vw,1.75rem)]">
              {points.map((p, i) => (
                <motion.div
                  key={p.title}
                  className="min-w-0"
                  initial={false}
                  animate={{ y: i === at ? -8 : 0, opacity: i <= at ? 1 : 0.55 }}
                  transition={{ duration: 0.6, ease: ease.out }}
                >
                  <Scene i={i} done={i <= at} />
                </motion.div>
              ))}
            </div>

            {/* the line, its nodes and the steps */}
            <div className="relative mt-7">
              <span aria-hidden className="absolute top-[21px] right-[12.5%] left-[12.5%] h-[3px] rounded-full bg-brand/15 night:bg-white/15" />
              <motion.span
                aria-hidden
                className="absolute top-[21px] right-[12.5%] left-[12.5%] h-[3px] origin-left rounded-full bg-brand"
                initial={false}
                animate={{ scaleX: at / last }}
                transition={{ duration: still ? 0 : 0.9, ease: [0.65, 0, 0.35, 1] }}
              />
              <ol className="relative grid grid-cols-4 gap-[clamp(0.9rem,1.8vw,1.75rem)]">
                {points.map((p, i) => (
                  <li key={p.title}>
                    <button
                      type="button"
                      aria-pressed={i === at}
                      onClick={() => pick(i)}
                      className="group flex w-full cursor-pointer flex-col items-center rounded-2xl text-center outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                    >
                      <Node n={i + 1} on={i <= at} now={i === at} />
                      <span className="mt-4 font-display text-[clamp(1.05rem,1.45vw,1.4rem)] leading-[1.15] font-medium tracking-[-0.02em] text-ink">
                        {p.title}
                      </span>
                      <span className="mt-2 max-w-[17rem] text-[15px] leading-normal text-slate">{p.text}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* ---------- phones and tablets: one scene, then the steps (beside it on tablets) ---------- */}
          <div className="p-4 md:grid md:grid-cols-2 md:items-center md:gap-10 md:p-8 lg:hidden">
            <div aria-hidden className="relative h-[11.75rem]">
              <AnimatePresence initial={false}>
                <motion.div
                  key={at}
                  className="absolute inset-0 grid place-items-center"
                  initial={still ? false : { opacity: 0, x: 36 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={still ? undefined : { opacity: 0, x: -36 }}
                  transition={{ duration: 0.45, ease: ease.out }}
                >
                  <div className="w-full max-w-[17.5rem]">
                    <Scene i={at} done />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
            <ol className="relative mt-4 md:mt-0">
              <span aria-hidden className="absolute top-5 bottom-5 left-[17px] w-[2px] bg-brand/15 night:bg-white/15" />
              {points.map((p, i) => (
                <li key={p.title}>
                  <button type="button" aria-expanded={i === at} onClick={() => pick(i)} className="flex w-full gap-3.5 py-1.5 text-left">
                    <Node n={i + 1} on={i <= at} now={i === at} small />
                    <span className="min-w-0 flex-1 pt-1.5">
                      <span className={cn("block text-[16px] leading-snug font-medium transition-colors duration-300", i === at ? "text-ink" : "text-slate")}>
                        {p.title}
                      </span>
                      {/* every step keeps the open one's height in the list, so nothing below moves */}
                      <span
                        className={cn(
                          "grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                          i === at ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                        )}
                      >
                        <span className="min-h-0 overflow-hidden">
                          <span className="block min-h-[4.4rem] pt-1 text-[15px] leading-normal text-slate">{p.text}</span>
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

function Node({ n, on, now, small }: { n: number; on: boolean; now: boolean; small?: boolean }) {
  return (
    <span className={cn("relative grid shrink-0 place-items-center", small ? "size-9" : "size-11")}>
      {now && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-brand/25 [animation-duration:1.8s]" />}
      <span
        className={cn(
          "relative grid size-full place-items-center rounded-full font-display text-[15px] font-semibold tabular-nums transition-colors duration-500",
          on ? "bg-brand text-white" : "border-2 border-brand/25 bg-surface text-brand group-hover:border-brand night:border-white/25",
        )}
      >
        {small ? n : pad2(n)}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* the four scenes: plain UI pieces that fill in when `done`            */
/* ------------------------------------------------------------------ */

const card = "keep-light relative rounded-2xl border border-[#D9E4EE] bg-white p-3.5 text-[#0B1220] shadow-[0_22px_44px_-24px_rgba(6,22,63,0.45)]";

/** pops in once the scene is done, in order */
function Pop({ done, i = 0, className, children }: { done: boolean; i?: number; className?: string; children: ReactNode }) {
  return (
    <motion.span
      className={className}
      initial={false}
      animate={done ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }}
      transition={done ? { type: "spring", stiffness: 420, damping: 22, delay: 0.25 + i * 0.22 } : { duration: 0.25 }}
    >
      {children}
    </motion.span>
  );
}

const Badge = ({ children }: { children: ReactNode }) => (
  <span className="absolute -top-3 -right-2 grid size-9 place-items-center rounded-xl bg-brand text-white shadow-[0_10px_20px_-8px_rgba(31,95,166,0.9)]">
    {children}
  </span>
);

const Tick = () => (
  <span className="grid size-[18px] place-items-center rounded-full bg-[#15835E] text-white">
    <Check size={12} strokeWidth={3} />
  </span>
);

const Bar = ({ w, className }: { w: string; className?: string }) => (
  <span className={cn("block h-2 rounded-full bg-[#E2EAF2]", className)} style={{ width: w }} />
);

function Scene({ i, done }: { i: number; done: boolean }) {
  switch (i) {
    case 0: // search intent
      return (
        <div className={card}>
          <Badge>
            <Search size={17} strokeWidth={2.25} />
          </Badge>
          <p className="flex items-center gap-2 rounded-full border border-[#D9E4EE] px-3 py-2 text-[13px] font-medium whitespace-nowrap">
            <Search size={14} className="shrink-0 text-[#5B6B80]" />
            <span className="truncate">best freight company</span>
          </p>
          <ul className="mt-2.5 space-y-1.5">
            {["Relevant keywords", "Search intent", "User questions"].map((t, k) => (
              <li key={t} className="flex items-center justify-between gap-2 rounded-lg bg-[#F1F6FA] px-3 py-1.5 text-[13px] font-medium">
                <span className="truncate">{t}</span>
                <Pop done={done} i={k} className="shrink-0">
                  <Tick />
                </Pop>
              </li>
            ))}
          </ul>
        </div>
      );
    case 1: // technically sound: a laptop running its checks
      return (
        <div className="relative">
          <div className="rounded-t-2xl border-[5px] border-b-0 border-[#C9D6E4] bg-[#06163F] px-3.5 py-3.5 text-white night:border-[#42557A]">
            <p className="flex items-center justify-between text-[12px] text-white/70">
              yourbusiness.com
              <span className="size-2 rounded-full bg-[#3EE6A8]" />
            </p>
            <ul className="mt-2.5 space-y-2">
              {["Site speed", "Mobile friendly", "Structured data", "Clean code"].map((t, k) => (
                <li key={t} className="flex items-center gap-2 text-[13px] font-medium">
                  <span className="relative grid size-[18px] shrink-0 place-items-center rounded-full bg-white/15">
                    <Pop done={done} i={k} className="absolute inset-0">
                      <span className="grid size-full place-items-center rounded-full bg-[#3EE6A8] text-[#06163F]">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    </Pop>
                  </span>
                  <span className="truncate">{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="-mx-2 h-3 rounded-b-xl bg-[#B4C4D6] night:bg-[#5A6E95]" />
        </div>
      );
    case 2: // trust: a review, then the signals behind it
      return (
        <div className={card}>
          <Badge>
            <ShieldCheck size={18} strokeWidth={2} />
          </Badge>
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#CDEFF8] font-display text-[14px] font-semibold text-[#174E8C]">M</span>
            <span className="min-w-0">
              <span className="relative flex gap-0.5 text-[#DDE5ED]">
                {[0, 1, 2, 3, 4].map((k) => (
                  <span key={k} className="relative size-4">
                    <Star size={16} className="absolute inset-0 fill-current" />
                    <Pop done={done} i={k * 0.6} className="absolute inset-0 text-[#F5B83D]">
                      <Star size={16} className="fill-current" />
                    </Pop>
                  </span>
                ))}
              </span>
              <span className="mt-0.5 block truncate text-[13px] text-[#4A5A70]">Verified review</span>
            </span>
          </div>
          <p className="mt-2.5 text-[13px] leading-snug">On time, every time. Clear updates from start to finish.</p>
          <p className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[#E6EDF3] pt-2.5">
            {["Reviews", "Authority", "E-E-A-T"].map((t, k) => (
              <Pop key={t} done={done} i={2 + k} className="rounded-full bg-[#EAF4FA] px-2 py-0.5 text-[12px] font-medium text-[#174E8C]">
                {t}
              </Pop>
            ))}
          </p>
        </div>
      );
    default: // found, on Google and in the AI answer
      return (
        <div className={card}>
          <Badge>
            <OverviewMark className="size-[18px] text-white" />
          </Badge>
          <p className="flex items-center gap-2 text-[13px] font-medium">
            <GoogleMark className="size-4" /> Search
            <span className="text-[#A9B6C4]">+</span>
            <OverviewMark className="size-3.5" /> AI
          </p>
          <motion.div
            className="relative mt-2.5 rounded-xl border-2 p-2.5"
            initial={false}
            animate={done ? { borderColor: "#1F5FA6", backgroundColor: "#EAF6FB" } : { borderColor: "#E2EAF2", backgroundColor: "#FFFFFF" }}
            transition={{ duration: 0.5, delay: done ? 0.2 : 0 }}
          >
            <p className="truncate text-[12px] text-[#4A5A70]">yourbusiness.com</p>
            <p className="truncate text-[14px] font-semibold text-[#174E8C]">Your business</p>
            <Bar w="82%" className="mt-1.5" />
          </motion.div>
          <div className="mt-2.5 flex items-center gap-2.5">
            <Pop done={done} i={2} className="shrink-0">
              <span className="flex items-center gap-1.5 rounded-full bg-[#1F5FA6] py-1.5 pr-3 pl-2 text-[13px] font-semibold text-white">
                <Check size={15} strokeWidth={3} /> You&apos;re found
              </span>
            </Pop>
            <span className="flex-1 space-y-1.5">
              <Bar w="100%" />
              <Bar w="70%" />
            </span>
          </div>
        </div>
      );
  }
}
