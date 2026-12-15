"use client";

import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, useState } from "react";
import { about } from "@/lib/about";
import { cn } from "@/lib/utils";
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
  const words = tokens(about.story);

  return (
    <section className="relative overflow-clip bg-mist py-[clamp(4rem,12svh,8rem)] max-md:py-12 text-ink">
      <Glow tone="teal" className="top-[8%] -right-[20vw] size-[46vw]" />
      <Glow tone="ice" className="-bottom-[16vw] -left-[16vw] size-[44vw]" drift={70} />
      <div className="relative container-x">
        <ChapterHead index="01" label="Our story" note="Why we exist" />
        <p
          ref={ref}
          className="mt-[clamp(2rem,6svh,4rem)] max-md:mt-7 max-w-[68rem] font-display text-[clamp(1.75rem,3.6vw,3.6rem)] leading-[1.12] font-medium tracking-[-0.035em]"
        >
          {words.map((w, i) => (
            <Word key={i} word={w} still={reduce} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
          ))}
        </p>

        {/* working moments: an uneven collage, each photo with a small caption */}
        <ul className="mt-[clamp(3rem,10svh,6rem)] max-md:mt-8 grid grid-cols-2 gap-x-[clamp(0.75rem,2vw,1.75rem)] gap-y-[clamp(1.25rem,3svh,2rem)] md:grid-cols-12 md:items-start">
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

type Token = { text: string; mark: boolean; tail: string };

/** Split the story into words; *phrases* stay whole and get a marker, trailing punctuation stays unmarked. */
function tokens(story: string): Token[] {
  const out: Token[] = [];
  for (const part of story.split(/(\*[^*]+\*)/)) {
    if (!part) continue;
    if (part.startsWith("*")) {
      out.push({ text: part.slice(1, -1).replace(/ /g, "\u00a0"), mark: true, tail: "" });
      continue;
    }
    const lead = part.match(/^[^\s]+/)?.[0];
    let rest = part;
    if (lead && out.length) {
      out[out.length - 1].tail += lead;
      rest = part.slice(lead.length);
    }
    for (const w of rest.split(/\s+/)) if (w) out.push({ text: w, mark: false, tail: "" });
  }
  return out;
}

/**
 * One word of the story. Its ink rises from faint to full with the reading
 * progress. A marked word, once lit, pops toward the reader on its own: it
 * tips up in 3D, swells, then settles a touch larger and lifted, while a brand
 * marker sweeps under its lower half. Scrolling back lets it sink again.
 */
function Word({ word, still, progress, range }: { word: Token; still: boolean; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  const at = Math.min(range[1], 0.97);
  const [lit, setLit] = useState(false);
  useMotionValueEvent(progress, "change", (v) => {
    if (word.mark && !still) setLit(v >= at);
  });
  const on = still || lit;
  const pop = [0.34, 1.56, 0.64, 1] as const;
  return (
    <>
      <motion.span style={still ? undefined : { opacity }}>
        {word.mark ? (
          // side room so the settled, slightly larger word never touches its neighbours or its punctuation
          <motion.span
            className={cn("relative isolate mx-[0.1em] inline-block transition-colors duration-500", on && "text-(--color-brand) night:text-ice")}
            style={{ transformOrigin: "50% 85%", transformPerspective: 700 }}
            initial={false}
            animate={
              still
                ? undefined
                : on
                  ? { scale: [1, 1.2, 1.05], rotateX: [0, -22, 0], y: ["0em", "-0.16em", "-0.04em"], textShadow: "0 0.14em 0.3em rgba(8,20,45,0.28)" }
                  : { scale: 1, rotateX: 0, y: "0em", textShadow: "0 0em 0em rgba(8,20,45,0)" }
            }
            transition={{ duration: on ? 0.9 : 0.4, ease: on ? "easeOut" : "easeInOut", times: on ? [0, 0.45, 1] : undefined }}
          >
            {/* the marker spans the word only; punctuation rides along outside it */}
            <span className="relative">
              <motion.span
                aria-hidden
                initial={false}
                animate={{ scaleX: on ? 1 : 0 }}
                transition={{ duration: on ? 0.7 : 0.3, ease: on ? pop : "easeInOut", delay: on && !still ? 0.15 : 0 }}
                className="absolute inset-x-[-0.06em] bottom-[0.04em] -z-10 h-[0.34em] origin-left -rotate-[0.6deg] rounded-[0.08em] bg-ice/80 night:bg-brand/70"
              />
              {word.text}
            </span>
            {word.tail}
          </motion.span>
        ) : (
          <>
            {word.text}
            {word.tail}
          </>
        )}
      </motion.span>{" "}
    </>
  );
}
