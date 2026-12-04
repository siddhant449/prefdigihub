"use client";

import { about } from "@/lib/about";
import { Counter } from "@/components/ui/counter";
import { SectionHead } from "@/components/ui/section-head";
import { DrawLine, Rise } from "@/components/service/parts";

/** 02 By the numbers: three giant counted figures, one per row, each meaning set right. */
export function AboutStats() {
  return (
    <section aria-label="By the numbers" className="relative bg-mist pb-[clamp(4rem,12svh,8rem)] text-ink">
      <div className="container-x">
        <SectionHead index="02" label="By the numbers" note="Published results" />
        {/* giant number rows (Instrument): figure left, meaning right, a hairline drawing under each */}
        <dl className="mt-[clamp(1rem,3svh,2rem)]">
          {about.stats.map((s, i) => (
            <Rise key={s.label} delay={0.08 * i} className="relative grid items-end gap-x-10 gap-y-3 py-[clamp(1.25rem,3.5svh,2.25rem)] md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
              <dt className="order-2 md:text-right">
                <span className="block font-display text-[clamp(1.25rem,1.7vw,1.6rem)] font-medium tracking-[-0.02em]">{s.label}</span>
                <span className="mono-label mt-1.5 block text-slate">{s.note}</span>
              </dt>
              <dd className="order-1 font-display text-[clamp(5rem,13vw,11.5rem)] leading-[0.85] font-medium tracking-[-0.06em] tabular-nums">
                <Counter value={s.value} suffix={s.suffix} duration={2.4} />
              </dd>
              <DrawLine className="absolute right-0 bottom-0 left-0" delay={0.1 + 0.1 * i} />
            </Rise>
          ))}
        </dl>
      </div>
    </section>
  );
}
