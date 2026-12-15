"use client";

import { ArrowUpRight } from "lucide-react";
import type { ServicePage } from "@/lib/service-pages";
import { ChapterHead } from "@/components/ui/chapter-head";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DrawLine, Heading, Rise } from "../parts";

/**
 * AI Search signature: a light spec ledger written as a sum.
 *   SEO  + AEO  + GEO  + AI SEO  = AI Search Visibility
 * Each approach is a hairline row (acronym, what it stands for, what it
 * covers); the result row closes under a double rule in the serif accent.
 * Then the answer surfaces it shows up on, as one quiet line of type.
 * Item titles are "ACRONYM: expansion".
 */
export function AiSurfacesSignature({ page }: { page: ServicePage }) {
  const sig = page.signature;
  const last = sig.items.length - 1;

  return (
    <section className="relative bg-mist py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-ink">
      <div className="container-x">
        <ChapterHead index="03" label={sig.label} note="SEO + AEO + GEO" />

        <div className="mt-[clamp(2rem,6svh,4rem)] max-md:mt-7 grid gap-8 max-md:gap-6 lg:grid-cols-12 lg:items-end">
          <Heading lines={sig.lines} className="lg:col-span-7" />
          <div className="lg:col-span-5 lg:justify-self-end">
            <Rise delay={0.15}>
              <p className="max-w-[28rem] text-[17px] leading-relaxed max-md:text-[16px] text-slate">{sig.body}</p>
            </Rise>
          </div>
        </div>

        <ol className="mt-[clamp(3rem,9svh,5.5rem)] max-md:mt-8" aria-label="How the approaches add up">
          {sig.items.map((it, i) => {
            const [abbr, ...rest] = it.title.split(": ");
            const expansion = rest.join(": ");
            const result = i === last;
            const op = i === 0 ? "" : result ? "=" : "+";
            return (
              <li key={it.title} className="group relative">
                {result ? (
                  <span className="block space-y-[3px] pt-[3px]">
                    <DrawLine className="bg-ink" delay={0.05 * i} />
                    <DrawLine className="bg-ink" delay={0.05 * i + 0.08} />
                  </span>
                ) : (
                  <DrawLine delay={0.05 * i} />
                )}
                <Rise
                  delay={0.07 * i}
                  className={cn(
                    "grid grid-cols-[2rem_1fr] items-baseline gap-x-4 gap-y-2 max-md:gap-x-2 max-md:gap-y-1 max-md:py-3.5 py-[clamp(1.25rem,3.2svh,2rem)] sm:grid-cols-[3rem_1fr]",
                    "lg:grid-cols-[3.5rem_minmax(0,4.2fr)_minmax(0,3fr)_minmax(0,4.8fr)] lg:gap-x-8",
                  )}
                >
                  <span aria-hidden className="row-span-3 font-display text-[clamp(1.5rem,2.4vw,2.25rem)] leading-none text-brand lg:row-span-1">
                    {op}
                  </span>
                  <span
                    className={cn(
                      "col-start-2 font-display leading-[0.95] font-medium tracking-[-0.045em] transition-colors duration-300 lg:col-start-auto",
                      result
                        ? "text-[clamp(2rem,3.8vw,3.75rem)] max-md:text-[1.75rem]"
                        : "text-[clamp(2.5rem,5vw,4.75rem)] max-md:text-[1.75rem] text-ink group-hover:text-brand",
                    )}
                  >
                    {result ? <span className="em-serif text-brand">{abbr}</span> : abbr}
                  </span>
                  <span className="mono-label col-start-2 text-slate lg:col-start-auto">{expansion}</span>
                  <p className="col-start-2 max-w-[30rem] text-[15px] leading-relaxed text-slate transition-colors duration-300 group-hover:text-ink lg:col-start-auto lg:text-[16px]">
                    {it.text}
                  </p>
                </Rise>
              </li>
            );
          })}
        </ol>

        {(sig.tokens?.length || sig.link) && (
          <div className="mt-[clamp(2.5rem,7svh,4.5rem)] max-md:mt-7 grid gap-8 max-md:gap-6 border-t border-line pt-8 lg:grid-cols-12 lg:items-center">
            {sig.tokens && (
              <Rise className="lg:col-span-9">
                <p className="mono-label text-slate">Where it shows up</p>
                <ul className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-2 font-display text-[clamp(1.25rem,2vw,1.75rem)] leading-tight font-medium tracking-[-0.03em]">
                  {sig.tokens.map((t, i) => (
                    <li key={t} className="flex items-baseline gap-3">
                      <span>{t}</span>
                      {i < sig.tokens!.length - 1 && (
                        <span aria-hidden className="text-slate/40">
                          /
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </Rise>
            )}
            {sig.link && (
              <Rise delay={0.1} className="lg:col-span-3 lg:justify-self-end">
                <Button variant="outline" href={sig.link.href} icon={<ArrowUpRight size={18} />}>
                  {sig.link.label}
                </Button>
              </Rise>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
