"use client";

import { motion, useInView, useScroll, useTransform } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import type { ServicePageProps } from "../pages/types";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { cn } from "@/lib/utils";
import { pad2 } from "../parts";
import { WordRise } from "./kit";
import { Glow } from "@/components/ui/atmosphere";

const tones = [
  "bg-ink text-on-ink",
  "bg-surface text-ink border border-line",
  "bg-brand text-white",
  "bg-surface text-ink border border-line",
  "bg-navy text-white",
  "bg-ice text-[#0b1220]",
];

/**
 * Social process (Rejouice "at a glance" recipe): a header row (label and
 * heading left, the promise right), then a row of wide cards. As the row comes
 * into view each card tips up from 45 degrees back and 200px below (0.7s,
 * cubic-bezier(.52,0,0,1), 0.1s apart); afterwards the whole row drifts left
 * with the scroll so the last steps slide into view. Calm: a swipe row.
 */
export function SocialProcess({ page }: ServicePageProps) {
  const p = page.process;
  const calm = useCalmMotion();
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const inView = useInView(track, { once: true, margin: "0px 0px -15% 0px" });
  const [dist, setDist] = useState(0);

  useLayoutEffect(() => {
    const el = track.current;
    if (!el || calm) return;
    const measure = () => setDist(Math.max(0, el.scrollWidth - el.clientWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [calm]);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0.25, 0.85], [0, -dist]);

  return (
    <section ref={section} id="process" className="relative scroll-mt-24 overflow-hidden bg-mist py-[clamp(4.5rem,13svh,8.5rem)] text-ink">
      <Glow tone="brand" className="top-[20%] -left-[22vw] size-[52vw]" />
      <Glow tone="ice" className="-right-[18vw] -bottom-[16vw] size-[46vw]" drift={60} />
      <div className="relative container-x flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <p className="mono-label text-slate">({p.label})</p>
          <WordRise
            as="h2"
            lines={p.lines}
            stagger={0.04}
            className="mt-4 font-display text-[clamp(2.1rem,min(4.3vw,7.5svh),4.5rem)] leading-[1.05] font-medium tracking-[-0.03em]"
          />
        </div>
        <p className="max-w-[24rem] text-[17px] leading-relaxed text-slate">{p.body}</p>
      </div>

      <div className="relative mt-[clamp(2.5rem,7svh,4.5rem)]">
        <motion.ol
          ref={track}
          style={calm ? undefined : { x }}
          className={cn(
            "flex gap-[clamp(1rem,2vw,1.875rem)] px-[var(--container-pad)] [perspective:1400px]",
            calm && "snap-x snap-mandatory overflow-x-auto pb-4 [scrollbar-width:none]",
          )}
        >
          {p.steps.map((s, i) => (
            <motion.li
              key={s.title}
              initial={calm ? false : { rotateX: 45, y: 200, opacity: 0 }}
              animate={calm || inView ? { rotateX: 0, y: 0, opacity: 1 } : undefined}
              transition={{ duration: 0.7, ease: [0.52, 0, 0, 1], delay: 0.1 * i }}
              style={{ transformOrigin: "50% 100%" }}
              className={cn(
                "flex h-[clamp(19rem,50svh,26rem)] w-[min(82vw,clamp(17rem,31vw,28rem))] shrink-0 snap-start flex-col justify-between rounded-[22px] p-[clamp(1.25rem,2vw,2rem)]",
                tones[i % tones.length],
              )}
            >
              <span className="em-serif block text-[clamp(4rem,6.2vw,6.5rem)] leading-[0.85]">{pad2(i + 1)}</span>
              <div>
                <h3 className="font-display text-[clamp(1.5rem,2.1vw,2rem)] leading-[1.05] font-medium tracking-[-0.03em]">{s.title}</h3>
                <p className="mt-3 max-w-[22rem] text-[16px] leading-relaxed opacity-85">{s.text}</p>
              </div>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}
