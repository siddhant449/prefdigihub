"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import type { ServicePageProps } from "../pages/types";
import { Glow } from "@/components/ui/atmosphere";
import { useAudit } from "@/components/providers/audit-modal";
import { useIntroReady } from "@/components/providers/intro";
import { Button } from "@/components/ui/button";
import { SmartLink } from "@/components/ui/smart-link";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { dur, ease } from "@/lib/motion";
import { Crumbs } from "../social/kit";
import { accent } from "@/components/ui/text/accent";
import { LoopVideo } from "@/components/ui/media";

/**
 * Performance hero (Darkroom poster recipe): the promise as an uppercase
 * poster across the full width (bold display, line-height 0.82, tight
 * tracking), each line rising out of its mask; under it a four-column micro
 * row in small type: what we do, for whom, how we report, and the action.
 * As you scroll away the poster lines slide apart (left and right). Below
 * the fold, one muted band of night traffic light trails (a seamless 5s loop,
 * graded cool) that only plays while on screen.
 */
export function PerformanceHero({ service, page }: ServicePageProps) {
  const ready = useIntroReady();
  const reduce = useSafeReducedMotion();
  const calm = useCalmMotion();
  const { open } = useAudit();
  const { hero, focus, why } = page;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const left = useTransform(scrollYProgress, [0, 1], ["0vw", "-6vw"]);
  const right = useTransform(scrollYProgress, [0, 1], ["0vw", "6vw"]);

  const forWhom = focus?.items.slice(0, 4).map((i) => i.title).join(", ");
  const report = why.items.find((i) => /report/i.test(i.title))?.text;
  const micro = [
    { label: "What we do", text: hero.sub },
    { label: "For whom", text: forWhom ? `${forWhom} and more.` : hero.chips.join(", ") },
    { label: "How we report", text: report ?? hero.chips.join(", ") },
  ];

  const enter = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: dur.md, ease: ease.out, delay },
  });

  return (
    <section ref={ref} id="top" className="relative overflow-hidden bg-mist pt-[clamp(6.5rem,15svh,9rem)] max-md:pt-24 pb-[clamp(3rem,8svh,5rem)] max-md:pb-9 text-ink">
      <Glow tone="ice" className="-top-[22vw] -right-[10vw] size-[60vw]" />
      <Glow tone="brand" className="top-[30%] -left-[20vw] size-[46vw]" drift={60} />
      <div className="relative container-x">
        <motion.div {...enter(0)} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <Crumbs title={service.title} />
          <p className="mono-label hidden text-slate md:block">{hero.tags.join("  ·  ")}</p>
        </motion.div>

        <h1 className="mt-[clamp(2.5rem,9svh,5.5rem)] max-md:mt-7 font-display text-[clamp(2.6rem,min(8.3vw,15svh),9.5rem)] leading-[0.82] font-bold tracking-[-0.05em] uppercase">
          <span className="sr-only">{hero.lines.join(" ").replace(/\*/g, "")}</span>
          {hero.lines.map((line, i) => (
            <motion.span
              key={line}
              aria-hidden
              style={calm ? undefined : { x: i % 2 ? right : left }}
              className={`-mx-[0.2em] -mb-[0.2em] block overflow-hidden px-[0.2em] pb-[0.2em] ${i % 2 ? "sm:text-right" : ""}`}
            >
              <motion.span
                className="block"
                initial={reduce ? false : { y: "105%" }}
                animate={ready ? { y: "0%" } : undefined}
                transition={{ duration: 0.9, ease: ease.out, delay: 0.15 + i * 0.1 }}
              >
                {accent(line, "text-brand")}
              </motion.span>
            </motion.span>
          ))}
        </h1>

        <div className="mt-[clamp(2.5rem,8svh,4.5rem)] max-md:mt-7 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {micro.map((m, i) => (
            <motion.div key={m.label} {...enter(0.45 + i * 0.08)}>
              <p className="mono-label text-brand">{m.label}</p>
              <p className="mt-2.5 max-w-[22rem] text-[15px] leading-relaxed text-slate">{m.text}</p>
            </motion.div>
          ))}
          <motion.div {...enter(0.7)} className="flex flex-col items-start gap-3 lg:items-end">
            <p className="mono-label text-brand">Start here</p>
            <Button variant="primary" icon={<ArrowUpRight size={18} />} onClick={() => open(service.title)}>
              {hero.primary}
            </Button>
            <SmartLink
              href="#process"
              className="relative text-[15px] font-medium text-ink underline decoration-line underline-offset-4 transition-colors after:absolute after:-inset-x-2 after:-inset-y-3 hover:decoration-ink focus-visible:decoration-ink"
            >
              See how we work
            </SmartLink>
          </motion.div>
        </div>

        <motion.div
          {...enter(0.8)}
          className="mt-[clamp(2.5rem,8svh,4.5rem)] max-md:mt-7 h-[clamp(11rem,30svh,20rem)] overflow-hidden rounded-[22px] bg-navy"
        >
          <LoopVideo src="/media/perf-band.mp4" poster="/media/perf-band-poster.webp" />
        </motion.div>
      </div>
    </section>
  );
}
