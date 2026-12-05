"use client";

import type { ServicePage } from "@/lib/service-pages";
import { ChapterHead } from "@/components/ui/chapter-head";
import { Heading, Rise, pad2 } from "./parts";

/** 06 Why Pref Digi Hub: centered statement, then six points led by large serif numerals (no boxes). */
export function ServiceWhy({ page }: { page: ServicePage }) {
  const { why } = page;
  return (
    <section className="relative bg-mist py-[clamp(4rem,12svh,8rem)] text-ink">
      <div className="container-x">
        <ChapterHead index="06" label={why.label} note="How we work with you" />
        <div className="mx-auto mt-[clamp(2.5rem,7svh,4.5rem)] max-w-[60rem] text-center">
          <Heading lines={why.lines} className="text-[clamp(2.1rem,min(4.2vw,7.5svh),4.6rem)]" />
          <Rise delay={0.15}>
            <p className="mx-auto mt-5 max-w-[34rem] text-[17px] leading-relaxed text-slate">{why.body}</p>
          </Rise>
        </div>

        <ol className="mt-[clamp(3rem,9svh,5.5rem)] grid gap-x-12 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {why.items.map((it, i) => (
            <li key={it.title}>
              <Rise delay={0.06 * (i % 3)} className="grid grid-cols-[clamp(3.25rem,4.6vw,4.5rem)_1fr] gap-x-4">
                <span aria-hidden className="em-serif text-[clamp(2.75rem,4vw,3.75rem)] leading-[0.85] text-brand">
                  {pad2(i + 1)}
                </span>
                <span>
                  <h3 className="font-display text-[clamp(1.2rem,1.5vw,1.4rem)] leading-[1.2] font-medium tracking-[-0.02em]">{it.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-slate">{it.text}</p>
                </span>
              </Rise>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
