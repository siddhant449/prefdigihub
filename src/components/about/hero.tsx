"use client";

import { motion } from "motion/react";
import { about } from "@/lib/about";
import { useIntroReady } from "@/components/providers/intro";
import { SmartLink } from "@/components/ui/smart-link";
import { MARK, MARK_VIEWBOX as VB } from "@/components/visuals/logo-mark";
import { dur, ease } from "@/lib/motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Heading } from "@/components/service/parts";

/**
 * About hero: the title in very large type, and the Pref Digi Hub mark drawn
 * in line by hand (outline traces, then fills, then the four dots land).
 * Pure type and the brand's own shape; the liquid stays the home page's.
 */
export function AboutHero() {
  const ready = useIntroReady();
  const reduce = useSafeReducedMotion();
  const { hero } = about;
  const enter = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: dur.md, ease: ease.out, delay },
  });

  return (
    <section id="top" className="relative overflow-hidden bg-mist pt-[clamp(6.5rem,15svh,9rem)] pb-[clamp(2.5rem,7svh,4.5rem)] text-ink">
      <div className="container-x">
        <motion.div {...enter(0)} className="mono-label flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-line pb-3 text-slate">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-baseline gap-2">
              <li>
                <SmartLink href="/" className="transition-colors hover:text-ink focus-visible:text-ink">
                  Home
                </SmartLink>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-ink">
                About
              </li>
            </ol>
          </nav>
          <p className="hidden sm:block">Digital growth partner · Working globally</p>
        </motion.div>

        <div className="mt-[clamp(2.5rem,8svh,5rem)] grid items-end gap-10 md:grid-cols-12">
          <div className="md:col-span-8">
            <motion.p {...enter(0.05)} className="mono-label text-brand">
              ({hero.label})
            </motion.p>
            <Heading
              as="h1"
              play={ready}
              lines={hero.lines}
              className="mt-4 text-[clamp(3.5rem,min(11vw,19svh),12.5rem)] leading-[0.9] tracking-[-0.055em]"
            />
          </div>
          <div className="flex justify-start md:col-span-4 md:justify-end">
            <DrawnMark play={ready} reduce={reduce} />
          </div>
        </div>

        <div className="mt-[clamp(2rem,6svh,3.5rem)] grid gap-6 border-t border-line pt-5 md:grid-cols-12">
          <motion.p {...enter(0.4)} className="max-w-[34rem] text-[clamp(1.05rem,1.3vw,1.25rem)] leading-relaxed text-slate md:col-span-6">
            {hero.sub}
          </motion.p>
        </div>
      </div>
    </section>
  );
}

function DrawnMark({ play, reduce }: { play: boolean; reduce: boolean }) {
  const show = play || reduce;
  const outline = (d: string, delay: number) => (
    <motion.path
      d={d}
      fill="currentColor"
      stroke="currentColor"
      strokeWidth={1.2}
      initial={reduce ? false : { pathLength: 0, fillOpacity: 0 }}
      animate={show ? { pathLength: 1, fillOpacity: 1 } : undefined}
      transition={{
        pathLength: { duration: 1.6, ease: [0.65, 0, 0.35, 1], delay },
        fillOpacity: { duration: 0.8, ease: "easeOut", delay: delay + 1.2 },
      }}
    />
  );
  return (
    <svg
      viewBox={`${VB.x - 4} ${VB.y - 4} ${VB.w + 8} ${VB.h + 8}`}
      className="h-auto w-[clamp(8rem,22vw,19rem)] text-brand"
      role="img"
      aria-label="Pref Digi Hub mark"
    >
      {outline(MARK.arc, 0.2)}
      {outline(MARK.stroke, 0.45)}
      {MARK.dots.map((d, i) => (
        <motion.path
          key={i}
          d={d}
          className="text-teal"
          fill="currentColor"
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          initial={reduce ? false : { scale: 0, opacity: 0 }}
          animate={show ? { scale: 1, opacity: 1 } : undefined}
          transition={{ type: "spring", stiffness: 380, damping: 18, delay: 1.5 + i * 0.12 }}
        />
      ))}
    </svg>
  );
}
