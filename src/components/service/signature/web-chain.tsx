"use client";

import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { ChapterHead } from "@/components/ui/chapter-head";
import { useDarkZone } from "@/lib/page-theme";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { cn } from "@/lib/utils";
import { Heading, Rise } from "../parts";

/**
 * Web signature: the website as the first link of the marketing chain.
 * Website, SEO, Ads ... Leads set as one giant sentence; scrolling through it
 * lights each link in turn and draws the connector before it. Below, the
 * after-launch care as spec rows. Fully lit and static on calm devices.
 */
export function WebChainSignature({ page }: { page: ServicePage }) {
  const sig = page.signature;
  const chain = sig.tokens ?? [];
  const n = chain.length;
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);
  useDarkZone(ref);
  const calm = useCalmMotion();

  const { scrollYProgress } = useScroll({ target: track, offset: ["start 85%", "end 45%"] });
  const [lit, setLit] = useState(1);
  useMotionValueEvent(scrollYProgress, "change", (v) => setLit(Math.max(1, Math.min(n, Math.ceil(v * n + 0.0001)))));
  const shown = calm ? n : lit;

  return (
    <section ref={ref} data-surface="dark" className="relative overflow-hidden bg-navy py-[clamp(4.5rem,13svh,8.5rem)] text-white">
      <div className="container-x relative">
        <ChapterHead index="03" label={sig.label} note="Website to leads" tone="dark" />

        <div className="mt-[clamp(2rem,6svh,4rem)] grid gap-6 lg:grid-cols-12 lg:items-end">
          <Heading lines={sig.lines} accentClass="em-serif text-ice" className="lg:col-span-7" />
          <Rise delay={0.2} className="lg:col-span-4 lg:col-start-9">
            <p className="max-w-[26rem] text-[17px] leading-relaxed text-white/75">{sig.body}</p>
          </Rise>
        </div>

        <ol
          ref={track}
          aria-label="The marketing chain"
          className="mt-[clamp(3rem,9svh,5.5rem)] flex flex-wrap items-center gap-x-[clamp(0.6rem,1.4vw,1.25rem)] gap-y-[clamp(0.5rem,2svh,1.25rem)]"
        >
          {chain.map((t, i) => {
            const on = i < shown;
            const ends = i === 0 || i === n - 1;
            return (
              <li key={t} className="flex items-center gap-x-[clamp(0.6rem,1.4vw,1.25rem)]">
                {i > 0 && (
                  <span aria-hidden className="relative block h-px w-[clamp(1.75rem,4.5vw,4.5rem)] bg-white/20">
                    <motion.span
                      className="absolute inset-0 origin-left bg-ice"
                      initial={false}
                      animate={{ scaleX: on ? 1 : 0 }}
                      transition={{ duration: calm ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
                    />
                    <span
                      className={cn(
                        "absolute top-1/2 -right-px size-[7px] -translate-y-1/2 rotate-45 border-t border-r transition-colors duration-500",
                        on ? "border-ice" : "border-white/30",
                      )}
                    />
                  </span>
                )}
                <span
                  className={cn(
                    "font-display text-[clamp(2.4rem,6.2vw,6.25rem)] leading-[1.05] font-medium tracking-[-0.045em] transition-colors duration-500",
                    ends && "em-serif tracking-[-0.02em]",
                    on ? (ends ? "text-ice" : "text-white") : "text-white/40",
                  )}
                >
                  {t}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="mt-[clamp(3.5rem,11svh,6.5rem)] grid gap-8 lg:grid-cols-12">
          <Rise className="lg:col-span-4">
            <span className="mono-label text-ice">After launch</span>
            <h3 className="mt-3 max-w-[22rem] font-display text-[clamp(1.6rem,2.4vw,2.25rem)] leading-[1.1] font-medium tracking-[-0.03em]">
              Launch is the start, not the finish line.
            </h3>
          </Rise>
          <ul className="lg:col-span-7 lg:col-start-6">
            {sig.items.map((it, i) => (
              <li key={it.title} className="border-t border-white/15 last:border-b">
                <Rise delay={0.05 * i} className="grid gap-1 py-4 sm:grid-cols-[minmax(11rem,15rem)_1fr] sm:items-baseline sm:gap-6">
                  <span className="font-display text-[18px] font-medium tracking-[-0.01em]">{it.title}</span>
                  <span className="text-[15px] leading-relaxed text-white/75">{it.text}</span>
                </Rise>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
