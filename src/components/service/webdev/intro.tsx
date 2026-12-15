"use client";

import { motion } from "motion/react";
import { useState } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { accent } from "@/components/ui/text/accent";
import { cn } from "@/lib/utils";
import { Mask, expo } from "../email/kit";
import { Glow } from "@/components/ui/atmosphere";
import { Photo } from "@/components/ui/photo";

/**
 * Web intro, after Hello Monday's about page: a large upright serif title
 * across the page, then a display paragraph that starts at column 5. The four
 * qualities follow as one sentence with footnote numbers, and their notes sit
 * underneath; pointing at a quality brings its note forward. The empty
 * first columns hold one photo: a page sketched as a paper wireframe.
 */
export function WebIntro({ page }: { page: ServicePage }) {
  const { intro } = page;
  const reduce = useSafeReducedMotion();
  const [hot, setHot] = useState<number | null>(null);
  const n = intro.points.length;
  const rise = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "0px 0px -10% 0px" },
    transition: { duration: 1, ease: expo, delay },
  });

  return (
    <section className="relative overflow-clip bg-surface py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-ink">
      <Glow tone="teal" className="top-[35%] -left-[22vw] size-[54vw]" />
      <div className="relative container-x">
        <motion.p {...rise(0)} className="mono-label text-slate">
          {intro.label}
        </motion.p>
        <h2 className="mt-5 font-serif text-[clamp(2.6rem,5.6vw,6rem)] leading-[0.88] font-normal tracking-[-0.02em]">
          {intro.lines.map((l, i) => (
            <Mask key={l} delay={0.08 * i} duration={1}>
              {accent(l, "em-serif text-brand")}
            </Mask>
          ))}
        </h2>

        <div className="mt-[clamp(2rem,6svh,3.5rem)] max-md:mt-7 grid gap-y-10 max-md:gap-y-6 lg:grid-cols-12 lg:gap-x-8">
          <Photo
            src="/media/web-wireframe.webp"
            alt="A website wireframe sketched in a notebook, beside a pen and a phone"
            ratio="4/5"
            position="62% 50%"
            sizes="(min-width: 1024px) 22vw, 90vw"
            className="max-w-[22rem] max-md:aspect-[16/10]! max-md:max-w-none lg:col-span-3 lg:row-start-1 lg:max-w-none lg:self-start"
          />
          <div className="lg:col-span-7 lg:col-start-5 lg:row-start-1">
            <motion.p {...rise(0.1)} className="font-display text-[clamp(1.15rem,1.6vw,1.5rem)] leading-[1.38] font-medium tracking-[-0.015em] text-ink">
              {intro.body}
            </motion.p>

            <motion.p {...rise(0.2)} className="mt-[clamp(2rem,6svh,3.25rem)] max-md:mt-7 font-display text-[clamp(1.5rem,2.6vw,2.4rem)] max-md:text-[1.3rem] leading-[1.4] font-medium sm:leading-[1.2] tracking-[-0.035em]">
              <span className="text-slate">Every build is </span>
              {intro.points.map((p, i) => (
                <span key={p.title}>
                  <span
                    onMouseEnter={() => setHot(i)}
                    onMouseLeave={() => setHot(null)}
                    className={cn("transition-colors duration-300", hot === i ? "text-brand" : "text-ink")}
                  >
                    {p.title}
                    <sup className="ml-0.5 align-super font-mono text-[max(12px,0.42em)] font-medium tracking-normal text-brand">{i + 1}</sup>
                  </span>
                  {i < n - 2 ? <span className="text-slate">, </span> : i === n - 2 ? <span className="text-slate"> and </span> : <span className="text-slate">.</span>}
                </span>
              ))}
            </motion.p>

            <ol className="mt-[clamp(1.75rem,5svh,2.75rem)] max-md:mt-6 grid gap-x-8 gap-y-4 max-md:gap-y-2.5 sm:grid-cols-2">
              {intro.points.map((p, i) => (
                <motion.li
                  key={p.title}
                  {...rise(0.25 + 0.06 * i)}
                  className={cn("flex gap-3 text-[15px] leading-relaxed transition-colors duration-300", hot === i ? "text-ink" : "text-slate")}
                >
                  <span className="font-mono text-[13px] leading-[1.75] text-brand">{i + 1}</span>
                  <span>{p.text}</span>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
