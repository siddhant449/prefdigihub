"use client";

import type { ServicePageProps } from "../pages/types";
import { WordRise } from "./kit";
import { Columns, Glow } from "@/components/ui/atmosphere";

/**
 * Social measures (Basement services recipe): no label, a display heading
 * across the full width, then a two-column grid of big prose, one sentence
 * per measure: a muted name, then the sentence in heavy display type. Words
 * rise out of their masks as each block enters.
 */
export function SocialFocus({ page }: ServicePageProps) {
  const f = page.focus;
  if (!f) return null;
  return (
    <section aria-label={f.label} className="relative overflow-clip bg-surface py-[clamp(4rem,11svh,7rem)] text-ink">
      <Columns count={6} />
      <Glow tone="teal" className="-top-[16vw] -right-[18vw] size-[50vw]" />
      <div className="relative container-x">
        <WordRise
          as="h2"
          lines={f.lines}
          stagger={0.05}
          duration={0.8}
          ease={[0.16, 1, 0.3, 1]}
          className="font-display text-[clamp(2.75rem,min(7.4vw,13svh),8.5rem)] leading-[0.92] font-medium tracking-[-0.05em]"
        />
        {f.body && <p className="mt-6 max-w-[34rem] text-[17px] leading-relaxed text-slate">{f.body}</p>}

        <div className="mt-[clamp(3rem,9svh,5.5rem)] grid gap-x-[clamp(2rem,6vw,6rem)] gap-y-[clamp(2.5rem,7svh,4.5rem)] md:grid-cols-2">
          {f.items.map((it) => (
            <article key={it.title} className="flex flex-col gap-2">
              <h3 className="font-display text-[clamp(1.15rem,1.6vw,1.5rem)] font-semibold tracking-[-0.03em] text-ink/55">{it.title}</h3>
              <WordRise
                lines={[it.text]}
                stagger={0.015}
                duration={0.8}
                ease={[0.16, 1, 0.3, 1]}
                className="font-display text-[clamp(1.6rem,2.6vw,2.6rem)] leading-[1.02] font-semibold tracking-[-0.04em]"
              />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
