"use client";

import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import type { ServicePageProps } from "../pages/types";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { cn } from "@/lib/utils";
import { Heading, Rise, pad2 } from "../parts";
import { Glow } from "@/components/ui/atmosphere";

/**
 * 04 AI framework, after Exo Ape's "How we work" staircase: six steps climb
 * from bottom left to top right, each a step higher than the last, and the
 * heading sits in the open space above the low steps. While it passes, each
 * column rides the scroll at its own rate so the stair steepens a little.
 * Phones and reduced motion: a plain numbered list.
 */
export function AiProcess({ page }: ServicePageProps) {
  const p = page.process;
  const n = p.steps.length;
  const ref = useRef<HTMLElement>(null);
  const calm = useCalmMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const prog = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });

  return (
    <section
      ref={ref}
      id="process"
      className="relative scroll-mt-24 overflow-clip bg-surface py-[clamp(4.5rem,13svh,8.5rem)] text-ink [--rise:clamp(3.5rem,9svh,6rem)]"
    >
      {/* fields along the staircase: low left where it starts, high right where it ends */}
      <Glow tone="ice" className="-bottom-[20vw] -left-[18vw] size-[50vw]" />
      <Glow tone="brand" className="-top-[16vw] -right-[18vw] size-[46vw]" drift={70} />
      <div className="relative container-x">
        <div className={cn("grid gap-y-10", !calm && "lg:grid-cols-6 lg:gap-x-6")}>
          {/* heading: top left, over the lowest steps */}
          <div className={cn(!calm && "lg:col-span-3 lg:col-start-1 lg:row-start-1 lg:self-start")}>
            <Rise>
              <p className="mono-label text-slate">
                <span className="text-brand">04</span>&nbsp;&nbsp;{p.label}
              </p>
            </Rise>
            <Heading lines={p.lines} className="mt-5 text-[clamp(2rem,min(3.4vw,6.5svh),3.6rem)] leading-[1.04] tracking-[-0.035em]" />
            <Rise delay={0.15}>
              <p className="mt-4 max-w-[26rem] text-[16px] leading-relaxed text-slate">{p.body}</p>
            </Rise>
          </div>

          <ol className={cn("flex flex-col gap-8", !calm && "lg:contents")}>
            {p.steps.map((s, i) => (
              <Step key={s.title} i={i} n={n} prog={prog} stair={!calm} title={s.title} text={s.text} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Step({
  i,
  n,
  prog,
  stair,
  title,
  text,
}: {
  i: number;
  n: number;
  prog: MotionValue<number>;
  stair: boolean;
  title: string;
  text: string;
}) {
  // later (higher) columns travel further: the stair steepens as it passes
  const travel = 14 + i * 9;
  const y = useTransform(prog, [0, 1], [travel, -travel]);
  return (
    <motion.li
      style={stair ? { y, gridColumnStart: i + 1, gridRowStart: 1, marginTop: `calc(var(--rise) * ${n - 1 - i})` } : undefined}
      className={cn(stair && "lg:self-start")}
    >
      <Rise delay={0.06 * i} className="border-t border-ink/20 pt-4">
        <p className="flex items-baseline gap-3">
          <span className="mono-label text-[13px] text-brand tabular-nums">{pad2(i + 1)}</span>
          <span className="font-display text-[clamp(1.35rem,1.9vw,2.1rem)] leading-[1.08] font-medium tracking-[-0.03em]">{title}</span>
        </p>
        <p className="mt-2.5 text-[15px] leading-relaxed text-slate">{text}</p>
      </Rise>
    </motion.li>
  );
}
