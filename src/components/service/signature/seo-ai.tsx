"use client";

import { motion, useInView } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { SectionHead } from "@/components/ui/section-head";
import { Button } from "@/components/ui/button";
import { useDarkZone } from "@/lib/page-theme";
import { cn } from "@/lib/utils";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { Heading, Rise, pad2 } from "../parts";

/**
 * SEO signature: the one navy chapter of the page. One brand, four search
 * surfaces: a "Your brand" citation steps calmly from Google Search to AI
 * Overviews, AI Mode and ChatGPT, showing that the same foundations carry
 * across. Then the four foundations and the link to AI Search Visibility.
 */
export function SeoAiSignature({ page }: { page: ServicePage }) {
  const sig = page.signature;
  const ref = useRef<HTMLElement>(null);
  useDarkZone(ref);

  return (
    <section ref={ref} data-surface="dark" className="relative overflow-hidden bg-navy py-[clamp(4.5rem,13svh,8.5rem)] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, rgba(167,227,242,0.12) 1px, transparent 0)",
          backgroundSize: "28px 28px",
          maskImage: "radial-gradient(80% 70% at 70% 40%, #000 30%, transparent 80%)",
        }}
      />
      <div className="container-x relative">
        <SectionHead index="03" label={sig.label} note="Google and AI search" tone="dark" />

        <div className="mt-[clamp(2rem,6svh,4rem)] grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <Heading lines={sig.lines} accentClass="em-serif text-ice" className="text-[clamp(2.1rem,min(4vw,7.5svh),4.5rem)]" />
            <Rise delay={0.15}>
              <p className="mt-6 max-w-[34rem] text-[17px] leading-relaxed text-white/75">{sig.body}</p>
            </Rise>
            {sig.link && (
              <Rise delay={0.25} className="mt-8">
                <Button variant="light" href={sig.link.href} icon={<ArrowUpRight size={18} />}>
                  {sig.link.label}
                </Button>
              </Rise>
            )}
          </div>
          <Rise delay={0.1} y={28} className="lg:col-span-6">
            <Surfaces surfaces={sig.tokens ?? []} />
          </Rise>
        </div>

        <ol className="mt-[clamp(3rem,9svh,5.5rem)] grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {sig.items.map((it, i) => (
            <li key={it.title} className="border-t border-white/20 pt-5">
              <Rise delay={0.08 * i}>
                <span className="mono-label text-ice">{pad2(i + 1)}</span>
                <h3 className="mt-3 font-display text-[clamp(1.25rem,1.6vw,1.5rem)] leading-[1.15] font-medium tracking-[-0.02em]">
                  {it.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-white/75">{it.text}</p>
              </Rise>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Four surfaces; the brand citation moves between them every few seconds while in view. */
function Surfaces({ surfaces }: { surfaces: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-15% 0px -15% 0px" });
  const calm = useCalmMotion();
  const [on, setOn] = useState(0);

  useEffect(() => {
    if (!inView || calm) return;
    const t = setInterval(() => setOn((o) => (o + 1) % surfaces.length), 2600);
    return () => clearInterval(t);
  }, [inView, calm, surfaces.length]);

  return (
    <div ref={ref} className="relative" role="list" aria-label="Search surfaces">
      {surfaces.map((s, i) => {
        const lit = calm || i === on;
        return (
          <div
            role="listitem"
            key={s}
            className={cn(
              "relative grid grid-cols-[minmax(7.5rem,10rem)_1fr] items-center gap-5 border-t border-white/15 py-5 transition-colors duration-700 last:border-b",
              lit ? "text-white" : "text-white/45",
            )}
          >
            <span className="mono-label">{s}</span>
            <span className="flex flex-col gap-2">
              {/* the answer: three lines, the second carries the citation */}
              <span className="h-2 w-[86%] rounded-full bg-white/12" />
              <span className="flex items-center gap-2.5">
                <span className="h-2 w-[38%] rounded-full bg-white/12" />
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[13px] font-semibold whitespace-nowrap transition-[opacity,transform,border-color,background-color] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]",
                    lit ? "translate-x-0 border-ice/60 bg-ice/15 text-white opacity-100" : "-translate-x-2 border-white/10 opacity-0",
                  )}
                >
                  <span aria-hidden className="size-1.5 rounded-full bg-ice" />
                  Your brand
                </span>
              </span>
              <span className="h-2 w-[64%] rounded-full bg-white/12" />
            </span>
            {i === on && !calm && (
              <motion.span
                layoutId="surface-rail"
                aria-hidden
                className="absolute top-0 left-0 h-px w-full bg-ice"
                transition={{ duration: 0.7, ease: [0.19, 1, 0.22, 1] }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
