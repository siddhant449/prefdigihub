"use client";

import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ServicePageProps } from "../pages/types";
import { Heading, Rise, pad2 } from "../parts";
import { cn } from "@/lib/utils";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { Glow } from "@/components/ui/atmosphere";
import { LiveCard, Photo } from "@/components/ui/photo";
import { MessageSquareText } from "lucide-react";

/**
 * 04 How it works, as a held horizontal track (the page's one pinned moment):
 * the section is about 55svh of scroll per step; the view holds while a row of
 * wide step panels slides left with the scroll, a hairline fills with progress
 * and the counter follows. Each panel: a giant serif numeral, the step and one
 * line. The row ends on the outcome: a phone lighting up on a table with a
 * "New enquiry" card looping over it. Phones, touch and reduced motion get a
 * plain vertical stack, the photo after the steps.
 */
export function LeadsProcess({ page }: ServicePageProps) {
  const calm = useCalmMotion();
  const p = page.process;
  return calm ? <Stacked p={p} /> : <Held p={p} />;
}

type P = ServicePageProps["page"]["process"];

function Intro({ p, now }: { p: P; now?: number }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <p className="mono-label text-brand">{p.label}</p>
        <Heading lines={p.lines} className="mt-4 text-[clamp(2.1rem,min(4.2vw,7.5svh),4.4rem)]" />
      </div>
      <div className="max-w-[22rem]">
        <p className="text-[16px] leading-relaxed text-slate">{p.body}</p>
        {now !== undefined && (
          <p className="mono-label mt-4 text-ink" aria-hidden>
            {pad2(now)} <span className="text-slate">/ {pad2(p.steps.length)}</span>
          </p>
        )}
      </div>
    </div>
  );
}

function Held({ p }: { p: P }) {
  const section = useRef<HTMLElement>(null);
  const row = useRef<HTMLOListElement>(null);
  const [distance, setDistance] = useState(0);
  const [now, setNow] = useState(1);
  const n = p.steps.length;

  // how far the row must travel: its overflow past the container
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const measure = () => setDistance(Math.max(0, el.scrollWidth - el.clientWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const x = useTransform(smooth, (v) => -v * distance);
  useMotionValueEvent(scrollYProgress, "change", (v) => setNow(Math.min(n, Math.floor(v * n) + 1)));

  return (
    <section
      id="process"
      ref={section}
      className="relative overflow-clip scroll-mt-0 bg-surface text-ink"
      style={{ height: `calc(100svh + ${n * 55}svh)` }}
    >
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
        <Glow tone="ice" className="top-[15%] -right-[18vw] size-[52vw]" breathe={false} />
        <div className="relative container-x w-full">
          <Intro p={p} now={now} />
          <div className="relative mt-[clamp(2rem,6svh,3.5rem)] max-md:mt-7 h-px w-full bg-line">
            <motion.span aria-hidden className="absolute inset-0 origin-left bg-brand" style={{ scaleX: smooth }} />
          </div>
        </div>
        <div className="container-x w-full">
          <motion.ol
            ref={row}
            style={{ x }}
            className="mt-[clamp(1.75rem,5svh,3rem)] max-md:mt-6 flex gap-[clamp(1.5rem,3vw,3rem)] overflow-visible"
          >
            {p.steps.map((s, i) => (
              <li
                key={s.title}
                className={cn(
                  "flex h-[clamp(15rem,40svh,24rem)] w-[clamp(19rem,38vw,34rem)] shrink-0 flex-col justify-between border-l pl-[clamp(1.25rem,2vw,2rem)] transition-colors duration-500",
                  i + 1 <= now ? "border-brand" : "border-line",
                )}
              >
                <span className="em-serif block text-[clamp(5.5rem,11vw,11rem)] leading-[0.8] text-brand">{pad2(i + 1)}</span>
                <span>
                  <span className="block font-display text-[clamp(1.6rem,2.4vw,2.4rem)] leading-[1.05] font-medium tracking-[-0.035em]">
                    {s.title}
                  </span>
                  <span className="mt-3 block max-w-[24rem] text-[16px] leading-relaxed text-slate">{s.text}</span>
                </span>
              </li>
            ))}
            <li className="h-[clamp(15rem,40svh,24rem)] shrink-0">
              <EnquiryPhoto className="h-full" />
            </li>
            {/* breathing room so the last panel can settle in view */}
            <li aria-hidden className="w-[8vw] shrink-0" />
          </motion.ol>
        </div>
      </div>
    </section>
  );
}

function Stacked({ p }: { p: P }) {
  return (
    <section id="process" className="relative overflow-clip scroll-mt-20 bg-surface py-[clamp(4rem,12svh,8rem)] max-md:py-12 text-ink">
      <Glow tone="ice" className="top-[15%] -right-[18vw] size-[52vw]" />
      <div className="relative container-x">
        <Intro p={p} />
        <ol className="mt-10 max-md:mt-6">
          {p.steps.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[4.5rem_1fr] gap-x-4 border-t border-line py-6 last:border-b max-md:grid-cols-[3rem_1fr] max-md:gap-x-3 max-md:py-4">
              <Rise>
                <span className="em-serif block text-[3.5rem] leading-[0.85] text-brand max-md:text-[2.25rem]">{pad2(i + 1)}</span>
              </Rise>
              <Rise delay={0.08}>
                <span className="block font-display text-[1.5rem] max-md:text-[1.25rem] leading-[1.1] font-medium tracking-[-0.03em]">{s.title}</span>
                <span className="mt-2 block text-[16px] leading-relaxed text-slate max-md:mt-1 max-md:text-[15px] max-md:leading-normal">{s.text}</span>
              </Rise>
            </li>
          ))}
        </ol>
        <EnquiryPhoto className="mt-8 w-full max-w-[24rem] max-md:mt-6 max-md:aspect-[3/2]!" />
      </div>
    </section>
  );
}

/** the outcome of the steps: a phone lit up on a table, a new enquiry arriving */
function EnquiryPhoto({ className }: { className?: string }) {
  return (
    <Photo
      src="/media/leads-phone.webp"
      alt="A phone lit up on a wooden table beside a coffee"
      ratio="9/10"
      position="45% 45%"
      sizes="(min-width: 1024px) 26rem, 90vw"
      className={className}
    >
      <LiveCard className="right-4 bottom-4 max-w-[15rem]">
        <span className="flex items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-white">
            <MessageSquareText size={15} strokeWidth={2} />
          </span>
          <span>
            <span className="block font-semibold">New enquiry</span>
            <span className="block text-slate">A quote request from your landing page</span>
          </span>
        </span>
      </LiveCard>
    </Photo>
  );
}
