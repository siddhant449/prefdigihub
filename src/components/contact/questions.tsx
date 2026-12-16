"use client";

import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { questions } from "@/lib/contact-page";
import { dur, ease, inViewMargin } from "@/lib/motion";

/**
 * The four things people ask before writing to us, answered in the open (no
 * clicks), beside one tall photo of a first conversation (Clay, Ragged Edge).
 */
export function ContactQuestions() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);

  return (
    <section className="relative bg-mist py-[clamp(4.5rem,13svh,9rem)] max-md:py-14">
      <div className="container-x grid gap-x-[clamp(2.5rem,6vw,7rem)] gap-y-9 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div ref={ref} className="lg:order-first max-lg:order-last">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-navy max-lg:aspect-[16/10] lg:sticky lg:top-[104px] lg:max-h-[calc(100svh-136px)]">
            <motion.div style={reduce ? undefined : { y }} className="absolute -inset-y-[8%] inset-x-0">
              <Image
                src="/media/contact-loft.webp"
                alt="Two people talking across a table in a bright studio"
                fill
                sizes="(max-width: 1023px) 92vw, 38vw"
                className="object-cover object-[40%_42%]"
              />
            </motion.div>
          </div>
        </div>

        <div className="lg:py-4">
          <LineReveal
            className="text-[clamp(2.1rem,min(5vw,10svh),5.25rem)] leading-[1] tracking-[-0.045em] text-ink"
            lines={["Before we", "get talking."]}
          />
          <dl className="mt-[clamp(1.75rem,5.5svh,3.75rem)] grid gap-x-[clamp(1.75rem,3vw,3.5rem)] gap-y-[clamp(1.75rem,4.5svh,3rem)] md:grid-cols-2">
            {questions.map((f, i) => (
              <motion.div
                key={f.q}
                initial={reduce ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: inViewMargin }}
                transition={{ duration: dur.md, ease: ease.out, delay: (i % 2) * 0.1 }}
              >
                <dt className="max-w-[22ch] font-display text-[clamp(1.3rem,1.65vw,1.7rem)] leading-[1.18] font-medium tracking-[-0.025em] text-ink">
                  {f.q}
                </dt>
                <dd className="mt-3 text-[17px] leading-relaxed text-slate">{f.a}</dd>
              </motion.div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
