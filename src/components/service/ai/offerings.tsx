"use client";

import { motion, useInView } from "motion/react";
import { Check, Plus } from "lucide-react";
import { useId, useRef, useState } from "react";
import type { ServicePageProps } from "../pages/types";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { cn } from "@/lib/utils";
import { Heading, Rise, pad2 } from "../parts";
import { Glow } from "@/components/ui/atmosphere";
import { CapabilityScene } from "./capability-scenes";

/** What each capability covers, as short list items (condensed from the page's offering texts). */
const COVERS: Record<string, string[]> = {
  "Technical SEO and AI Crawlability": ["Technical audits", "Crawl and indexation review", "Internal linking", "Structured data"],
  "Answer-Focused Content": ["Question and intent research", "Answer-ready page structures", "Topic mapping", "Editorial direction"],
  "Entity and Knowledge Optimization": ["Brand and organization details", "Service information", "Schema recommendations", "Source review"],
  "Authority and Citation Readiness": ["Authority gap analysis", "Source-worthy content plans", "Digital PR opportunities", "Brand consistency"],
  "Local and Business Discovery": ["Local SEO", "Google Business Profile review", "Consistent business details", "Location and service content"],
  "AI Visibility Monitoring": ["AI query monitoring", "Brand and competitor reviews", "Citation checks", "Search trend reporting"],
  "Content Refresh": ["Content quality audits", "Outdated information review", "On-page optimization", "Internal linking updates"],
  "Strategy and Consulting": ["Opportunity assessment", "Competitive research", "Prioritized action plans", "Guidance for your team"],
};

/** panel grounds, dealt so neighbours differ in both the two and the four column grid */
const ICE = "bg-[linear-gradient(160deg,#D3F0F8,#F1F9FC)] night:bg-[linear-gradient(160deg,#134059,#0D1B33)]";
const SKY = "bg-[linear-gradient(160deg,#D5E4F5,#F0F5FB)] night:bg-[linear-gradient(160deg,#173466,#0D1A35)]";
const NAVY = "bg-[radial-gradient(120%_110%_at_85%_0%,#1F5FA6,#0B2557_45%,#06163F)]";
const TEAL = "bg-[linear-gradient(160deg,#CDE9EC,#F0F8F9)] night:bg-[linear-gradient(160deg,#11414B,#0C1B2C)]";
const GROUNDS = [ICE, NAVY, SKY, TEAL, TEAL, SKY, NAVY, ICE];

/**
 * 02 AI offerings: eight cards, each a small moving picture of the work over
 * its name and one line, so the section is understood by looking. The "+"
 * beside the name opens what the capability includes over the picture, so a card never
 * changes height. Four across on wide screens, two on tablets, one row to
 * swipe on phones. Reduced motion: every picture in its finished state.
 */
export function AiOfferings({ page }: ServicePageProps) {
  const { offerings } = page;
  const reduce = useSafeReducedMotion();
  const [open, setOpen] = useState(-1);
  return (
    <section id="offerings" className="relative scroll-mt-24 overflow-clip bg-surface py-[clamp(4rem,11svh,7rem)] max-md:py-12 text-ink">
      <Glow tone="ice" className="-top-[18vw] -right-[16vw] size-[52vw]" />
      <Glow tone="brand" className="-bottom-[20vw] -left-[20vw] size-[46vw]" drift={50} />
      <div className="relative container-x">
        <div className="grid gap-x-12 gap-y-4 lg:grid-cols-12 lg:items-end">
          <Heading
            lines={offerings.lines}
            className="text-[clamp(2.1rem,min(4.6vw,8.5svh),5.25rem)] leading-[0.92] font-semibold tracking-[-0.045em] uppercase lg:col-span-8"
          />
          <Rise delay={0.15} className="lg:col-span-4 lg:pb-1.5">
            <p className="max-w-[30rem] text-[17px] leading-relaxed text-slate max-md:text-[16px]">{offerings.body}</p>
          </Rise>
        </div>

        <ul className="phone-rail mt-[clamp(2rem,6svh,3.5rem)] grid gap-[clamp(1rem,1.5vw,1.5rem)] max-md:mt-6 md:grid-cols-2 xl:grid-cols-4">
          {offerings.items.map((it, i) => (
            <Card
              key={it.label}
              i={i}
              label={it.label}
              line={it.title}
              covers={COVERS[it.label] ?? []}
              open={open === i}
              onToggle={() => setOpen((o) => (o === i ? -1 : i))}
              reduce={reduce}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}

function Card({
  i,
  label,
  line,
  covers,
  open,
  onToggle,
  reduce,
}: {
  i: number;
  label: string;
  line: string;
  covers: string[];
  open: boolean;
  onToggle: () => void;
  reduce: boolean;
}) {
  const id = useId();
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  return (
    <motion.li
      ref={ref}
      initial={reduce ? false : { opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -5% 0px" }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.06 * (i % 4) }}
      className="flex flex-col rounded-[24px] border border-line bg-mist/70 p-2.5 transition-[border-color,box-shadow] duration-500 hover:border-brand/45 hover:shadow-[var(--shadow-card)] night:bg-mist/60"
    >
      <div className={cn("relative h-[12rem] overflow-hidden rounded-[16px]", GROUNDS[i % GROUNDS.length])}>
        <CapabilityScene i={i} play={inView && !reduce && !open} />

        {/* what it includes: a navy sheet that opens out of the button */}
        <div
          id={id}
          inert={!open}
          data-surface="dark"
          className={cn(
            "absolute inset-0 flex flex-col justify-center bg-navy px-5 text-white transition-[clip-path] duration-600 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
            open ? "[clip-path:circle(150%_at_calc(100%_-_1.75rem)_100%)]" : "[clip-path:circle(0%_at_calc(100%_-_1.75rem)_100%)]",
          )}
        >
          <p className="text-[13px] text-ice">What it includes</p>
          <ul className="mt-2.5 space-y-2">
            {covers.map((c) => (
              <li key={c} className="flex items-center gap-2.5 text-[15px] leading-tight">
                <Check size={15} strokeWidth={2.5} aria-hidden className="shrink-0 text-ice" />
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-1 items-start gap-3 pt-4 pr-1 pb-3 pl-2.5">
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-[1.3rem] leading-[1.12] font-medium tracking-[-0.03em] text-balance">
            <span className="mono-label mr-2.5 align-[0.12em] text-[13px] tracking-normal text-brand tabular-nums">{pad2(i + 1)}</span>
            <Words text={label} />
          </h3>
          <p className="mt-2 text-[15px] leading-snug text-slate">
            <Words text={line} />
          </p>
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          aria-label={`${label}: what it includes`}
          onClick={onToggle}
          className={cn(
            "relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border transition-[transform,background-color,color,border-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] after:absolute after:-inset-1.5 hover:border-brand hover:bg-brand hover:text-white focus-visible:border-brand focus-visible:bg-brand focus-visible:text-white",
            open ? "rotate-45 border-brand bg-brand text-white" : "border-line bg-surface text-ink",
          )}
        >
          <Plus size={17} strokeWidth={2.25} aria-hidden />
        </button>
      </div>
    </motion.li>
  );
}

/** text whose hyphenated words never split at the hyphen */
function Words({ text }: { text: string }) {
  return text.split(" ").map((w, k) => (
    <span key={k}>
      {k > 0 && " "}
      <span className={w.includes("-") ? "whitespace-nowrap" : undefined}>{w}</span>
    </span>
  ));
}
