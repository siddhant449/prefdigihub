"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Plus } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { serviceHref, services, type Service } from "@/lib/content";
import { cn } from "@/lib/utils";
import { dur, ease, inViewMargin } from "@/lib/motion";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { ServiceVisual } from "@/components/visuals/service-visuals";
import { SectionHead } from "@/components/ui/section-head";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * 02 Services as an editorial ledger (Polpharma pipeline / Signal-A tables):
 * seven equal full-width rows, never cards, so they are scannable and none
 * looks more important than another. Each row: mono index, the service name in
 * large type (serif accent), a one-line summary and a +/- control. Clicking a
 * row opens it in place (one at a time, the first open by default): what's
 * included, the service's live product mock and "Learn more about X"
 * (client requirement) linking to the service page. Nothing moves until you
 * ask it to. Same layout on phones, stacked.
 */
const num = (i: number) => String(i + 1).padStart(2, "0");

/** "Lead Generation" -> Lead <serif italic>Generation</serif>; single words stay sans. */
function AccentTitle({ title }: { title: string }): ReactNode {
  const i = title.lastIndexOf(" ");
  if (i < 0) return title;
  return (
    <>
      {title.slice(0, i)} <span className="em-serif text-brand">{title.slice(i + 1)}</span>
    </>
  );
}

export function Services() {
  const reduce = useSafeReducedMotion();
  const [open, setOpen] = useState(0);

  return (
    <section id="services" className="relative scroll-mt-24 bg-mist pt-[clamp(3.5rem,9svh,6rem)] max-md:pt-12 pb-[clamp(5rem,14svh,10rem)] max-md:pb-12 text-ink">
      <div className="container-x">
        <SectionHead index="02" label="Services" note="Seven disciplines, one system" />
        <div className="mt-[clamp(2rem,6svh,4rem)] max-md:mt-7 grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <LineReveal
              className="text-[clamp(2.25rem,min(4.6vw,8svh),5rem)] leading-[1.02] tracking-[-0.04em]"
              lines={[
                "Everything you need",
                <span key="2">
                  to build <span className="em-serif text-brand">digital growth</span>
                </span>,
              ]}
            />
          </div>
          <motion.p
            className="max-w-[26rem] text-[17px] leading-relaxed max-md:text-[16px] text-slate lg:col-span-4 lg:justify-self-end"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: inViewMargin }}
            transition={{ duration: dur.md, ease: ease.out, delay: 0.2 }}
          >
            Seven services that work as one system. Open any of them to see what it includes.
          </motion.p>
        </div>

        <ul className="mt-[clamp(2.5rem,7svh,5rem)] max-md:mt-7 border-b border-line">
          {services.map((s, i) => (
            <ServiceRow
              key={s.key}
              service={s}
              index={i}
              open={open === i}
              onToggle={() => setOpen((o) => (o === i ? -1 : i))}
              reduce={reduce}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}

function ServiceRow({
  service: s,
  index,
  open,
  onToggle,
  reduce,
}: {
  service: Service;
  index: number;
  open: boolean;
  onToggle: () => void;
  reduce: boolean;
}) {
  const panelId = useId();

  return (
    <motion.li
      className="border-t border-line"
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: inViewMargin }}
      transition={{ duration: dur.md, ease: ease.out, delay: index * 0.05 }}
    >
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className={cn(
            "grid w-full grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 max-md:gap-x-2 max-md:gap-y-0.5 max-md:py-3 py-[clamp(1.1rem,2.6svh,1.6rem)] text-left transition-colors duration-300 md:grid-cols-[3.5rem_minmax(0,1.1fr)_minmax(0,1fr)_auto] md:gap-x-8",
            // hover tint on the row itself
            "rounded-xl px-1 hover:bg-surface focus-visible:bg-surface",
          )}
        >
          <span className="mono-label self-start pt-2 max-md:pt-1.5 text-slate md:self-center md:pt-0">({num(index)})</span>
          <span className="font-display text-[clamp(1.6rem,3vw,2.75rem)] max-md:text-[1.35rem] leading-[1.05] font-medium tracking-[-0.035em]">
            <AccentTitle title={s.title} />
          </span>
          <span className="col-start-2 row-start-2 text-[15px] leading-snug text-slate md:col-start-3 md:row-start-1 md:text-[16px]">
            {s.short}
          </span>
          <span
            aria-hidden
            className={cn(
              "col-start-3 row-start-1 grid size-11 max-md:row-span-2 max-md:size-9 max-md:self-center place-items-center self-start rounded-full border transition-[transform,background-color,border-color,color] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] md:col-start-4 md:self-center",
              open ? "rotate-45 border-ink bg-ink text-on-ink" : "border-line text-ink",
            )}
          >
            <Plus size={18} />
          </span>
        </button>
      </h3>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            role="region"
            aria-label={s.title}
            className="overflow-hidden"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.55, ease: ease.out }}
          >
            <div className="grid gap-6 pb-[clamp(1.5rem,4svh,2.5rem)] md:grid-cols-[3.5rem_minmax(0,1.1fr)_minmax(0,1fr)] md:gap-x-8">
              <div className="hidden md:block" />
              <div className="flex flex-col">
                <p className="mono-label text-brand">{s.tag}</p>
                <p className="mt-3 max-w-[38rem] text-[16px] leading-relaxed text-slate">{s.summary}</p>
                <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${s.title} includes`}>
                  {s.features.map((f) => (
                    <li key={f} className="rounded-full border border-line bg-surface px-3 py-1 text-[14px] text-ink">
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 max-md:mt-4">
                  <a
                    href={serviceHref[s.key]}
                    className="inline-flex items-center gap-2 rounded-full bg-ink py-2.5 pr-2.5 pl-5 text-[15px] font-semibold text-on-ink transition-colors hover:bg-brand hover:text-white focus-visible:bg-brand focus-visible:text-white"
                  >
                    Learn more about {s.title}
                    <span className="grid size-8 place-items-center rounded-full bg-on-ink/15">
                      <ArrowUpRight size={15} aria-hidden />
                    </span>
                  </a>
                </div>
              </div>
              {/* the live product mock (stays light in night mode, like a screenshot) */}
              <div className="keep-light relative h-[clamp(13rem,26vw,17rem)] max-md:h-[11.5rem] overflow-hidden rounded-[22px] border border-line bg-mist">
                <ServiceVisual service={s.key} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}
