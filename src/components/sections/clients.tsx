"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { motion } from "motion/react";
import { clients } from "@/lib/content";
import { SectionHead } from "@/components/ui/section-head";
import { dur, ease, inViewMargin } from "@/lib/motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * Client logos as an infinite horizontal carousel. Logos only, each on its own
 * white tile (the files have white backgrounds, so the tiles read the same in
 * day and night mode). CSS-only loop: one track holding two identical halves
 * slides by -50%; each half repeats the logos so it is always wider than the
 * screen (no gap at the seam on wide displays). Edges fade out; hovering
 * pauses it so a logo can be read. Reduced motion: a still, wrapped row.
 */
const REPEAT = 3; // logos per half = clients x REPEAT

function LogoTile({ c, decorative }: { c: (typeof clients)[number]; decorative: boolean }) {
  return (
    <li
      aria-hidden={decorative || undefined}
      className="keep-light mx-2 flex h-[clamp(5.5rem,9vw,7rem)] w-[clamp(11rem,17vw,15rem)] shrink-0 items-center justify-center rounded-[22px] border border-line bg-white px-6 sm:mx-3"
    >
      <Image
        src={c.src}
        alt={decorative ? "" : `${c.name} logo`}
        width={c.w}
        height={c.h}
        sizes="200px"
        className="max-h-[62%] w-auto max-w-full object-contain"
      />
    </li>
  );
}

export function Clients() {
  const reduce = useSafeReducedMotion();
  const half = Array.from({ length: REPEAT }, () => clients).flat();

  return (
    <section id="clients" aria-label="Clients" className="relative bg-mist pt-[clamp(3rem,9svh,6rem)] max-md:pt-9 pb-[clamp(1rem,3svh,2rem)] text-ink">
      <div className="container-x">
        <SectionHead label="Trusted by growing businesses" note={`${clients.length} brands, many sectors`} />
      </div>

      <motion.div
        className="mt-[clamp(1.75rem,5svh,3rem)] max-md:mt-6"
        initial={reduce ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: inViewMargin }}
        transition={{ duration: dur.lg, ease: ease.out }}
      >
        {reduce ? (
          <ul className="container-x flex flex-wrap justify-center gap-y-4">
            {clients.map((c) => (
              <LogoTile key={c.name} c={c} decorative={false} />
            ))}
          </ul>
        ) : (
          // pause on hover: the selector sits on the wrapper itself (no group-hover on its own element)
          <div className="mask-fade-x overflow-hidden [&:hover_.logo-track]:[animation-play-state:paused]">
            <div className="logo-track flex w-max animate-marquee" style={{ "--marquee-duration": "45s" } as CSSProperties}>
              {[0, 1].map((h) => (
                <ul key={h} className="flex shrink-0" aria-hidden={h === 1 || undefined}>
                  {half.map((c, i) => (
                    // only the first set of the first half is announced; the rest are visual repeats
                    <LogoTile key={`${h}-${i}`} c={c} decorative={h === 1 || i >= clients.length} />
                  ))}
                </ul>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </section>
  );
}
