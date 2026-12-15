"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import type { ServicePageProps } from "../pages/types";
import { accent } from "@/components/ui/text/accent";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { inViewMargin } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Rise, pad2 } from "../parts";
import { Glow } from "@/components/ui/atmosphere";
import { LiveCard, Photo } from "@/components/ui/photo";

/** The intro statement set line by line (from the page's intro heading and body). */
const LINES = [
  "Search is no longer just *blue links*.",
  "People ask complete questions,",
  "compare options in conversation",
  "and let AI summarize the answer.",
  "Traditional search still matters.",
  "The opportunity is one foundation",
  "for organic results and AI discovery.",
];
const PARAGRAPHS = [LINES.slice(0, 1), LINES.slice(1, 4), LINES.slice(4)].map((l) => l.join(" "));

/**
 * 01 AI intro, after Obys: the statement is the section. Each line rises out
 * of its mask, then as you scroll the lines drift apart like an opening
 * accordion (each one about 1.25 times further than the line above). The
 * four shifts sit as small notes in the right margin, under a photo of
 * someone asking their phone, with the AI answer naming Your Business looping
 * over it. Below lg the set lines would break into short leftovers, so the
 * same words run on as three paragraphs.
 */
export function AiIntro({ page }: ServicePageProps) {
  const { intro } = page;
  const ref = useRef<HTMLElement>(null);
  const calm = useCalmMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  return (
    <section ref={ref} className="relative overflow-clip bg-mist py-[clamp(4rem,12svh,7.5rem)] max-md:py-12 text-ink">
      <Glow tone="brand" className="-top-[22vw] -left-[18vw] size-[56vw]" />
      <Glow tone="ice" className="top-[30%] -right-[20vw] size-[46vw]" drift={70} />
      <div className="relative container-x grid gap-12 max-md:gap-6 lg:grid-cols-12">
        <h2 className="sr-only">{intro.label}</h2>
        <div className="flex flex-col gap-[0.6em] font-display text-[clamp(1.6rem,2.9vw,3rem)] leading-[1.18] font-medium tracking-[-0.03em] text-pretty lg:hidden">
          {PARAGRAPHS.map((t) => (
            <Rise key={t}>
              <p>{accent(t)}</p>
            </Rise>
          ))}
        </div>
        <p className="hidden font-display text-[clamp(1.6rem,2.9vw,3rem)] leading-[1.18] font-medium tracking-[-0.03em] lg:col-span-8 lg:block">
          {LINES.map((l, i) => (
            <Line key={l} i={i} p={scrollYProgress} spread={!calm}>
              {accent(l)}
            </Line>
          ))}
        </p>

        <aside className="lg:col-span-4 lg:col-start-9">
          <Photo
            src="/media/ai-ask.webp"
            alt="A woman asking her phone a question on a city street at night"
            ratio="4/3"
            position="72% 40%"
            sizes="(min-width: 1024px) 30vw, 100vw"
            className="mb-8"
          >
            <LiveCard className="bottom-3 left-3 max-w-[17rem]">
              <span className="mono-label block text-[13px] text-brand">AI answer</span>
              <span className="mt-1 block">
                <span className="font-semibold text-brand">Your Business</span> is a strong fit, with clear pricing and fast replies.
              </span>
            </LiveCard>
          </Photo>
          <Rise>
            <p className="mono-label text-slate">
              <span className="text-brand">01</span>&nbsp;&nbsp;{intro.label}
            </p>
          </Rise>
          <ol className="mt-6 flex flex-col gap-5">
            {intro.points.map((pt, i) => (
              <li key={pt.title}>
                <Rise delay={0.2 + i * 0.08}>
                  <p className="text-[14px] leading-relaxed">
                    <span className="mono-label mr-2 text-[13px] text-brand">{pad2(i + 1)}</span>
                    <span className="font-medium text-ink">{pt.title}.</span> <span className="text-slate">{pt.text}</span>
                  </p>
                </Rise>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </section>
  );
}

function Line({ i, p, spread, children }: { i: number; p: MotionValue<number>; spread: boolean; children: React.ReactNode }) {
  const reduce = useSafeReducedMotion();
  // Obys measured 6, 7.9, 9.9 ... px per line at 500px of scroll: 6 x 1.25^i, scaled to the section's pass
  const y = useTransform(p, [0.35, 1], [0, 6 * Math.pow(1.25, i) * 3]);
  return (
    <motion.span className="block" style={spread ? { y } : undefined}>
      {/* in view is read on the mask: a wrapped line pushed fully below it never intersects */}
      <motion.span
        className="-mx-[0.2em] block overflow-hidden px-[0.2em] pb-[0.28em] -mb-[0.28em]"
        initial={reduce ? false : "hidden"}
        whileInView="shown"
        viewport={{ once: true, margin: inViewMargin }}
      >
        <motion.span
          className={cn("block lg:whitespace-nowrap")}
          variants={{ hidden: { y: "110%" }, shown: { y: "0%" } }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: i * 0.06 }}
        >
          {children}
        </motion.span>
      </motion.span>
    </motion.span>
  );
}
