"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { about } from "@/lib/about";
import Image from "next/image";
import { ChapterHead } from "@/components/ui/chapter-head";
import { MediaWindow } from "@/components/ui/media";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Glow } from "@/components/ui/atmosphere";

/**
 * 01 Our story: one paragraph in large type whose words light up as you read
 * down the page, then an off-centre image (a quiet desk) that wipes open from
 * its bottom edge and drifts against the scroll.
 */
export function AboutStory() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = about.story.split(" ");

  return (
    <section className="relative overflow-clip bg-mist py-[clamp(4rem,12svh,8rem)] text-ink">
      <Glow tone="teal" className="top-[8%] -right-[20vw] size-[46vw]" />
      <Glow tone="ice" className="-bottom-[16vw] -left-[16vw] size-[44vw]" drift={70} />
      <div className="relative container-x">
        <ChapterHead index="01" label="Our story" note="Why we exist" />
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

        {/* atmosphere, not a claim: a quiet desk, wiped open from below and drifting as the page moves */}
        <div className="mt-[clamp(3rem,10svh,6rem)] grid md:grid-cols-12">
          <MediaWindow className="aspect-[3/2] rounded-[clamp(14px,1.6vw,24px)] bg-surface md:col-span-8 md:col-start-5 lg:col-span-7 lg:col-start-6">
            <Image
              src="/media/about-studio.webp"
              alt=""
              fill
              sizes="(min-width: 1024px) 58vw, (min-width: 768px) 66vw, 92vw"
              className="object-cover object-[50%_60%]"
            />
            {/* night: a navy veil so the white wall doesn't glare on the dark page (no filter on the drifting layer) */}
            <span aria-hidden className="pointer-events-none absolute inset-0 night:bg-[#0b1220]/40" />
          </MediaWindow>
        </div>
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
