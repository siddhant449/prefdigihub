"use client";

import { motion } from "motion/react";
import { Check } from "lucide-react";
import { useRef, type CSSProperties } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { ChapterHead } from "@/components/ui/chapter-head";
import { useDarkZone } from "@/lib/page-theme";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { inViewMargin } from "@/lib/motion";
import { Heading, Rise, pad2 } from "../parts";

/**
 * Lead Gen signature: the funnel itself. Each stage is a band whose bottom
 * edge meets the next band's top, so the stack reads as one continuous
 * funnel; bands open from the center one after another on view, and the
 * fill deepens toward the spout (Convert, in ice). Then "what's included"
 * as a checked list. Bands simply appear on calm devices.
 */

/** top widths (%) on desktop and on phones; the last band is the spout */
const LG = [100, 87, 74, 61, 50, 50];
const SM = [100, 95, 90, 85, 80, 80];
const fills = ["bg-white/[0.05]", "bg-white/[0.08]", "bg-white/[0.11]", "bg-brand/70", "bg-brand"];

/** clip a band of top width `w` so its bottom edge has width `next` */
const taper = (w: number, next: number) => {
  const inset = ((w - next) / 2 / w) * 100;
  return `polygon(0 0, 100% 0, ${100 - inset}% 100%, ${inset}% 100%)`;
};

export function LeadFunnelSignature({ page }: { page: ServicePage }) {
  const sig = page.signature;
  const ref = useRef<HTMLElement>(null);
  useDarkZone(ref);
  const calm = useCalmMotion();
  const last = sig.items.length - 1;

  return (
    <section ref={ref} data-surface="dark" className="relative overflow-hidden bg-navy py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-white">
      <div className="container-x relative">
        <ChapterHead index="03" label={sig.label} note={`${sig.items.length} stages`} tone="dark" />

        <div className="mt-[clamp(2rem,6svh,4rem)] max-md:mt-7 grid gap-6 lg:grid-cols-12 lg:items-end">
          <Heading lines={sig.lines} accentClass="em-serif text-ice" className="lg:col-span-7" />
          <Rise delay={0.2} className="lg:col-span-4 lg:col-start-9">
            <p className="max-w-[26rem] text-[17px] leading-relaxed max-md:text-[16px] text-white/75">{sig.body}</p>
          </Rise>
        </div>

        <ol aria-label="Funnel stages" className="mt-[clamp(3rem,9svh,5.5rem)] max-md:mt-8 flex flex-col items-center gap-[5px]">
          {sig.items.map((it, i) => {
            const spout = i === last;
            const style = {
              "--w": `${LG[i]}%`,
              "--wm": `${SM[i]}%`,
              "--c": spout ? "none" : taper(LG[i], LG[i + 1]),
              "--cm": spout ? "none" : taper(SM[i], SM[i + 1]),
            } as CSSProperties;
            return (
              <motion.li
                key={it.title}
                style={style}
                className={`w-[var(--wm)] [clip-path:var(--cm)] lg:w-[var(--w)] lg:[clip-path:var(--c)] ${spout ? "rounded-b-[22px] bg-ice text-ink" : fills[Math.min(i, fills.length - 1)]}`}
                initial={calm ? false : { opacity: 0, scaleX: 0.55 }}
                whileInView={{ opacity: 1, scaleX: 1 }}
                viewport={{ once: true, margin: inViewMargin }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.12 * i }}
              >
                <div className="flex min-h-[clamp(4.25rem,9svh,5.5rem)] flex-col items-center justify-center gap-1 px-[12%] py-3 text-center md:flex-row md:gap-5">
                  <span className="flex items-baseline gap-3">
                    <span className={`mono-label ${spout ? "text-ink/70" : "text-ice"}`}>{pad2(i + 1)}</span>
                    <span className="font-display text-[clamp(1.35rem,2.2vw,2rem)] leading-none font-medium tracking-[-0.03em]">{it.title}</span>
                  </span>
                  <span className={`text-[14px] leading-snug md:text-[15px] ${spout ? "text-ink/80" : "text-white/80"}`}>{it.text}</span>
                </div>
              </motion.li>
            );
          })}
        </ol>

        {sig.tokens && sig.tokens.length > 0 && (
          <div className="mt-[clamp(3.5rem,11svh,6.5rem)] max-md:mt-8 grid gap-8 max-md:gap-6 lg:grid-cols-12">
            <Rise className="lg:col-span-4">
              <span className="mono-label text-ice">What&apos;s included</span>
              <h3 className="mt-3 max-w-[22rem] font-display text-[clamp(1.6rem,2.4vw,2.25rem)] leading-[1.1] font-medium tracking-[-0.03em]">
                Combined around your business model and goals.
              </h3>
            </Rise>
            <ul className="grid gap-x-8 max-sm:grid-cols-2 max-sm:gap-x-4 sm:grid-cols-2 lg:col-span-8 lg:col-start-5 xl:grid-cols-3">
              {sig.tokens.map((t, i) => (
                <li key={t} className="border-t border-white/15">
                  <Rise delay={0.03 * i} className="flex items-center gap-3 py-3.5 text-[16px] text-white/85 max-sm:min-h-[3.25rem] max-sm:gap-2 max-sm:py-2 max-sm:text-[14px] max-sm:leading-tight">
                    <Check aria-hidden size={16} strokeWidth={2.4} className="shrink-0 text-ice" />
                    {t}
                  </Rise>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
