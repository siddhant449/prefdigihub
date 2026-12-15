"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { useCalmMotion, useCalmValue } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { accent } from "@/components/ui/text/accent";
import { pad2 } from "../parts";
import type { ServicePageProps } from "../pages/types";
import { Mask, expo } from "./kit";
import { Glow } from "@/components/ui/atmosphere";

/**
 * Email intro, after 14islands' culture page: a tiny two-line label set in
 * from the left, a big statement across two thirds of the page, then the four
 * points in the right half. Every block rises 48px into place (about 1s) and
 * the points ride the scroll with a small parallax of their own (desktop).
 */
export function EmailIntro({ service, page }: ServicePageProps) {
  const { intro } = page;
  const ref = useRef<HTMLElement>(null);
  const calm = useCalmMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const drift = [
    useCalmValue(useTransform(scrollYProgress, [0, 1], [10, -10]), 0, calm),
    useCalmValue(useTransform(scrollYProgress, [0, 1], [17, -17]), 0, calm),
    useCalmValue(useTransform(scrollYProgress, [0, 1], [12, -12]), 0, calm),
    useCalmValue(useTransform(scrollYProgress, [0, 1], [15, -15]), 0, calm),
  ];

  return (
    <section ref={ref} className="relative overflow-clip bg-surface py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-ink">
      <Glow tone="teal" className="top-[25%] -right-[20vw] size-[50vw]" />
      <div className="relative container-x">
        <div className="grid lg:grid-cols-12">
          <Lift className="mono-label leading-[1.5] text-slate lg:col-span-4 lg:col-start-4">
            <span className="block">{intro.label}</span>
            <span className="block text-ink">{service.title}</span>
          </Lift>
        </div>

        <h2 className="mt-[clamp(1.75rem,5svh,3rem)] max-md:mt-6 max-w-[68rem] font-display text-[clamp(2.25rem,4.7vw,4.75rem)] leading-[1.08] font-medium tracking-[-0.04em]">
          {intro.lines.map((l, i) => (
            <Mask key={l} delay={0.08 * i} duration={1}>
              {accent(l, "em-serif text-brand")}
            </Mask>
          ))}
        </h2>

        <div className="mt-[clamp(2.5rem,8svh,5rem)] max-md:mt-7 grid gap-10 max-md:gap-6 lg:grid-cols-12 lg:gap-x-8">
          <Lift className="lg:col-span-4">
            <p className="max-w-[26rem] text-[17px] leading-relaxed max-md:text-[16px] text-slate">{intro.body}</p>
          </Lift>
          <ol className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
            {intro.points.map((p, i) => (
              <Point key={p.title} i={i} y={drift[i % drift.length]} title={p.title} text={p.text} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** 14islands block reveal: y 48px to 0 with the fade, about 1s. */
function Lift({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const reduce = useSafeReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1, ease: expo, delay }}
    >
      {children}
    </motion.div>
  );
}

function Point({ i, y, title, text }: { i: number; y: MotionValue<number>; title: string; text: string }) {
  return (
    <motion.li style={{ y }}>
      <Lift delay={0.1 * i}>
        <h3 className="flex items-baseline gap-3 font-display text-[clamp(1.2rem,1.45vw,1.4rem)] leading-[1.2] font-medium tracking-[-0.02em]">
          <span className="mono-label text-brand">{pad2(i + 1)}</span>
          {title}
        </h3>
        <p className="mt-2.5 text-[15px] leading-relaxed text-slate">{text}</p>
      </Lift>
    </motion.li>
  );
}
