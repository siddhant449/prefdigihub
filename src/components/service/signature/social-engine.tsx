"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { ChapterHead } from "@/components/ui/chapter-head";
import { useDarkZone } from "@/lib/page-theme";
import { cn } from "@/lib/utils";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Heading, Rise, pad2 } from "../parts";

/**
 * Social signature, the page's navy chapter: "one idea, many formats".
 * One example idea sits in a frame that re-shapes itself into each format
 * (aspect ratio + the platform's own chrome) while the idea stays the same.
 * The formats list drives it: it steps on its own while in view (desktop),
 * and any format can be picked. Below, the plan → repurpose loop as one line.
 */
type Kind = "post" | "video" | "carousel" | "story" | "article";
const FORMAT: Record<string, { ratio: number; label: string; kind: Kind }> = {
  "LinkedIn post": { ratio: 1.2, label: "6:5", kind: "post" },
  "Instagram Reel": { ratio: 9 / 16, label: "9:16", kind: "video" },
  "Instagram carousel": { ratio: 4 / 5, label: "4:5", kind: "carousel" },
  Story: { ratio: 9 / 16, label: "9:16", kind: "story" },
  "Website article": { ratio: 16 / 10, label: "16:10", kind: "article" },
  "YouTube Short": { ratio: 9 / 16, label: "9:16", kind: "video" },
  "Facebook post": { ratio: 1, label: "1:1", kind: "post" },
};
const fallback = { ratio: 1, label: "1:1", kind: "post" as Kind };

/** Illustrative example idea, the same in every frame. */
const IDEA = "The one question every customer asks before buying";

export function SocialEngineSignature({ page }: { page: ServicePage }) {
  const sig = page.signature;
  const formats = sig.tokens ?? [];
  const ref = useRef<HTMLElement>(null);
  useDarkZone(ref);

  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, { margin: "-20% 0px -20% 0px" });
  const calm = useCalmMotion();
  const [on, setOn] = useState(0);
  const [picked, setPicked] = useState(false);

  useEffect(() => {
    if (!inView || calm || picked || formats.length < 2) return;
    const t = setInterval(() => setOn((o) => (o + 1) % formats.length), 2800);
    return () => clearInterval(t);
  }, [inView, calm, picked, formats.length]);

  return (
    <section ref={ref} data-surface="dark" className="relative overflow-hidden bg-navy py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-white">
      <div className="container-x relative">
        <ChapterHead index="03" label={sig.label} note={`${formats.length} formats, one idea`} tone="dark" />

        <div className="mt-[clamp(2rem,6svh,4rem)] max-md:mt-7 grid gap-12 max-md:gap-6 grid-cols-[minmax(0,1fr)] lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="lg:col-span-5">
            <Heading lines={sig.lines} accentClass="em-serif text-ice" className="text-[clamp(2.4rem,min(4.6vw,8svh),5rem)]" />
            <Rise delay={0.15}>
              <p className="mt-6 max-w-[30rem] text-[17px] leading-relaxed max-md:text-[16px] text-white/75">{sig.body}</p>
            </Rise>

            <Rise delay={0.2}>
              <ul className="mt-8 max-md:mt-6 border-b border-white/15 max-md:border-b-0 phone-chips" aria-label="Formats">
                {formats.map((f, i) => {
                  const active = i === on;
                  return (
                    <li key={f}>
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setOn(i);
                          setPicked(true);
                        }}
                        className={cn(
                          "flex w-full items-center justify-between gap-4 border-t border-white/15 py-3 text-left transition-colors duration-300",
                          "max-md:min-h-11 max-md:rounded-full max-md:border max-md:px-4 max-md:py-1.5 max-md:whitespace-nowrap",
                          active ? "max-md:border-ice max-md:bg-white/10" : "max-md:border-white/20",
                          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice",
                          active ? "text-white" : "text-white/55 hover:text-white",
                        )}
                      >
                        <span className="flex items-center gap-3 font-display text-[clamp(1.05rem,1.4vw,1.25rem)] font-medium tracking-[-0.02em]">
                          <span
                            aria-hidden
                            className={cn("size-1.5 rounded-full bg-ice transition-[opacity,transform] duration-300", active ? "scale-100 opacity-100" : "scale-0 opacity-0")}
                          />
                          {f}
                        </span>
                        <span className={cn("mono-label transition-colors duration-300", active ? "text-ice" : "text-white/55")}>
                          {(FORMAT[f] ?? fallback).label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Rise>
          </div>

          <Rise delay={0.1} y={28} className="lg:col-span-7">
            <div ref={stage} aria-hidden className="relative mx-auto aspect-square w-full max-w-[min(32rem,64svh)] max-md:max-w-[19rem]">
              <Frame format={formats[on] ?? ""} />
            </div>
          </Rise>
        </div>

        {/* plan once → repurpose */}
        <ol className="mt-[clamp(3rem,9svh,5.5rem)] max-md:mt-8 grid gap-x-6 gap-y-8 border-t border-white/20 pt-8 max-sm:grid-cols-2 max-sm:gap-x-4 max-sm:gap-y-5 max-sm:pt-5 sm:grid-cols-2 lg:grid-cols-5" aria-label="How the engine runs">
          {sig.items.map((it, i) => (
            <li key={it.title}>
              <Rise delay={0.07 * i}>
                <span className="flex items-center gap-3">
                  <span className="mono-label text-ice">{pad2(i + 1)}</span>
                  {i < sig.items.length - 1 && <ArrowRight aria-hidden size={16} className="hidden text-white/40 lg:block" />}
                </span>
                <h3 className="mt-3 max-sm:mt-1 max-sm:text-[1.2rem] font-display text-[clamp(1.35rem,1.9vw,1.75rem)] leading-[1.1] font-medium tracking-[-0.03em]">{it.title}</h3>
                <p className="mt-2 max-w-[18rem] text-[15px] leading-relaxed text-white/70 max-sm:mt-1 max-sm:leading-snug">{it.text}</p>
              </Rise>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** The frame fits inside a square stage: full width for landscape, full height for portrait. */
function Frame({ format }: { format: string }) {
  const reduce = useSafeReducedMotion();
  const f = FORMAT[format] ?? fallback;
  const w = f.ratio >= 1 ? 100 : f.ratio * 100;
  const h = f.ratio >= 1 ? 100 / f.ratio : 100;
  const dark = f.kind === "video";

  return (
    <motion.div
      className={cn(
        "keep-light absolute inset-0 m-auto overflow-hidden rounded-[1.25rem] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)] ring-1",
        dark ? "bg-[#0b1220] text-white ring-white/15" : "bg-surface text-ink ring-white/10",
      )}
      initial={false}
      animate={{ width: `${w}%`, height: `${h}%` }}
      transition={{ duration: reduce ? 0 : 0.75, ease: [0.76, 0, 0.24, 1] }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={format}
          className="absolute inset-0 flex flex-col"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: reduce ? 0 : 0.35, delay: reduce ? 0 : 0.45 } }}
          exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.18 } }}
        >
          <Chrome kind={f.kind} />
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}

const Idea = ({ className }: { className?: string }) => (
  <p className={cn("font-display leading-[1.08] font-medium tracking-[-0.03em]", className)}>{IDEA}</p>
);

const Bar = ({ w, className }: { w: string; className?: string }) => (
  <span className={cn("block h-2 rounded-full bg-ink/10", className)} style={{ width: w }} />
);

function Chrome({ kind }: { kind: Kind }) {
  if (kind === "video")
    return (
      <>
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_30%_20%,rgba(59,156,187,0.45),transparent_60%),radial-gradient(90%_70%_at_80%_90%,rgba(31,95,166,0.55),transparent_65%)]" />
        <div className="absolute top-1/2 right-3 flex -translate-y-1/2 flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-7 rounded-full bg-white/18 ring-1 ring-white/25" />
          ))}
        </div>
        <div className="relative mt-auto p-5 pr-14">
          <span className="mono-label text-ice">@yourcompany</span>
          <Idea className="mt-2 text-[clamp(1.05rem,1.6vw,1.4rem)]" />
          <span className="mt-4 block h-[3px] overflow-hidden rounded-full bg-white/25">
            <span className="block h-full w-[38%] rounded-full bg-white" />
          </span>
        </div>
      </>
    );

  if (kind === "story")
    return (
      <div className="flex h-full flex-col bg-[linear-gradient(160deg,#a7e3f2_0%,#ffffff_55%)] p-4">
        <span className="grid grid-cols-4 gap-1">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={cn("h-[3px] rounded-full", i === 0 ? "bg-ink" : "bg-ink/20")} />
          ))}
        </span>
        <span className="mt-3 flex items-center gap-2">
          <span className="size-6 rounded-full bg-brand" />
          <span className="text-[13px] font-semibold">yourbrand</span>
        </span>
        <div className="my-auto">
          <Idea className="text-[clamp(1.15rem,1.8vw,1.5rem)]" />
        </div>
        <span className="rounded-full border border-ink/20 px-4 py-2 text-center text-[13px] font-semibold">Send message</span>
      </div>
    );

  if (kind === "carousel")
    return (
      <div className="flex h-full flex-col bg-[#eaf6fa] p-6">
        <span className="flex items-center justify-between">
          <span className="mono-label text-brand">@yourcompany</span>
          <span className="mono-label text-slate">1 / 5</span>
        </span>
        <div className="my-auto">
          <Idea className="text-[clamp(1.4rem,2.4vw,2rem)]" />
          <span className="mt-4 flex items-center gap-2 text-[14px] font-semibold text-brand">
            Swipe <ArrowRight size={15} />
          </span>
        </div>
        <span className="flex justify-center gap-1.5">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className={cn("size-1.5 rounded-full", i === 0 ? "bg-brand" : "bg-ink/20")} />
          ))}
        </span>
      </div>
    );

  if (kind === "article")
    return (
      <div className="flex h-full flex-col">
        <span className="flex items-center gap-1.5 border-b border-line bg-mist px-4 py-2.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-2 rounded-full bg-ink/15" />
          ))}
          <span className="ml-3 h-4 w-[45%] rounded-full bg-ink/[0.07]" />
        </span>
        <div className="flex flex-1 flex-col justify-center gap-3 px-[8%]">
          <span className="mono-label text-brand">Insights</span>
          <Idea className="max-w-[26rem] text-[clamp(1.3rem,2.2vw,1.9rem)]" />
          <span className="mt-1 space-y-2">
            <Bar w="92%" />
            <Bar w="76%" />
          </span>
        </div>
      </div>
    );

  // feed post (LinkedIn, Facebook)
  return (
    <div className="flex h-full flex-col p-5">
      <span className="flex items-center gap-3">
        <span className="size-9 rounded-full bg-brand" />
        <span className="flex flex-col gap-1.5">
          <span className="text-[14px] leading-none font-semibold">@yourcompany</span>
          <Bar w="5rem" className="h-1.5" />
        </span>
      </span>
      <span className="mt-4 space-y-2">
        <Bar w="94%" />
        <Bar w="70%" />
      </span>
      <div className="mt-4 flex flex-1 items-end rounded-xl bg-[linear-gradient(150deg,#06163f,#1f5fa6)] p-5 text-white">
        <Idea className="text-[clamp(1.15rem,1.9vw,1.6rem)]" />
      </div>
    </div>
  );
}
