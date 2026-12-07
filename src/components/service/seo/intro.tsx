"use client";

import type { ServicePageProps } from "../pages/types";
import { Heading, Rise, pad2 } from "../parts";
import { Glow } from "@/components/ui/atmosphere";

/**
 * 01 SEO intro, after Exo Ape's studio statement: the heading is held on the
 * left while the body and its points scroll on the right. The points read as
 * two-tone sentences, not columns. No link onward: the offerings follow
 * straight after.
 */
export function SeoIntro({ page }: ServicePageProps) {
  const { intro } = page;
  return (
    <section className="relative overflow-clip bg-surface py-[clamp(4rem,12svh,7.5rem)] text-ink">
      <Glow tone="ice" className="-top-[16vw] -left-[20vw] size-[54vw]" />
      <Glow tone="brand" className="-right-[20vw] -bottom-[24vw] size-[44vw]" drift={50} />
      <div className="relative container-x grid gap-x-8 gap-y-10 lg:grid-cols-12">
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <Rise>
            <p className="mono-label text-slate">
              <span className="text-brand">01</span>&nbsp;&nbsp;{intro.label}
            </p>
          </Rise>
          <Heading lines={intro.lines} className="mt-6 text-[clamp(2.25rem,4.2vw,4.5rem)] leading-[1.02] tracking-[-0.04em]" />
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:pt-10">
          <Rise delay={0.15}>
            <p className="text-[clamp(1.1rem,1.35vw,1.3rem)] leading-[1.55] text-slate">{intro.body}</p>
          </Rise>

          <ol className="mt-[clamp(2rem,6svh,3.5rem)] flex flex-col gap-5">
            {intro.points.map((p, i) => (
              <li key={p.title}>
                <Rise delay={0.2 + i * 0.07} className="grid grid-cols-[2.5rem_1fr] gap-3 text-[17px] leading-[1.55]">
                  <span className="mono-label pt-[0.2em] text-brand">{pad2(i + 1)}</span>
                  <p>
                    <span className="font-medium text-ink">{p.title}.</span> <span className="text-slate">{p.text}</span>
                  </p>
                </Rise>
              </li>
            ))}
          </ol>

        </div>
      </div>
    </section>
  );
}
