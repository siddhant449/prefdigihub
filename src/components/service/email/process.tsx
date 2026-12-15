"use client";

import { motion } from "motion/react";
import type { ServicePage } from "@/lib/service-pages";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Rise, pad2 } from "../parts";
import { accent } from "@/components/ui/text/accent";
import { Mask, draw } from "./kit";
import { Glow } from "@/components/ui/atmosphere";

/**
 * Email process, after Hello Monday's "Code of Honor": a small label and a
 * large upright serif heading with the intro set beside it, then the steps in
 * one row of five (three columns on tablets). Each step sits under a hairline
 * that draws in, its serif title rising out of a mask and its detail fading up
 * beneath. Soft colour fields sit behind.
 */
export function EmailProcess({ page }: { page: ServicePage }) {
  const p = page.process;
  return (
    <section id="process" className="relative overflow-clip scroll-mt-24 bg-mist py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-ink">
      <Glow tone="ice" className="top-[4vw] -left-[16vw] size-[54vw]" />
      <Glow tone="teal" className="-bottom-[20vw] right-[6vw] size-[40vw]" drift={50} />
      <div className="relative container-x">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-8">
          <div className="lg:col-span-7">
            <Rise>
              <p className="mono-label text-slate">{p.label}</p>
            </Rise>
            <h2 className="mt-4 font-serif text-[clamp(2.6rem,min(5.5vw,10svh),5.75rem)] leading-[0.9] font-normal tracking-[-0.02em]">
              {p.lines.map((l, i) => (
                <Mask key={l} delay={0.08 * i} duration={1}>
                  {accent(l, "em-serif text-brand")}
                </Mask>
              ))}
            </h2>
          </div>
          <Rise delay={0.2} className="lg:col-span-4 lg:col-start-9">
            <p className="max-w-[34rem] text-[17px] leading-relaxed max-md:text-[16px] text-slate">{p.body}</p>
          </Rise>
        </div>

        <ol className="mt-[clamp(3rem,9svh,5.5rem)] max-md:mt-8 grid gap-x-6 gap-y-2 max-md:grid-cols-2 max-md:gap-x-4 max-md:gap-y-1 md:grid-cols-3 md:gap-y-8 lg:grid-cols-5">
          {p.steps.map((s, i) => (
            <Step key={s.title} i={i} title={s.title} text={s.text} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function Step({ i, title, text }: { i: number; title: string; text: string }) {
  const reduce = useSafeReducedMotion();
  return (
    <li className="group relative pt-3 pb-5 max-md:pb-3 max-md:last:odd:col-span-2">
      <motion.span
        aria-hidden
        className="absolute inset-x-0 top-0 block h-px origin-left bg-ink/25"
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 1, ease: draw, delay: 0.08 * i }}
      />
      <span className="mono-label text-slate">{pad2(i + 1)}</span>
      <h3>
        <Mask
          delay={0.12 + 0.08 * i}
          className="mt-3 max-md:mt-1.5"
          innerClassName="font-serif text-[clamp(1.6rem,2.1vw,2.1rem)] leading-[1.05] font-normal tracking-[-0.01em] transition-colors duration-300 group-hover:text-brand"
        >
          {title}
        </Mask>
      </h3>
      <motion.p
        initial={reduce ? false : { opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.25 + 0.08 * i }}
        className="mt-3 max-w-[24rem] text-[15px] leading-relaxed text-slate max-md:mt-1.5 max-md:leading-snug"
      >
        {text}
      </motion.p>
    </li>
  );
}
