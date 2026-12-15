"use client";

import type { ServicePage } from "@/lib/service-pages";
import { accent } from "@/components/ui/text/accent";
import { Rise, pad2 } from "../parts";
import { Mask } from "../email/kit";
import { Glow } from "@/components/ui/atmosphere";

/**
 * Web "why us": the six reasons led by large serif numerals in three columns.
 * Each numeral rises out of its own mask; pointing at a reason slides its
 * numeral and turns the title brand blue. The heading sits left with the
 * paragraph right (one of the page's two classic openings).
 */
export function WebWhy({ page }: { page: ServicePage }) {
  const { why } = page;
  return (
    <section className="relative overflow-clip bg-mist py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-ink">
      <Glow tone="ice" className="-bottom-[18vw] -left-[14vw] size-[52vw]" />
      <Glow tone="teal" className="-top-[10vw] right-[10vw] size-[36vw]" drift={50} />
      <div className="relative container-x">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-8">
          <div className="lg:col-span-7">
            <p className="mono-label text-slate">{why.label}</p>
            <h2 className="mt-5 font-display text-[clamp(2.25rem,min(4.4vw,8svh),4.6rem)] leading-[1.02] font-medium tracking-[-0.045em]">
              {why.lines.map((l, i) => (
                <Mask key={l} delay={0.08 * i} duration={1}>
                  {accent(l, "em-serif text-brand")}
                </Mask>
              ))}
            </h2>
          </div>
          <Rise delay={0.15} className="lg:col-span-4 lg:col-start-9">
            <p className="max-w-[26rem] text-[16px] leading-relaxed text-slate">{why.body}</p>
          </Rise>
        </div>

        <ol className="mt-[clamp(3rem,9svh,5.5rem)] max-md:mt-8 grid gap-x-12 gap-y-12 max-md:gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {why.items.map((it, i) => (
            <li key={it.title} className="group grid grid-cols-[clamp(3.5rem,5vw,4.75rem)_1fr] gap-x-4 max-md:grid-cols-[2.75rem_1fr] max-md:gap-x-3">
              <Mask delay={0.06 * (i % 3)} duration={1} innerClassName="transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:translate-x-1.5">
                <span aria-hidden className="em-serif block text-[clamp(3rem,4.4vw,4.25rem)] max-md:text-[2.25rem] leading-[0.85] text-brand">
                  {pad2(i + 1)}
                </span>
              </Mask>
              <Rise delay={0.1 + 0.06 * (i % 3)}>
                <h3 className="font-display text-[clamp(1.2rem,1.5vw,1.4rem)] leading-[1.2] font-medium tracking-[-0.02em] transition-colors duration-300 group-hover:text-brand">
                  {it.title}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate max-md:mt-1 max-md:leading-normal">{it.text}</p>
              </Rise>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
