"use client";

import { useState } from "react";
import { processSteps } from "@/lib/content";
import { SectionHead } from "@/components/ui/section-head";
import { processGlyphs } from "@/components/visuals/process-glyphs";
import { cn } from "@/lib/utils";
import { Heading, Rise, pad2 } from "@/components/service/parts";

/**
 * 05 How we work: the five steps side by side between vertical hairlines.
 * The step under the pointer (or focus) runs its small glyph; the rest rest.
 */
export function AboutHow() {
  const [active, setActive] = useState(-1);
  return (
    <section className="relative bg-surface py-[clamp(4rem,12svh,8rem)] text-ink">
      <div className="container-x">
        <SectionHead index="05" label="How we work" note="Five steps, every engagement" />
        <div className="mt-[clamp(2rem,6svh,4rem)] grid gap-6 lg:grid-cols-12 lg:items-end">
          <Heading lines={["From digital challenges", "to *measurable* growth"]} className="lg:col-span-8" />
          <Rise delay={0.2} className="lg:col-span-4 lg:justify-self-end">
            <p className="max-w-[24rem] text-[17px] leading-relaxed text-slate">
              The same method behind every channel we run, so nothing is guesswork and every step has a reason.
            </p>
          </Rise>
        </div>

        <ol className="mt-[clamp(2.5rem,8svh,5rem)] grid border-line sm:grid-cols-2 lg:grid-cols-5 lg:border-l">
          {processSteps.map((s, i) => {
            const Glyph = processGlyphs[i];
            return (
              <li
                key={s.title}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(-1)}
                className="border-t border-line lg:border-t-0 lg:border-r"
              >
                <Rise delay={0.07 * i} className="flex h-full flex-col gap-4 py-7 sm:px-6 lg:py-2">
                  <span className="mono-label text-slate">Step {pad2(i + 1)}</span>
                  <span
                    className={cn(
                      "grid size-16 place-items-center rounded-2xl border transition-colors duration-500",
                      active === i ? "border-brand bg-brand/5 text-brand" : "border-line text-ink",
                    )}
                  >
                    <Glyph active={active === i} className="size-10" />
                  </span>
                  <h3 className="mt-2 font-display text-[clamp(1.5rem,2vw,1.9rem)] leading-none font-medium tracking-[-0.03em]">{s.title}</h3>
                  <p className="text-[15px] leading-relaxed text-slate">{s.text}</p>
                </Rise>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
