"use client";

import { ArrowUpRight } from "lucide-react";
import type { ServicePage } from "@/lib/service-pages";
import { caseStudies } from "@/lib/content";
import { RollNumber } from "@/components/ui/roll-number";
import { SmartLink } from "@/components/ui/smart-link";
import { Glow } from "@/components/ui/atmosphere";
import { Rise } from "./parts";

/**
 * Proof: one real case study as a single full-width link line (client,
 * outcome, two real numbers). Omitted when no case fits; numbers that are
 * still null are never shown.
 */
export function ServiceProof({ page }: { page: ServicePage }) {
  const c = caseStudies.find((x) => x.key === page.proof);
  if (!c) return null;
  const stats = c.stats.filter((s) => s.value !== null).slice(0, 2);

  return (
    <section aria-label="Case study" className="relative overflow-hidden bg-mist pb-[clamp(3rem,9svh,6rem)] text-ink">
      <Glow tone="teal" className="top-1/2 -left-[10vw] size-[40vw] -translate-y-1/2" drift={40} />
      <div className="relative container-x">
        <Rise>
          <SmartLink
            href="/#results"
            className="group grid items-center gap-6 border-y border-ink py-[clamp(1.5rem,4svh,2.5rem)] transition-colors duration-500 hover:border-brand hover:bg-brand hover:text-white focus-visible:border-brand focus-visible:bg-brand focus-visible:text-white md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] md:px-6"
          >
            <span>
              <span className="mono-label text-brand transition-colors group-hover:text-white group-focus-visible:text-white">
                Case study · {c.sector}
              </span>
              <span className="mt-2 block font-display text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.02] font-medium tracking-[-0.04em]">
                {c.client}
              </span>
              <span className="mt-2 block max-w-[36rem] text-[15px] leading-snug opacity-80">{c.headline.replace(/\.$/, "")}</span>
            </span>
            <span className="flex gap-8">
              {stats.map((s) => (
                <span key={s.label}>
                  <span className="mono-label block opacity-70">{s.label}</span>
                  <span className="mt-1 block font-display text-[clamp(1.75rem,2.8vw,2.6rem)] leading-none font-medium tracking-[-0.04em] whitespace-nowrap">
                    <RollNumber value={s.value ?? 0} prefix={s.prefix ?? ""} suffix={s.suffix ?? ""} decimals={s.decimals ?? 0} />
                  </span>
                </span>
              ))}
            </span>
            <span className="grid size-14 place-items-center rounded-full border border-current transition-transform duration-500 group-hover:rotate-45">
              <ArrowUpRight size={22} aria-hidden />
              <span className="sr-only">Read the {c.client} case study</span>
            </span>
          </SmartLink>
        </Rise>
      </div>
    </section>
  );
}
