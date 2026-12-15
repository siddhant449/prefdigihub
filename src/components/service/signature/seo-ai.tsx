"use client";

import { motion, useInView } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { ChapterHead } from "@/components/ui/chapter-head";
import { Button } from "@/components/ui/button";
import { useDarkZone } from "@/lib/page-theme";
import { cn } from "@/lib/utils";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { Heading, Rise, pad2 } from "../parts";

/**
 * SEO signature: the one navy chapter of the page. Four search surfaces in
 * large type, each with how a brand shows up there, coming forward in turn:
 * the same foundations carry across all of them. Then the four foundations and the link to AI Search Visibility.
 */
export function SeoAiSignature({ page }: { page: ServicePage }) {
  const sig = page.signature;
  const ref = useRef<HTMLElement>(null);
  useDarkZone(ref);

  return (
    <section ref={ref} data-surface="dark" className="relative overflow-hidden bg-navy py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-white">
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
        <ChapterHead index="03" label={sig.label} note="Google and AI search" tone="dark" />

        <div className="mt-[clamp(2rem,6svh,4rem)] max-md:mt-7 grid gap-12 max-md:gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <Heading lines={sig.lines} accentClass="em-serif text-ice" className="text-[clamp(2.1rem,min(4vw,7.5svh),4.5rem)]" />
            <Rise delay={0.15}>
              <p className="mt-6 max-w-[34rem] text-[17px] leading-relaxed max-md:text-[16px] text-white/75">{sig.body}</p>
            </Rise>
            {sig.link && (
              <Rise delay={0.25} className="mt-8 max-md:mt-6">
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

        <ol className="mt-[clamp(3rem,9svh,5.5rem)] max-md:mt-8 grid gap-x-8 gap-y-8 max-sm:grid-cols-2 max-sm:gap-x-4 max-sm:gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {sig.items.map((it, i) => (
            <li key={it.title} className="border-t border-white/20 pt-5 max-sm:pt-3">
              <Rise delay={0.08 * i}>
                <span className="mono-label text-ice">{pad2(i + 1)}</span>
                <h3 className="mt-3 max-sm:mt-1 max-sm:text-[1.125rem] font-display text-[clamp(1.25rem,1.6vw,1.5rem)] leading-[1.15] font-medium tracking-[-0.02em]">
                  {it.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-white/75 max-sm:mt-1 max-sm:leading-snug">{it.text}</p>
              </Rise>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/**
 * Four surfaces as large type. One at a time comes forward (while in view) with
 * how a brand shows up there; a thin ice rail glides to it. Static on calm motion.
 */
function Surfaces({ surfaces }: { surfaces: string[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const inView = useInView(ref, { margin: "-15% 0px -15% 0px" });
  const calm = useCalmMotion();
  const [on, setOn] = useState(0);

  useEffect(() => {
    if (!inView || calm) return;
    const t = setInterval(() => setOn((o) => (o + 1) % surfaces.length), 2600);
    return () => clearInterval(t);
  }, [inView, calm, surfaces.length]);

  return (
    <ul ref={ref} className="relative" aria-label="Search surfaces">
      {surfaces.map((raw, i) => {
        const [name, how] = raw.split(": ");
        const lit = calm || i === on;
        return (
          <li
            key={name}
            className="relative grid items-baseline gap-x-6 gap-y-1 border-t border-white/15 py-[clamp(0.9rem,2.4svh,1.4rem)] max-md:py-3 last:border-b sm:grid-cols-[minmax(0,1fr)_auto]"
          >
            <span
              className={cn(
                "font-display text-[clamp(1.75rem,3.1vw,3rem)] max-md:text-[1.5rem] leading-none font-medium tracking-[-0.04em] transition-colors duration-700",
                lit ? "text-white" : "text-white/40",
              )}
            >
              {name}
            </span>
            <span
              className={cn(
                "mono-label transition-[color,transform] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] sm:text-right",
                lit ? "translate-x-0 text-ice" : "translate-x-1 text-white/55",
              )}
            >
              {how}
            </span>
            {i === on && !calm && (
              <motion.span
                layoutId="surface-rail"
                aria-hidden
                className="absolute -top-px left-0 h-[2px] w-full bg-ice"
                transition={{ duration: 0.7, ease: [0.19, 1, 0.22, 1] }}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
