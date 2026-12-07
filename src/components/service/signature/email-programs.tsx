"use client";

import { AnimatePresence, motion, useAnimationFrame, useInView, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { Check, Mail, MailOpen, MousePointerClick, Zap } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { ChapterHead } from "@/components/ui/chapter-head";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { cn } from "@/lib/utils";
import { Heading, Rise, pad2 } from "../parts";
import { Glow } from "@/components/ui/atmosphere";

/**
 * What each program actually sends, index-aligned with `signature.items`:
 * the event that starts it, three emails (day, subject, preview) and the
 * outcome it aims for. Illustrative copy from "Your Business", no metrics.
 */
const SEQUENCES = [
  {
    trigger: "Someone joins your list",
    mails: [
      { day: "Day 0", subject: "Welcome in. Here's what to expect", preview: "What we send, how often, and the guide new readers like most." },
      { day: "Day 2", subject: "The three things customers ask first", preview: "Quick answers to the questions people have before they choose us." },
      { day: "Day 5", subject: "Ready when you are", preview: "Pick a time for a free consultation, or just reply with a question." },
    ],
    outcome: "First action taken",
  },
  {
    trigger: "Downloads a guide",
    mails: [
      { day: "Day 0", subject: "Your guide, plus one tip to start", preview: "The guide you asked for, with the first step most teams take next." },
      { day: "Day 4", subject: "How a business like yours approached it", preview: "The decisions, the trade-offs and what changed afterwards." },
      { day: "Day 9", subject: "Want a second opinion on your plan?", preview: "Book 20 minutes with a specialist and bring your questions." },
    ],
    outcome: "Books a call",
  },
  {
    trigger: "Browses the new collection",
    mails: [
      { day: "Day 0", subject: "The new collection is here", preview: "A first look for subscribers, with early access before launch." },
      { day: "Day 1", subject: "Still thinking it over?", preview: "The pieces you viewed, with sizing help and free returns." },
      { day: "Day 3", subject: "Early access closes tonight", preview: "Your subscriber price ends at midnight. Order in a few taps." },
    ],
    outcome: "Order placed",
  },
  {
    trigger: "A service changes",
    mails: [
      { day: "Day 0", subject: "What's new this month", preview: "Three improvements you asked for, and how to use them in a minute." },
      { day: "Day 7", subject: "A quick tour of the new booking flow", preview: "Step by step, so nothing feels unfamiliar next time you book." },
      { day: "Day 14", subject: "Tell us what you think", preview: "One question, one click. Your answer shapes what we build next." },
    ],
    outcome: "Comes back",
  },
  {
    trigger: "Goes quiet for a few months",
    mails: [
      { day: "Day 0", subject: "We haven't heard from you in a while", preview: "What changed since your last visit, in case it's useful now." },
      { day: "Day 4", subject: "Choose what you want to hear about", preview: "Pick your topics and how often, or take a break from our emails." },
      { day: "Day 10", subject: "Should we stay in touch?", preview: "One click keeps you subscribed. No reply and we'll stop writing." },
    ],
    outcome: "Back in touch",
  },
  {
    trigger: "Makes a purchase",
    mails: [
      { day: "Day 0", subject: "Thanks for your order", preview: "Everything you need to get started, and who to ask for help." },
      { day: "Day 14", subject: "Getting the most from your purchase", preview: "Care tips and small things most customers wish they knew sooner." },
      { day: "Day 45", subject: "Time for a refill?", preview: "Reorder in two taps, with your usual details already filled in." },
    ],
    outcome: "Buys again",
  },
] as const;

/** ms each program stays on stage when untouched */
const DWELL = 9000;
/** ms into a program when each beat happens: trigger, mail 1, opened, mail 2, opened, mail 3, clicked, outcome */
const BEATS = [0, 500, 1300, 1900, 2700, 3300, 4100, 4700];
const FINAL = BEATS.length - 1;

/**
 * Email signature: the six lifecycle programs as a list beside a live inbox.
 * The list picks the program (hover, focus or click; it advances by itself
 * every few seconds when untouched and pauses while the pointer or focus is
 * inside). The inbox stages that program: the customer's action, then three
 * emails from "Your Business" arriving down a path a few days apart, an
 * envelope travelling to each, opens and the final click marked, ending in
 * the outcome. Time based, never tied to the scroll. Phones and touch: every
 * program stacked with its three subject lines. Reduced motion: fully shown,
 * no auto advance.
 * `signature.tokens[i]` = "Trigger > Step > Outcome" for `signature.items[i]`.
 */
export function EmailProgramsSignature({ page }: { page: ServicePage }) {
  const sig = page.signature;
  const calm = useCalmMotion();

  return (
    <section className="relative overflow-clip bg-mist py-[clamp(4.5rem,13svh,8.5rem)] text-ink">
      <Glow tone="brand" className="top-[30%] -right-[24vw] size-[58vw]" />
      <Glow tone="ice" className="-bottom-[20vw] -left-[18vw] size-[44vw]" drift={50} />
      <div className="relative container-x">
        <ChapterHead index="03" label={sig.label} note={`${sig.items.length} programs`} />

        <div className="mt-[clamp(2rem,6svh,4rem)] grid gap-6 lg:grid-cols-12 lg:items-end">
          <Heading lines={sig.lines} className="lg:col-span-7" />
          <Rise delay={0.2} className="lg:col-span-4 lg:col-start-9">
            <p className="max-w-[26rem] text-[17px] leading-relaxed text-slate">{sig.body}</p>
          </Rise>
        </div>

        {calm ? <Stacked sig={sig} /> : <Stage sig={sig} />}
      </div>
    </section>
  );
}

type Sig = ServicePage["signature"];

const outcomeWord = (sig: Sig, i: number) => {
  const steps = (sig.tokens?.[i] ?? "").split(">").map((s) => s.trim()).filter(Boolean);
  return steps[steps.length - 1] ?? "";
};

function Stage({ sig }: { sig: Sig }) {
  const reduce = useSafeReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap, { margin: "-15% 0px -15% 0px" });
  const [active, setActive] = useState(0);
  const [beat, setBeat] = useState(0);
  const [held, setHeld] = useState(false);
  const elapsed = useRef(0);
  const beatRef = useRef(0);
  const progress = useMotionValue(0);
  const n = Math.min(sig.items.length, SEQUENCES.length);

  // one clock drives the sequence beats and the auto advance; it stops off screen or while held
  useAnimationFrame((_, delta) => {
    if (reduce || !inView) return;
    if (!held) elapsed.current += Math.min(delta, 64);
    const t = elapsed.current;
    let b = 0;
    BEATS.forEach((ms, k) => {
      if (t >= ms) b = k;
    });
    if (b !== beatRef.current) {
      beatRef.current = b;
      setBeat(b);
    }
    progress.set(Math.min(1, t / DWELL));
    if (t >= DWELL) {
      elapsed.current = 0;
      beatRef.current = 0;
      setBeat(0);
      setActive((a) => (a + 1) % n);
    }
  });

  const pick = (i: number) => {
    if (i === active) return;
    elapsed.current = 0;
    beatRef.current = 0;
    progress.set(0);
    setBeat(0);
    setActive(i);
  };

  const shown = reduce ? FINAL : beat;

  return (
    <div
      ref={wrap}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
      }}
      className="mt-[clamp(2.5rem,7svh,4.5rem)] grid gap-10 lg:grid-cols-12 lg:items-start"
    >
      <ol className="flex flex-col lg:col-span-5" aria-label={`${sig.label}: choose one`}>
        {sig.items.slice(0, n).map((it, i) => {
          const on = i === active;
          return (
            <li key={it.title} className="border-t border-line last:border-b">
              <button
                type="button"
                aria-pressed={on}
                aria-controls="email-program-stage"
                onClick={() => pick(i)}
                onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}
                onFocus={() => pick(i)}
                className="group flex w-full items-start gap-4 py-[clamp(0.85rem,2.2svh,1.25rem)] text-left outline-none"
              >
                <Ring on={on} progress={progress} paused={held || reduce} index={i} />
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block font-display text-[clamp(1.3rem,1.9vw,1.85rem)] leading-[1.1] font-medium tracking-[-0.03em] transition-colors duration-300",
                      on ? "text-ink" : "text-slate group-hover:text-ink group-focus-visible:text-ink",
                    )}
                  >
                    {it.title}
                  </span>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.span
                        key="text"
                        initial={reduce ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduce ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="block overflow-hidden"
                      >
                        <span className="block max-w-[26rem] pt-2 text-[16px] leading-relaxed text-slate">{it.text}</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div
        id="email-program-stage"
        aria-label={`${sig.items[active]?.title}: what it sends`}
        className="relative rounded-[clamp(1.25rem,2.2vw,2rem)] border border-line bg-surface p-[clamp(1.1rem,2.2vw,2rem)] shadow-soft lg:col-span-7"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <Sequence seq={SEQUENCES[active]} outcome={outcomeWord(sig, active)} beat={shown} reduce={reduce} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** the number in the list, ringed by the time left before the next program */
function Ring({ on, progress, paused, index }: { on: boolean; progress: MotionValue<number>; paused: boolean; index: number }) {
  const dash = useTransform(progress, (p) => 1 - p);
  return (
    <span className="relative mt-0.5 grid size-10 shrink-0 place-items-center">
      <svg aria-hidden viewBox="0 0 40 40" className="absolute inset-0 size-full -rotate-90">
        <circle cx="20" cy="20" r="18" fill="none" strokeWidth="1.5" className={on ? "stroke-brand/20" : "stroke-line"} />
        {on && !paused && (
          <motion.circle cx="20" cy="20" r="18" fill="none" strokeWidth="1.75" strokeLinecap="round" className="stroke-brand" pathLength={1} strokeDasharray="1 1" style={{ strokeDashoffset: dash }} />
        )}
        {on && paused && <circle cx="20" cy="20" r="18" fill="none" strokeWidth="1.75" className="stroke-brand" />}
      </svg>
      <span className={cn("mono-label tabular-nums transition-colors duration-300", on ? "text-brand" : "text-slate")}>{pad2(index + 1)}</span>
    </span>
  );
}

type Seq = (typeof SEQUENCES)[number];

/** trigger, three mails and the outcome down one path, with an envelope travelling between them */
function Sequence({ seq, outcome, beat, reduce }: { seq: Seq; outcome: string; beat: number; reduce: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [ys, setYs] = useState<number[]>([]);

  useLayoutEffect(() => {
    const b = box.current;
    if (!b) return;
    const measure = () => {
      const top = b.getBoundingClientRect().top;
      const els = [...b.querySelectorAll<HTMLElement>("[data-node]")].sort((x, z) => Number(x.dataset.node) - Number(z.dataset.node));
      setYs(els.map((el) => el.getBoundingClientRect().top + el.offsetHeight / 2 - top));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(b);
    return () => ro.disconnect();
  }, []);

  // which row the envelope has reached: trigger, mail 1 to 3, outcome
  const at = beat >= 7 ? 4 : beat >= 5 ? 3 : beat >= 3 ? 2 : beat >= 1 ? 1 : 0;
  const mailIn = (k: number) => beat >= 1 + k * 2;
  const mark = (k: number) => beat >= 2 + k * 2;
  const done = beat >= 7;
  const y = ys[at] ?? 0;
  const first = ys[0] ?? 0;
  const last = ys[4] ?? 0;

  return (
    <div ref={box} className="relative pl-[3.25rem]">
      {/* the path: a quiet rail, filled in brand up to the envelope */}
      <span aria-hidden className="absolute left-[1.1rem] w-px bg-line" style={{ top: first, height: Math.max(0, last - first) }} />
      <motion.span
        aria-hidden
        className="absolute left-[1.1rem] w-px origin-top bg-brand"
        style={{ top: first }}
        initial={false}
        animate={{ height: Math.max(0, y - first) }}
        transition={{ duration: reduce ? 0 : 0.55, ease: [0.65, 0, 0.35, 1] }}
      />
      {!reduce && ys.length > 0 && (
        <motion.span
          aria-hidden
          className="absolute left-[1.1rem] z-10 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-brand text-white shadow-[0_8px_20px_-8px_rgba(31,95,166,0.7)]"
          initial={false}
          animate={{ top: y }}
          transition={{ duration: 0.55, ease: [0.65, 0, 0.35, 1] }}
        >
          {done ? <Check size={16} strokeWidth={2.4} /> : <Mail size={16} strokeWidth={2.2} />}
        </motion.span>
      )}

      {/* trigger */}
      <div className="relative flex min-h-12 items-center">
        <span data-node={0} aria-hidden className="absolute -left-[2.15rem] size-2.5 -translate-x-1/2 rounded-full bg-brand" />
        <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="mono-label flex items-center gap-1.5 text-brand">
            <Zap size={13} strokeWidth={2.2} aria-hidden />
            Trigger
          </span>
          <span className="font-display text-[clamp(1.1rem,1.4vw,1.3rem)] font-medium tracking-[-0.02em] text-ink">{seq.trigger}</span>
        </p>
      </div>

      {/* the three mails */}
      <ol className="mt-3 flex flex-col gap-3">
        {seq.mails.map((m, k) => {
          const isIn = mailIn(k);
          const lastMail = k === seq.mails.length - 1;
          return (
            <li key={m.subject} className="relative">
              <span
                data-node={k + 1}
                aria-hidden
                className={cn(
                  "absolute top-1/2 -left-[2.15rem] size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-300",
                  isIn ? "bg-brand" : "bg-line",
                )}
              />
              <motion.div
                initial={false}
                animate={isIn ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0.4, y: 6, scale: 0.985 }}
                transition={{ duration: reduce ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
                className={cn(
                  "flex items-start gap-3 rounded-[16px] border px-4 py-3 transition-colors duration-500",
                  isIn ? "border-line bg-mist" : "border-transparent bg-mist/60",
                )}
              >
                <span aria-hidden className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-brand font-display text-[14px] font-semibold text-white">
                  Y
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="text-[14px] font-semibold text-ink">Your Business</span>
                    <span className="mono-label text-slate">{m.day}</span>
                  </span>
                  <span className="mt-1 block truncate text-[16px] font-semibold tracking-[-0.01em] text-ink">{m.subject}</span>
                  <span className="mt-0.5 block truncate text-[15px] text-slate">{m.preview}</span>
                </span>
                <span
                  className={cn(
                    "mono-label mt-0.5 hidden w-[7.25rem] shrink-0 items-center justify-center gap-1.5 rounded-full py-1 transition-opacity duration-300 sm:flex",
                    lastMail ? "bg-brand text-white" : "bg-brand/10 text-brand night:bg-brand/25",
                    mark(k) ? "opacity-100" : "opacity-0",
                  )}
                >
                  {lastMail ? <MousePointerClick size={13} strokeWidth={2.2} aria-hidden /> : <MailOpen size={13} strokeWidth={2.2} aria-hidden />}
                  {lastMail ? "Clicked" : "Opened"}
                </span>
              </motion.div>
            </li>
          );
        })}
      </ol>

      {/* outcome */}
      <div className="relative mt-3 flex min-h-12 items-center">
        <span
          data-node={4}
          aria-hidden
          className={cn("absolute -left-[2.15rem] size-2.5 -translate-x-1/2 rounded-full transition-colors duration-300", done ? "bg-brand" : "bg-line")}
        />
        <motion.p
          initial={false}
          animate={done ? { opacity: 1, x: 0 } : { opacity: 0.4, x: -6 }}
          transition={{ duration: reduce ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-baseline gap-x-3 gap-y-1"
        >
          <span className="mono-label text-brand">Outcome</span>
          <span className="font-display text-[clamp(1.35rem,1.9vw,1.85rem)] font-medium tracking-[-0.03em] text-ink">
            <span className="em-serif text-brand">{outcome}</span>
            <span className="text-slate">, {seq.outcome.toLowerCase()}</span>
          </span>
        </motion.p>
      </div>
    </div>
  );
}

/** phones and touch: every program with its three subject lines, nothing timed */
function Stacked({ sig }: { sig: Sig }) {
  const n = Math.min(sig.items.length, SEQUENCES.length);
  return (
    <ol className="mt-10 flex flex-col">
      {sig.items.slice(0, n).map((it, i) => {
        const seq = SEQUENCES[i];
        return (
          <li key={it.title} className="border-t border-line py-7 last:border-b">
            <Rise>
              <p className="flex items-baseline gap-3">
                <span className="mono-label text-brand tabular-nums">{pad2(i + 1)}</span>
                <span className="font-display text-[clamp(1.4rem,6vw,1.75rem)] leading-[1.1] font-medium tracking-[-0.03em]">{it.title}</span>
              </p>
              <p className="mt-2 text-[16px] leading-relaxed text-slate">{it.text}</p>
              <p className="mono-label mt-4 flex items-center gap-1.5 text-brand">
                <Zap size={13} strokeWidth={2.2} aria-hidden />
                {seq.trigger}
              </p>
              <ul className="mt-3 flex flex-col gap-2">
                {seq.mails.map((m) => (
                  <li key={m.subject} className="flex items-baseline gap-3 rounded-[14px] bg-surface px-4 py-3">
                    <span className="mono-label w-[4.5rem] shrink-0 text-slate">{m.day}</span>
                    <span className="text-[15px] font-semibold text-ink">{m.subject}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[16px] text-ink">
                <span className="em-serif text-[1.2em] text-brand">{outcomeWord(sig, i)}</span>
                <span className="text-slate">, {seq.outcome.toLowerCase()}</span>
              </p>
            </Rise>
          </li>
        );
      })}
    </ol>
  );
}
