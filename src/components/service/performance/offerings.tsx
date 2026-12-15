"use client";

import { motion } from "motion/react";
import type { ServicePageProps } from "../pages/types";
import { useAudit } from "@/components/providers/audit-modal";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { inViewMargin } from "@/lib/motion";
import { Columns, Glow } from "@/components/ui/atmosphere";
import { pad2 } from "../parts";
import { PhoneList } from "../phone-list";
import { WordRise } from "../social/kit";

/**
 * Performance offerings (Cuberto "Our solutions" recipe): a big heading and
 * nothing else, then one row per capability across the 12 columns: a serif
 * number and the name set large, the promise (its words rising out of their
 * masks) over the detail, and a pill that softens from round to
 * rounded-square on hover. A hairline draws across the top of each row as it
 * arrives; faint column lines and a pale colour field sit behind.
 */
export function PerformanceOfferings({ service, page }: ServicePageProps) {
  const { offerings } = page;
  const { open } = useAudit();
  const reduce = useSafeReducedMotion();

  return (
    <section aria-label={offerings.label} className="relative overflow-hidden bg-mist py-[clamp(4rem,11svh,7rem)] max-md:py-12 text-ink">
      <Columns />
      <Glow tone="ice" className="-top-[10vw] -right-[18vw] size-[56vw]" />
      <div className="relative container-x">
        <WordRise
          as="h2"
          lines={offerings.lines}
          stagger={0.06}
          duration={0.8}
          ease={[0.16, 1, 0.3, 1]}
          y={120}
          className="max-w-[18ch] font-display text-[clamp(2.4rem,min(5vw,9svh),5.25rem)] leading-[1.02] font-medium tracking-[-0.03em]"
        />

        {/* one row per capability on the 12 columns: number and name, the promise, the ask */}
        <PhoneList items={offerings.items} onAsk={() => open(service.title)} className="mt-6" />
        <ul className="mt-[clamp(2.5rem,7svh,4.5rem)] max-md:hidden">
          {offerings.items.map((it, i) => (
            <li
              key={it.label}
              className="group/row relative grid gap-x-8 gap-y-3 py-[clamp(1.5rem,4.2svh,2.5rem)] md:grid-cols-12 md:items-start"
            >
              <motion.span
                aria-hidden
                className="absolute inset-x-0 top-0 block h-px origin-left bg-ink/50"
                initial={reduce ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, margin: inViewMargin }}
                transition={{ duration: 1, ease: [0.645, 0.045, 0.355, 1] }}
              />
              <h3 className="flex items-baseline gap-4 md:col-span-5">
                <span className="em-serif text-[clamp(1.4rem,2vw,1.9rem)] leading-none text-brand">{pad2(i + 1)}</span>
                <span className="font-display text-[clamp(1.6rem,2.6vw,2.6rem)] leading-[1.02] font-medium tracking-[-0.035em] transition-colors duration-300 group-hover/row:text-brand">
                  {it.label}
                </span>
              </h3>
              <div className="md:col-span-5 md:pt-1">
                <WordRise
                  lines={[it.title]}
                  stagger={0.012}
                  duration={0.8}
                  ease={[0.16, 1, 0.3, 1]}
                  className="font-display text-[clamp(1.1rem,1.45vw,1.35rem)] leading-[1.3] font-medium tracking-[-0.015em]"
                />
                <p className="mt-2 max-w-[34rem] text-[16px] leading-relaxed text-slate">{it.text}</p>
              </div>
              <div className="md:col-span-2 md:justify-self-end">
                <button
                  type="button"
                  onClick={() => open(service.title)}
                  className="mt-2 inline-flex h-12 items-center rounded-full border border-ink px-6 text-[15px] font-medium whitespace-nowrap text-ink transition-[border-radius,background-color,color] duration-500 ease-[cubic-bezier(0.4,0,0,1)] hover:rounded-[12px] hover:bg-ink hover:text-on-ink focus-visible:rounded-[12px] focus-visible:bg-ink focus-visible:text-on-ink md:mt-0"
                >
                  Ask about this
                  <span className="sr-only">: {it.label}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
