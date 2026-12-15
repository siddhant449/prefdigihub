"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import type { ServicePageProps } from "../pages/types";
import { Heading, Rise } from "../parts";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { Glow } from "@/components/ui/atmosphere";

/** deterministic scatter per index, so server and client agree */
const scatter = (i: number) => ({
  x: ((i * 137) % 420) - 210,
  y: ((i * 89) % 260) - 130,
  rotate: ((i * 53) % 34) - 17,
});

/**
 * 05 Who it's for: a centered heading with a small label above (Cuberto-style
 * opening), then the industries as large pills that fly in from scattered
 * positions and settle into one centered flow on a spring, each naming the
 * enquiry it runs on. Hover fills a pill with ink. Calm motion: they simply
 * fade in place.
 */
export function LeadsFocus({ page }: ServicePageProps) {
  const f = page.focus;
  const calm = useCalmMotion();
  if (!f) return null;

  return (
    <section aria-label={f.label} className="relative overflow-hidden bg-mist py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-ink">
      <Glow tone="ice" className="top-[10%] left-1/2 size-[64vw] -translate-x-1/2" drift={60} />
      <div className="relative container-x flex flex-col items-center text-center">
        <Rise>
          <p className="mono-label text-brand">{f.label}</p>
        </Rise>
        <Heading lines={f.lines} className="mt-5 text-[clamp(2.25rem,min(5vw,9svh),5.5rem)] leading-[0.98]" />
        {f.body && (
          <Rise delay={0.15}>
            <p className="mx-auto mt-6 max-w-[34rem] text-[18px] leading-relaxed max-md:text-[16px] text-slate">{f.body}</p>
          </Rise>
        )}

        {/* remount when calm resolves (after hydration) so phones start settled, not scattered */}
        <Chips key={calm ? "calm" : "full"} items={f.items} calm={calm} />
      </div>
    </section>
  );
}

function Chips({ items, calm }: { items: { title: string; text: string }[]; calm: boolean }) {
  const ref = useRef<HTMLUListElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -20% 0px" });
  return (
    <ul ref={ref} className="mt-[clamp(2.5rem,8svh,4.5rem)] max-md:mt-7 flex max-w-[72rem] flex-wrap justify-center gap-3 max-md:gap-2">
      {items.map((it, i) => {
        const from = scatter(i);
        return (
          <motion.li
            key={it.title}
            className="max-w-full"
            initial={calm ? { opacity: 0 } : { opacity: 0, ...from, scale: 0.9 }}
            animate={inView ? { opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 } : undefined}
            transition={
              calm ? { duration: 0.5, delay: i * 0.04 } : { type: "spring", stiffness: 120, damping: 16, mass: 0.9, delay: i * 0.05 }
            }
          >
            <span className="group/pill flex max-w-full flex-wrap items-baseline justify-center gap-x-3 gap-y-1 rounded-[1.75rem] border border-line bg-surface px-6 py-3.5 max-md:px-4 max-md:py-2.5 text-left transition-colors duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] hover:border-ink hover:bg-ink hover:text-on-ink">
              <span className="font-display text-[clamp(1.15rem,1.6vw,1.5rem)] max-md:text-[1rem] leading-none font-medium tracking-[-0.025em]">{it.title}</span>
              <span className="text-[15px] text-slate transition-colors duration-300 group-hover/pill:text-on-ink/80">{it.text}</span>
            </span>
          </motion.li>
        );
      })}
    </ul>
  );
}
