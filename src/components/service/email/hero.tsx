"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { useAudit } from "@/components/providers/audit-modal";
import { useIntroReady } from "@/components/providers/intro";
import { Button } from "@/components/ui/button";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Heading } from "../parts";
import type { ServicePageProps } from "../pages/types";
import { Crumbs, expo } from "./kit";
import { Glow } from "@/components/ui/atmosphere";

/**
 * Email hero, after Hello Monday's "Who we are": an upright serif title set
 * very large (line-height .85) across the page, and the promise as a display
 * paragraph that starts at column 5. What the service covers sits in the
 * left margin beside it, like their "Jump ahead" index. On large screens a
 * portrait photo of someone reading on their phone is tucked into the space
 * beside the short title lines; it wipes up from its bottom edge once the
 * title has risen. On scroll the title, photo and paragraph drift up at three
 * different speeds (desktop only).
 */
export function EmailHero({ service, page }: ServicePageProps) {
  const ready = useIntroReady();
  const reduce = useSafeReducedMotion();
  const calm = useCalmMotion();
  const { open } = useAudit();
  const { hero } = page;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const bodyY = useTransform(scrollYProgress, [0, 1], [0, -30]);
  const photoY = useTransform(scrollYProgress, [0, 1], [0, -150]);
  const enter = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 1, ease: expo, delay },
  });

  return (
    <section ref={ref} id="top" className="relative overflow-hidden bg-mist pt-[clamp(6.5rem,15svh,9rem)] max-md:pt-24 pb-[clamp(3.5rem,10svh,6.5rem)] max-md:pb-12 text-ink">
      <Glow tone="ice" className="-top-[20vw] right-[4vw] size-[58vw]" />
      <Glow tone="brand" className="bottom-[-18vw] -left-[18vw] size-[44vw]" drift={60} />
      <div className="relative container-x">
        <motion.div {...enter(0)}>
          <Crumbs title={service.title} tags={hero.tags} />
        </motion.div>

        <div className="relative mt-[clamp(2rem,7svh,4.5rem)] max-md:mt-7">
          <motion.div style={calm ? undefined : { y: titleY }}>
            <Heading
              as="h1"
              play={ready}
              lines={hero.lines}
              accentClass="em-serif text-brand"
              className="font-serif text-[clamp(3.25rem,min(8.6vw,13.5svh),10rem)] leading-[0.85] font-normal tracking-[-0.025em]"
            />
          </motion.div>

          {/* the reader, tucked beside the short lines; its foot sits on the title's last line so it never reaches the paragraph */}
          <motion.div
            aria-hidden
            style={calm ? undefined : { y: photoY }}
            className="absolute right-0 bottom-[0.1em] hidden w-[clamp(11rem,17vw,17rem)] text-[clamp(3.25rem,min(8.6vw,13.5svh),10rem)] lg:block"
          >
            <motion.div
              className="relative aspect-[4/5] overflow-hidden rounded-[14px] bg-line"
              initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0% round 14px)" }}
              animate={ready ? { clipPath: "inset(0% 0% 0% 0% round 14px)" } : undefined}
              transition={{ duration: 1, ease: [0.52, 0, 0, 1], delay: 0.55 }}
            >
              <Image src="/media/email-reading.webp" alt="" fill sizes="(min-width: 1024px) 17rem, 1px" className="object-cover object-[50%_40%]" />
            </motion.div>
          </motion.div>
        </div>

        <motion.div
          style={calm ? undefined : { y: bodyY }}
          className="mt-[clamp(2rem,6svh,3.75rem)] max-md:mt-7 grid gap-8 lg:grid-cols-12 lg:gap-x-8"
        >
          <motion.ul {...enter(0.5)} aria-label={`${service.title} covers`} className="order-2 flex flex-wrap gap-x-5 gap-y-1.5 lg:order-1 lg:col-span-3 lg:flex-col">
            <li className="mono-label w-full text-slate">Covers</li>
            {hero.chips.map((c) => (
              <li key={c} className="text-[15px] leading-snug text-ink">
                {c}
              </li>
            ))}
          </motion.ul>

          <div className="order-1 lg:order-2 lg:col-span-7 lg:col-start-5">
            <motion.p {...enter(0.35)} className="font-display text-[clamp(1.25rem,2vw,1.9rem)] leading-[1.3] font-medium tracking-[-0.02em] text-ink">
              {hero.sub}
            </motion.p>
            <motion.div {...enter(0.5)} className="mt-[clamp(1.5rem,4svh,2.25rem)] flex flex-wrap items-center gap-3">
              <Button variant="primary" icon={<ArrowUpRight size={18} />} onClick={() => open(service.title)}>
                {hero.primary}
              </Button>
              <Button variant="outline" href="#process" icon={<ArrowDown size={16} />}>
                See the process
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
