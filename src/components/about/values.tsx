"use client";

import { about } from "@/lib/about";
import { SectionHead } from "@/components/ui/section-head";
import { Heading, Rise, pad2 } from "@/components/service/parts";

/**
 * 04 Values: five words set very large, each with its one-line meaning.
 * Hovering (or focusing) a value swaps its word into the serif italic, a
 * quiet typographic gesture instead of boxes or icons.
 */
export function AboutValues() {
  return (
    <section className="relative bg-mist py-[clamp(4rem,12svh,8rem)] text-ink">
      <div className="container-x">
        <SectionHead index="04" label="Our values" note="How we behave" />
        <Heading lines={["What we hold", "*ourselves* to"]} className="mt-[clamp(2rem,6svh,4rem)]" />
        <ul className="mt-[clamp(2.5rem,7svh,4.5rem)] border-b border-line">
          {about.values.map((v, i) => (
            <li key={v.title} className="border-t border-line">
              <Rise
                delay={0.05 * i}
                className="group grid items-baseline gap-x-8 gap-y-2 py-[clamp(1rem,2.6svh,1.6rem)] md:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,22rem)]"
              >
                <span className="mono-label text-slate">{pad2(i + 1)}</span>
                <span className="relative block font-display text-[clamp(2.75rem,7.5vw,8rem)] leading-[0.95] font-medium tracking-[-0.055em]">
                  {/* sans by default; the serif italic takes over on hover/focus */}
                  <span className="block transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:-translate-y-2 group-hover:opacity-0 group-focus-visible:-translate-y-2 group-focus-visible:opacity-0">
                    {v.title}
                  </span>
                  <span
                    aria-hidden
                    className="em-serif absolute inset-0 block translate-y-2 text-brand opacity-0 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
                  >
                    {v.title}
                  </span>
                </span>
                <p className="text-[16px] leading-relaxed text-slate md:pb-2">{v.text}</p>
              </Rise>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
