"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { about } from "@/lib/about";
import { SectionHead } from "@/components/ui/section-head";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/** 01 Our story: one paragraph in large type whose words light up as you read down the page. */
export function AboutStory() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = about.story.split(" ");

  return (
    <section className="relative bg-mist py-[clamp(4rem,12svh,8rem)] text-ink">
      <div className="container-x">
        <SectionHead index="01" label="Our story" note="Why we exist" />
        <p
          ref={ref}
          className="mt-[clamp(2rem,6svh,4rem)] max-w-[68rem] font-display text-[clamp(1.75rem,3.6vw,3.6rem)] leading-[1.12] font-medium tracking-[-0.035em]"
        >
          {reduce
            ? about.story
            : words.map((w, i) => (
                <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
                  {w}
                </Word>
              ))}
        </p>
      </div>
    </section>
  );
}

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <>
      <motion.span style={{ opacity }}>{children}</motion.span>{" "}
    </>
  );
}
