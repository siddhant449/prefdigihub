"use client";

import { motion, useInView } from "motion/react";
import { useRef, useState } from "react";
import type { ServicePageProps } from "../pages/types";
import { plain } from "@/components/ui/text/accent";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { tokens } from "./words";
import { Glow } from "@/components/ui/atmosphere";

const SUP = ["¹", "²", "³", "⁴", "⁵", "⁶"];

/**
 * 01 The foundation, as one large paragraph with footnotes (Rejouice
 * statement + editorial notes). The chapter mark sits in the left margin. The
 * paragraph ends with the four stages, each carrying a superscript marker;
 * the four notes sit small in a 2x2 grid at the bottom right and fade in after
 * the paragraph. Pointing at (or focusing) a marker brings its note forward.
 * Words arrive as a soft opacity wave, not the hero's masked rise.
 */
export function LeadsIntro({ page }: ServicePageProps) {
  const { intro } = page;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useSafeReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  const shown = inView || reduce;

  const lead = intro.lines.join(" ");
  const body = intro.body.replace(/\.$/, ":");
  const words = [...tokens(lead), ...tokens(body)];
  const n = words.length;

  return (
    <section aria-labelledby="leads-intro-label" className="relative overflow-clip bg-mist py-[clamp(4rem,12svh,8rem)] text-ink">
      <Glow tone="teal" className="top-[20%] -right-[22vw] size-[52vw]" />
      <div className="relative container-x grid gap-y-8 lg:grid-cols-12 lg:gap-x-12">
        <p id="leads-intro-label" className="flex items-baseline gap-3 lg:col-span-2">
          <span className="em-serif text-[clamp(2.25rem,3vw,3rem)] leading-none text-brand">01</span>
          <span className="mono-label text-ink">{intro.label}</span>
        </p>

        <div ref={ref} className="lg:col-span-10">
          <p className="max-w-[64rem] font-display text-[clamp(1.75rem,3.1vw,3rem)] leading-[1.14] font-medium tracking-[-0.03em]">
            {words.map((t, i) => (
              <motion.span
                key={i}
                className={cn("inline", t.accent && "em-serif text-brand")}
                initial={reduce ? false : { opacity: 0.12 }}
                animate={shown ? { opacity: 1 } : undefined}
                transition={{ duration: 0.6, ease: "easeOut", delay: reduce ? 0 : i * 0.018 }}
              >
                {t.w}
                {words[i + 1]?.glue ? null : " "}
              </motion.span>
            ))}
            {intro.points.map((p, i) => (
              <motion.span
                key={p.title}
                className="inline"
                initial={reduce ? false : { opacity: 0.12 }}
                animate={shown ? { opacity: 1 } : undefined}
                transition={{ duration: 0.6, ease: "easeOut", delay: reduce ? 0 : (n + i) * 0.018 }}
              >
                <span className={cn("transition-colors duration-[250ms]", active === i && "text-brand")}>
                  {p.title.toLowerCase()}
                </span>
                <a
                  href={`#leads-note-${i}`}
                  aria-describedby={`leads-note-${i}`}
                  onMouseEnter={() => setActive(i)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className={cn(
                    "relative ml-0.5 inline-grid size-[max(1.45rem,1.05em)] -translate-y-[0.5em] place-items-center after:absolute after:-inset-1.5 after:rounded-full rounded-full align-baseline font-mono text-[max(13px,0.42em)] leading-none transition-colors duration-[250ms]",
                    active === i ? "bg-brand text-white" : "bg-transparent text-brand ring-1 ring-brand/40",
                  )}
                >
                  <span className="sr-only">Note </span>
                  {i + 1}
                </a>
                {i < intro.points.length - 2 ? ", " : i === intro.points.length - 2 ? " and " : "."}
              </motion.span>
            ))}
          </p>

          <ol
            aria-label="Notes"
            className="mt-[clamp(2.5rem,8svh,5rem)] grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:ml-auto lg:w-[min(100%,44rem)]"
          >
            {intro.points.map((p, i) => (
              <motion.li
                key={p.title}
                id={`leads-note-${i}`}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={shown ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: reduce ? 0 : n * 0.018 + 0.3 + i * 0.08 }}
                className="grid grid-cols-[1.75rem_1fr] gap-x-2"
              >
                <span
                  aria-hidden
                  className={cn("font-mono text-[14px] leading-[1.6] transition-colors duration-[250ms]", active === i ? "text-brand" : "text-slate")}
                >
                  {SUP[i]}
                </span>
                <span>
                  <span className={cn("block text-[16px] font-semibold transition-colors duration-[250ms]", active === i ? "text-brand" : "text-ink")}>
                    {plain(p.title)}
                  </span>
                  <span className="mt-1 block text-[15px] leading-relaxed text-slate">{p.text}</span>
                </span>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
