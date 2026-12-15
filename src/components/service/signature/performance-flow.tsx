"use client";

import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowUp } from "lucide-react";
import { useRef, useState } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { ChapterHead } from "@/components/ui/chapter-head";
import { useDarkZone } from "@/lib/page-theme";
import { cn } from "@/lib/utils";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { Heading, Rise, pad2 } from "../parts";

/**
 * Performance signature, the page's navy chapter: spend followed to outcome.
 * A ribbon tapers from ad spend to revenue (a sideways funnel); a light fills
 * it as you scroll and each stage lights when it's reached. When the fill
 * arrives at revenue, the "learn and reinvest" loop under it appears.
 * No numbers: the shape carries the idea. Static and full on calm motion.
 */
const W = 1000;
const TOP0 = 16;
const TOP1 = 86; // ribbon top edge at x = 0 and x = W (bottom mirrors around 120)
const edge = (x: number) => TOP0 + ((TOP1 - TOP0) * x) / W;

export function PerformanceFlowSignature({ page }: { page: ServicePage }) {
  const sig = page.signature;
  const stages = sig.items;
  const n = stages.length;
  const ref = useRef<HTMLElement>(null);
  useDarkZone(ref);

  const calm = useCalmMotion();
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start 80%", "end 50%"] });
  const p = useSpring(scrollYProgress, { stiffness: 110, damping: 28, restDelta: 0.001 });
  const fillW = useTransform(p, (v) => Math.max(0, Math.min(1, v)) * W);
  const [reached, setReached] = useState(0);

  useMotionValueEvent(p, "change", (v) => {
    if (calm) return;
    setReached(Math.min(n, Math.floor(v * n + 0.15)));
  });

  const lit = calm ? n : reached;
  const poly = `0,${TOP0} ${W},${TOP1} ${W},${240 - TOP1} 0,${240 - TOP0}`;

  return (
    <section ref={ref} data-surface="dark" className="relative overflow-hidden bg-navy py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-white">
      <div className="container-x relative">
        <ChapterHead index="03" label={sig.label} note={`${n} stages, one loop`} tone="dark" />

        <div className="mt-[clamp(2rem,6svh,4rem)] max-md:mt-7 grid gap-8 max-md:gap-6 lg:grid-cols-12 lg:items-end">
          <Heading lines={sig.lines} accentClass="em-serif text-ice" className="text-[clamp(2.4rem,min(4.6vw,8svh),5rem)] lg:col-span-7" />
          <Rise delay={0.15} className="lg:col-span-5 lg:justify-self-end">
            <p className="max-w-[28rem] text-[17px] leading-relaxed max-md:text-[16px] text-white/75">{sig.body}</p>
          </Rise>
        </div>

        <div ref={track} className="mt-[clamp(3rem,9svh,5.5rem)] max-md:mt-8">
          {/* stage numbers + titles over each segment */}
          <ol className="grid grid-cols-5 gap-3" aria-label="From spend to outcomes">
            {stages.map((s, i) => (
              <li key={s.title} className={cn("transition-colors duration-500", i < lit ? "text-white" : "text-white/45")}>
                <span className={cn("mono-label transition-colors duration-500", i < lit ? "text-ice" : "text-white/55")}>{pad2(i + 1)}</span>
                <h3 className="mt-2 hidden font-display text-[clamp(1.25rem,1.9vw,1.75rem)] leading-[1.1] font-medium tracking-[-0.03em] lg:block">
                  {s.title}
                </h3>
                <span className="sr-only lg:hidden">{s.title}</span>
              </li>
            ))}
          </ol>

          <svg viewBox={`0 0 ${W} 240`} preserveAspectRatio="none" className="mt-4 block h-[clamp(5rem,16svh,9rem)] w-full" aria-hidden>
            <defs>
              <linearGradient id="pf-fill" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#1f5fa6" />
                <stop offset="1" stopColor="#a7e3f2" />
              </linearGradient>
              <clipPath id="pf-clip">
                {calm ? <rect x="0" y="0" width={W} height="240" /> : <motion.rect x="0" y="0" height="240" width={fillW} />}
              </clipPath>
            </defs>
            <polygon points={poly} fill="rgba(255,255,255,0.07)" />
            <polygon points={poly} fill="url(#pf-fill)" clipPath="url(#pf-clip)" />
            {Array.from({ length: n - 1 }, (_, i) => {
              const x = ((i + 1) * W) / n;
              return (
                <line
                  key={x}
                  x1={x}
                  x2={x}
                  y1={edge(x)}
                  y2={240 - edge(x)}
                  stroke="#06163f"
                  strokeWidth="3"
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
          </svg>

          {/* learn and reinvest: the loop back from revenue to spend */}
          <motion.div
            className="relative mx-[10%] mt-3 h-[clamp(2rem,5svh,3rem)] rounded-b-2xl border-x border-b border-dashed border-ice/50"
            initial={false}
            animate={{ opacity: lit >= n ? 1 : 0.15 }}
            transition={{ duration: 0.6 }}
          >
            <ArrowUp aria-hidden size={16} className="absolute -top-2 -left-[8.5px] text-ice" />
            <span className="mono-label absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 bg-navy px-3 whitespace-nowrap text-ice">
              Learn and reinvest
            </span>
          </motion.div>

          {/* what each stage means */}
          <ol className="mt-[clamp(2rem,6svh,3.5rem)] max-md:mt-7 grid gap-6 max-sm:grid-cols-2 max-sm:gap-x-4 max-sm:gap-y-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-3">
            {stages.map((s, i) => (
              <li key={s.title} className="border-t border-white/15 pt-4 max-sm:pt-3 max-sm:last:odd:col-span-2 lg:border-t-0 lg:pt-0">
                <Rise delay={0.06 * i}>
                  <span className="mono-label text-ice">{sig.tokens?.[i] ?? pad2(i + 1)}</span>
                  <h3 className="mt-2 font-display text-[1.25rem] leading-[1.15] font-medium tracking-[-0.02em] lg:hidden">
                    <span className="mr-2 text-white/55">{pad2(i + 1)}</span>
                    {s.title}
                  </h3>
                  <p className="mt-2 max-w-[16rem] text-[15px] leading-relaxed text-white/70 max-sm:mt-1 max-sm:leading-snug">{s.text}</p>
                </Rise>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
