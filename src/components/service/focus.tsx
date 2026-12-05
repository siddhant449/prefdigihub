"use client";

import type { ServicePage } from "@/lib/service-pages";
import { ChapterHead } from "@/components/ui/chapter-head";
import { Heading, Rise, pad2 } from "./parts";

/**
 * 05 Focus. "measures": what we report on, as a 2x2 of big words split by
 * hairlines. "industries": who it's for, as a flowing set of large names.
 */
export function ServiceFocus({ page }: { page: ServicePage }) {
  const f = page.focus;
  if (!f) return null;
  return (
    <section className="relative bg-surface py-[clamp(4rem,12svh,8rem)] text-ink">
      <div className="container-x">
        <ChapterHead index="05" label={f.label} note={f.kind === "measures" ? "What we report" : "Who it's for"} />
        <div className="mt-[clamp(2rem,6svh,4rem)] grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Heading lines={f.lines} className="text-[clamp(2rem,min(3.4vw,6.5svh),3.75rem)]" />
            {f.body && (
              <Rise delay={0.15}>
                <p className="mt-5 max-w-[26rem] text-[17px] leading-relaxed text-slate">{f.body}</p>
              </Rise>
            )}
          </div>

          {f.kind === "measures" ? (
            <ul className="grid border-line sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
              {f.items.map((it, i) => (
                <li
                  key={it.title}
                  className="border-t border-line py-7 sm:px-7 sm:even:border-l sm:[&:nth-child(-n+2)]:border-t-0 sm:[&:nth-child(-n+2)]:pt-0 max-sm:first:border-t-0 max-sm:first:pt-0"
                >
                  <Rise delay={0.08 * i}>
                    <span className="mono-label text-brand">{pad2(i + 1)}</span>
                    <h3 className="mt-2 font-display text-[clamp(2.25rem,4vw,3.75rem)] leading-none font-medium tracking-[-0.045em]">
                      {it.title}
                    </h3>
                    <p className="mt-4 max-w-[22rem] text-[15px] leading-relaxed text-slate">{it.text}</p>
                  </Rise>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="flex flex-wrap content-start gap-x-3 gap-y-3 lg:col-span-7 lg:col-start-6">
              {f.items.map((it, i) => (
                <li key={it.title}>
                  <Rise delay={0.04 * i} className="rounded-full border border-line px-5 py-3">
                    <span className="font-display text-[clamp(1.15rem,1.6vw,1.45rem)] font-medium tracking-[-0.02em]">{it.title}</span>
                    {it.text && <span className="ml-2 text-[14px] text-slate">{it.text}</span>}
                  </Rise>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
