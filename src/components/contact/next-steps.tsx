"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { nextSteps } from "@/lib/contact-page";
import { dur, ease, inViewMargin } from "@/lib/motion";
import { Clip } from "./clip";

/**
 * What happens next, after Instrument's contact page: one wide piece of real
 * footage and plain columns under it. The three steps read as sentences: who
 * does it (muted), then what they do. The footage opens out as it arrives.
 */
export function ContactNextSteps() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.25"] });
  const clipPath = useTransform(scrollYProgress, [0, 1], ["inset(12% 14% 12% 14% round 48px)", "inset(0% 0% 0% 0% round 28px)"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.18, 1]);

  return (
    <section className="relative bg-mist py-[clamp(4.5rem,13svh,9rem)] max-md:py-14">
      <div className="container-x">
        <div className="grid gap-x-12 gap-y-4 lg:grid-cols-[1.5fr_1fr] lg:items-end">
          <LineReveal
            className="text-[clamp(2.1rem,min(5vw,10svh),5.25rem)] leading-[1] tracking-[-0.045em] text-ink"
            lines={["From first hello to", "a clear way forward."]}
          />
          <p className="max-w-[42ch] text-[clamp(1.0625rem,1.25vw,1.2rem)] leading-relaxed text-slate lg:justify-self-end">
            Reaching out shouldn&apos;t feel like a big commitment. Here&apos;s what you can expect after sending your
            enquiry.
          </p>
        </div>

        <div ref={ref} className="mt-[clamp(1.75rem,5svh,3.5rem)]">
          <motion.div
            data-surface="dark"
            style={reduce ? undefined : { clipPath }}
            className="aspect-[2/1] max-h-[64svh] w-full overflow-hidden rounded-[28px] bg-navy max-md:aspect-[4/3]"
          >
            <motion.div style={reduce ? undefined : { scale }} className="size-full">
              <Clip name="talk" className="object-[50%_30%]" />
            </motion.div>
          </motion.div>
        </div>

        <ol className="mt-[clamp(1.5rem,4.5svh,3rem)] grid gap-x-[clamp(1.5rem,3vw,3.5rem)] gap-y-8 md:grid-cols-3">
          {nextSteps.map((s, i) => (
            <motion.li
              key={s.who}
              initial={reduce ? false : { opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: inViewMargin }}
              transition={{ duration: dur.md, ease: ease.out, delay: i * 0.12 }}
            >
              <h3 className="max-w-[15ch] text-[clamp(1.6rem,2.3vw,2.5rem)] leading-[1.08] tracking-[-0.035em] text-ink">
                <span className="text-brand">{s.who}</span> {s.what}
              </h3>
              <p className="mt-3 max-w-[38ch] text-[17px] leading-relaxed text-slate">{s.text}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
