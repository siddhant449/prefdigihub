"use client";

import { motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { useRef, useState } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { ChapterHead } from "@/components/ui/chapter-head";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Heading, Rise, pad2 } from "./parts";

/**
 * 04 Process: the steps sit on one line that draws as you scroll through the
 * section; each step's node fills when the line reaches it. Horizontal on
 * desktop, a vertical rail on phones.
 */
const cols: Record<number, string> = { 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5", 6: "lg:grid-cols-6" };

export function ServiceProcess({ page }: { page: ServicePage }) {
  const { process: p } = page;
  const n = p.steps.length;
  const track = useRef<HTMLDivElement>(null);
  const reduce = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({ target: track, offset: ["start 85%", "end 55%"] });
  const line = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  const [reached, setReached] = useState(reduce ? n : 0);

  useMotionValueEvent(line, "change", (v) => {
    if (reduce) return;
    setReached(Math.min(n, Math.floor(v * (n - 1) + 1.0001)));
  });

  return (
    <section id="process" className="relative scroll-mt-24 bg-mist py-[clamp(4rem,12svh,8rem)] text-ink">
      <div className="container-x">
        <ChapterHead index="04" label={p.label} note={`${n} steps`} />
        <div className="mt-[clamp(2rem,6svh,4rem)] grid gap-6 lg:grid-cols-12 lg:items-end">
          <Heading lines={p.lines} className="lg:col-span-8" />
          <Rise delay={0.2} className="lg:col-span-4 lg:justify-self-end">
            <p className="max-w-[24rem] text-[17px] leading-relaxed text-slate">{p.body}</p>
          </Rise>
        </div>

        <div ref={track} className="relative mt-[clamp(3rem,9svh,5.5rem)]">
          {/* rails: base hairline + drawn brand line */}
          <span aria-hidden className="absolute top-[11px] right-0 left-0 hidden h-px bg-line lg:block" />
          <motion.span
            aria-hidden
            style={{ scaleX: reduce ? 1 : line }}
            className="absolute top-[11px] right-0 left-0 hidden h-px origin-left bg-brand lg:block"
          />
          <span aria-hidden className="absolute top-0 bottom-0 left-[11px] w-px bg-line lg:hidden" />
          <motion.span
            aria-hidden
            style={{ scaleY: reduce ? 1 : line }}
            className="absolute top-0 bottom-0 left-[11px] w-px origin-top bg-brand lg:hidden"
          />

          <ol className={cn("relative grid gap-10 lg:gap-8", cols[n] ?? "lg:grid-cols-5")}>
            {p.steps.map((s, i) => {
              const done = i < reached;
              return (
                <li key={s.title} className="relative pl-10 lg:pt-12 lg:pl-0">
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-0 left-0 grid size-[23px] place-items-center rounded-full border bg-mist transition-colors duration-500",
                      done ? "border-brand" : "border-line",
                    )}
                  >
                    <span className={cn("size-[9px] rounded-full transition-[transform,background-color] duration-500", done ? "scale-100 bg-brand" : "scale-50 bg-line")} />
                  </span>
                  <span className={cn("mono-label transition-colors duration-500", done ? "text-brand" : "text-slate")}>Step {pad2(i + 1)}</span>
                  <h3 className="mt-2 font-display text-[clamp(1.4rem,2vw,1.85rem)] leading-[1.1] font-medium tracking-[-0.03em]">{s.title}</h3>
                  <p className="mt-2.5 max-w-[24rem] text-[15px] leading-relaxed text-slate">{s.text}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
