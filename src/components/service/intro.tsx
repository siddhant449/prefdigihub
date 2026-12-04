"use client";

import type { Service } from "@/lib/content";
import type { ServicePage } from "@/lib/service-pages";
import { SectionHead } from "@/components/ui/section-head";
import { DrawLine, Heading, Rise, pad2 } from "./parts";

/** 01 What it is: the idea as a statement, then the points as an open ledger. */
export function ServiceIntro({ service, page }: { service: Service; page: ServicePage }) {
  const { intro } = page;
  return (
    <section className="relative bg-mist py-[clamp(4rem,12svh,8rem)] text-ink">
      <div className="container-x">
        <SectionHead index="01" label={intro.label} note={service.title} />
        <div className="mt-[clamp(2rem,6svh,4rem)] grid gap-6 lg:grid-cols-12 lg:items-end">
          <Heading lines={intro.lines} className="lg:col-span-8" />
          <Rise delay={0.2} className="lg:col-span-4 lg:justify-self-end">
            <p className="max-w-[26rem] text-[17px] leading-relaxed text-slate">{intro.body}</p>
          </Rise>
        </div>

        <ol className="mt-[clamp(2.5rem,8svh,5rem)] grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {intro.points.map((p, i) => (
            <li key={p.title}>
              <DrawLine className="bg-ink" delay={i * 0.12} />
              <Rise delay={0.15 + i * 0.08} className="pt-5">
                <span className="mono-label text-brand">{pad2(i + 1)}</span>
                <h3 className="mt-3 font-display text-[clamp(1.3rem,1.7vw,1.6rem)] leading-[1.15] font-medium tracking-[-0.02em]">
                  {p.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-slate">{p.text}</p>
              </Rise>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
