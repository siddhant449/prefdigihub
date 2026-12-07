"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { about } from "@/lib/about";
import { ChapterHead } from "@/components/ui/chapter-head";
import { Photo } from "@/components/ui/photo";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Glow } from "@/components/ui/atmosphere";

/**
 * 01 Our story: one paragraph in large type whose words light up as you read
 * down the page, then an uneven collage of four working moments (planning,
 * workshops, reporting, together), each with a mono caption. Placeholder
 * stock until real team photos exist (see public/media/CREDITS.md).
 */
const moments = [
  { src: "/media/about-team-1.webp", caption: "Planning", alt: "A team planning around a table with notebooks and coffee", ratio: "3/2", cell: "col-span-2 md:col-span-6", sizes: "(min-width: 768px) 48vw, 92vw", position: "50% 55%" },
  { src: "/media/about-team-3.webp", caption: "Reporting", alt: "Hands marking up a printed report beside a laptop", ratio: "4/5", cell: "md:col-span-3 md:col-start-9 md:mt-[clamp(3rem,12svh,8rem)]", sizes: "(min-width: 768px) 24vw, 46vw", position: "50% 45%" },
  { src: "/media/about-team-2.webp", caption: "Workshops", alt: "A team workshop at a flipchart covered in sticky notes", ratio: "4/5", cell: "md:col-span-3 md:col-start-2 md:-mt-[clamp(1rem,4svh,3rem)]", sizes: "(min-width: 768px) 24vw, 46vw", position: "66% 50%" },
  { src: "/media/about-team-4.webp", caption: "Working together", alt: "Colleagues reviewing charts together on a laptop", ratio: "3/2", cell: "col-span-2 md:col-span-5 md:col-start-6 md:mt-[clamp(1.5rem,5svh,3.5rem)]", sizes: "(min-width: 768px) 40vw, 92vw", position: "50% 50%" },
] as const;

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

        {/* working moments: an uneven collage, each photo with a small caption */}
        <ul className="mt-[clamp(3rem,10svh,6rem)] grid grid-cols-2 gap-x-[clamp(0.75rem,2vw,1.75rem)] gap-y-[clamp(1.25rem,3svh,2rem)] md:grid-cols-12 md:items-start">
          {moments.map((m, i) => (
            <li key={m.src} className={m.cell}>
              <Photo src={m.src} alt={m.alt} ratio={m.ratio} sizes={m.sizes} position={m.position} />
              <p className="mono-label mt-3 flex gap-3 text-[13px] text-slate">
                <span className="text-brand">{String(i + 1).padStart(2, "0")}</span>
                {m.caption}
              </p>
            </li>
          ))}
        </ul>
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
