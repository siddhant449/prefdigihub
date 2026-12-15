"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import type { ServicePageProps } from "../pages/types";
import { cn } from "@/lib/utils";
import { Heading, Rise, pad2 } from "../parts";
import { Glow } from "@/components/ui/atmosphere";
import { Photo } from "@/components/ui/photo";

/**
 * 06 Why us, after Hello Monday's "Code of Honor": a serif heading set from
 * the fifth column with its paragraph beneath, then a three-column grid of
 * numbered titles. Each "+" opens its sentence in place (grid rows 0fr to
 * 1fr, 0.5s) and turns 45 degrees. On desktop a 4:5 photo (an Open sign at
 * night) sits under the label, the moment SEO is for.
 */
export function SeoWhy({ page }: ServicePageProps) {
  const { why } = page;
  const [open, setOpen] = useState<number[]>([]);
  const toggle = (i: number) => setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]));

  return (
    <section className="relative overflow-clip bg-surface py-[clamp(4rem,11svh,7rem)] max-md:py-12 text-ink">
      <Glow tone="brand" className="-top-[10vw] -left-[24vw] size-[50vw]" />
      <Glow tone="ice" className="-right-[16vw] -bottom-[20vw] size-[44vw]" drift={60} />
      <div className="relative container-x">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Rise>
              <p className="mono-label text-slate">
                <span className="text-brand">06</span>&nbsp;&nbsp;{why.label}
              </p>
            </Rise>
            {/* the moment SEO is for: a business that is open and easy to find */}
            <Photo
              src="/media/seo-open-sign.webp"
              alt="A neon Open sign glowing at night"
              ratio="4/5"
              sizes="(min-width: 1024px) 18rem, 1px"
              className="mt-8 max-md:mt-6 hidden w-[min(100%,17rem)] lg:block"
            />
          </div>
          <div className="lg:col-span-8 lg:col-start-5">
            <Heading
              lines={why.lines}
              accentClass="text-brand"
              className="em-serif text-[clamp(2.6rem,5.4vw,5.75rem)] leading-[0.92] tracking-[-0.02em]"
            />
            <Rise delay={0.15}>
              <p className="mt-6 max-w-[36rem] text-[17px] leading-relaxed max-md:text-[16px] text-slate">{why.body}</p>
            </Rise>
          </div>
        </div>

        <ul className="mt-[clamp(3rem,9svh,5.5rem)] max-md:mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {why.items.map((it, i) => {
            const isOpen = open.includes(i);
            return (
              <li key={it.title} className="border-t border-line">
                <Rise delay={0.06 * (i % 3)}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`why-${i}`}
                      onClick={() => toggle(i)}
                      className="group grid w-full grid-cols-[2.25rem_1fr_auto] items-start gap-3 py-5 text-left"
                    >
                      <span className="mono-label pt-1 text-slate tabular-nums">{pad2(i + 1)}</span>
                      <span
                        className={cn(
                          "font-display text-[clamp(1.2rem,1.55vw,1.45rem)] leading-[1.2] font-medium tracking-[-0.02em] transition-colors duration-300",
                          isOpen ? "text-brand" : "group-hover:text-brand group-focus-visible:text-brand",
                        )}
                      >
                        {it.title}
                      </span>
                      <span
                        aria-hidden
                        className={cn(
                          "mt-0.5 grid size-8 place-items-center rounded-full border transition-[transform,background-color,border-color,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                          isOpen ? "rotate-45 border-ink bg-ink text-on-ink" : "border-line text-ink group-hover:border-ink",
                        )}
                      >
                        <Plus size={15} />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`why-${i}`}
                    className="grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <p className="pb-6 pl-[3rem] text-[16px] leading-relaxed text-slate">{it.text}</p>
                    </div>
                  </div>
                </Rise>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
