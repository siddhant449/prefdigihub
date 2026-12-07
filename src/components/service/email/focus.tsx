"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { accent } from "@/components/ui/text/accent";
import { cn } from "@/lib/utils";
import { Rise, pad2 } from "../parts";
import { rejouice } from "./kit";
import { Glow } from "@/components/ui/atmosphere";

/**
 * Email measures, after Rejouice's "at a glance" row: one header line, then
 * wide word cards that tip up out of the page (rotateX 45deg, y 200px, 0.7s,
 * cubic-bezier(.52,0,0,1), 0.1s apart) on a track that drifts left as you
 * scroll. Phones and reduced motion: a plain swipe row, no tilt, no drift.
 */
export function EmailFocus({ page }: { page: ServicePage }) {
  const f = page.focus;
  const ref = useRef<HTMLElement>(null);
  const calm = useCalmMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["10vw", "-40vw"]);
  if (!f) return null;

  return (
    <section ref={ref} className="relative overflow-hidden bg-surface py-[clamp(4.5rem,13svh,8.5rem)] text-ink">
      <Glow tone="ice" className="top-[35%] -right-[18vw] size-[52vw]" />
      <div className="relative container-x">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <Rise>
              <p className="mono-label text-slate">{f.label}</p>
            </Rise>
            <Rise delay={0.08}>
              <h2 className="mt-3 font-display text-[clamp(1.9rem,3.2vw,3.25rem)] leading-[1.05] font-medium tracking-[-0.04em]">
                {accent(f.lines.join(" "), "em-serif text-brand")}
              </h2>
            </Rise>
          </div>
          {f.body && (
            <Rise delay={0.15}>
              <p className="max-w-[24rem] text-[16px] leading-relaxed text-slate">{f.body}</p>
            </Rise>
          )}
        </div>
      </div>

      <div className={cn("mt-[clamp(2.5rem,7svh,4.5rem)]", calm ? "no-scrollbar overflow-x-auto" : "container-x")} style={calm ? undefined : { perspective: 1400 }}>
        <motion.ul
          style={calm ? undefined : { x }}
          className={cn("flex gap-[clamp(1rem,2.1vw,1.9rem)]", calm && "snap-x snap-mandatory px-[var(--container-pad)] pb-2")}
        >
          {f.items.map((it, i) => (
            <motion.li
              key={it.title}
              initial={calm ? { opacity: 0 } : { opacity: 0, rotateX: 45, y: 200 }}
              whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -5% 0px" }}
              transition={{ duration: calm ? 0.5 : 0.7, ease: rejouice, delay: 0.1 * i }}
              style={{ transformOrigin: "50% 100%" }}
              className="flex aspect-[4/3.6] w-[78vw] lg:aspect-[4/3] shrink-0 snap-start flex-col justify-between rounded-[24px] border border-line bg-mist p-[clamp(1.25rem,2.2vw,2.25rem)] sm:w-[52vw] lg:w-[31vw]"
            >
              <span className="em-serif text-[clamp(2.75rem,3.5vw,3.5rem)] leading-none tracking-[-0.055em] text-brand">{pad2(i + 1)}</span>
              <span>
                <h3 className="font-display text-[clamp(2rem,3.4vw,3.6rem)] leading-[0.95] font-medium tracking-[-0.045em]">{it.title}</h3>
                <p className="mt-4 max-w-[22rem] text-[15px] leading-relaxed text-slate">{it.text}</p>
              </span>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
