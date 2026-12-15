"use client";

import { about } from "@/lib/about";
import { RollNumber } from "@/components/ui/roll-number";
import { ChapterHead } from "@/components/ui/chapter-head";
import { DrawLine, Rise } from "@/components/service/parts";
import { Glow } from "@/components/ui/atmosphere";

/**
 * 02 By the numbers: three rolled figures side by side on a white band, each
 * with its meaning directly beneath, separated by hairline columns, a soft
 * teal field drifting behind.
 */
export function AboutStats() {
  return (
    <section aria-label="By the numbers" className="relative overflow-clip bg-surface py-[clamp(3.5rem,10svh,6.5rem)] max-md:py-12 text-ink">
      <Glow tone="ice" className="-right-[14vw] -bottom-[24vw] size-[52vw]" />
      <Glow tone="brand" className="-top-[18vw] -left-[16vw] size-[40vw]" drift={50} />
      <div className="relative container-x">
        <ChapterHead index="02" label="By the numbers" note="Published results" />
        <dl className="mt-[clamp(2rem,6svh,3.5rem)] max-md:mt-7 grid gap-y-10 max-md:gap-y-6 md:grid-cols-3">
          {about.stats.map((s, i) => (
            <Rise
              key={s.label}
              delay={0.08 * i}
              className="relative flex flex-col-reverse justify-end gap-6 md:border-l md:border-line md:px-[clamp(1.25rem,2.5vw,2.5rem)] md:first:border-l-0 md:first:pl-0"
            >
              <dt className="relative pt-4">
                <DrawLine className="absolute top-0 right-0 left-0" delay={0.1 + 0.1 * i} />
                <span className="block font-display text-[clamp(1.2rem,1.6vw,1.5rem)] font-medium tracking-[-0.02em]">{s.label}</span>
                <span className="mono-label mt-1.5 block text-slate">{s.note}</span>
              </dt>
              <dd className="font-display text-[clamp(4.5rem,9.5vw,9.5rem)] leading-[0.85] font-medium tracking-[-0.06em]">
                <RollNumber value={s.value} suffix={s.suffix} />
              </dd>
            </Rise>
          ))}
        </dl>
      </div>
    </section>
  );
}
