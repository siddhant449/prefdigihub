"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { serviceHref, services, type Service, type ServiceKey } from "@/lib/content";
import { cn } from "@/lib/utils";
import { dur, ease, inViewMargin, stagger } from "@/lib/motion";
import { Button } from "@/components/ui/button";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { ServiceVisual } from "@/components/visuals/service-visuals";
import { Scramble } from "@/components/motion/scramble";

/**
 * v2 services (Markage360 / Locomotive pattern): a numbered editorial index
 * on the left, a white detail panel on the right that swaps with a masked
 * reveal. Below lg the index becomes an accordion with the panel inline.
 * Selection is click / keyboard only, so moving the pointer to the panel never
 * changes what you are reading.
 */
export function Services() {
  const uid = useId();
  const reduce = useReducedMotion();
  const [active, setActive] = useState<ServiceKey>(services[0].key);
  const [collapsed, setCollapsed] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = services.find((s) => s.key === active)!;

  const select = (k: ServiceKey) => {
    if (k === active) setCollapsed((c) => !c);
    else {
      setActive(k);
      setCollapsed(false);
    }
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    const next = e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? i - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const j = (next + services.length) % services.length;
    tabs.current[j]?.focus();
    setActive(services[j].key);
    setCollapsed(false);
  };

  const panelId = `${uid}-panel`;

  return (
    <section id="services" className="relative scroll-mt-24 bg-mist py-[clamp(5rem,14svh,10rem)] text-ink">
      <div className="container-x">
        {/* header */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <motion.span
              aria-hidden
              className="numeral block text-[clamp(1.75rem,3vw,3rem)] leading-none"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: inViewMargin }}
              transition={{ duration: dur.md, ease: ease.out }}
            >
              <Scramble text="02" trigger="view" duration={700} />
            </motion.span>
            <LineReveal
              className="mt-5 text-[clamp(2.25rem,min(4.6vw,8svh),5rem)] leading-[1.02] tracking-[-0.04em]"
              lines={["Everything you need", <span key="2" className="text-brand">to build digital growth</span>]}
            />
          </div>
          <motion.p
            className="max-w-[26rem] text-[17px] leading-relaxed text-slate lg:col-span-4 lg:justify-self-end"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: inViewMargin }}
            transition={{ duration: dur.md, ease: ease.out, delay: 0.2 }}
          >
            Seven services that work as one system. Pick one to see what it does and how we run it for you.
          </motion.p>
        </div>

        <div className="mt-[clamp(2.5rem,7svh,5rem)] grid gap-10 lg:grid-cols-12 lg:items-start xl:gap-16">
          {/* index */}
          <ul className="border-b border-line lg:col-span-6 xl:col-span-5">
            {services.map((s, i) => {
              const on = s.key === active;
              const open = on && !collapsed;
              return (
                <motion.li
                  key={s.key}
                  className="border-t border-line"
                  initial={reduce ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: inViewMargin }}
                  transition={{ duration: dur.md, ease: ease.out, delay: i * stagger.items }}
                >
                  <button
                    ref={(el) => {
                      tabs.current[i] = el;
                    }}
                    type="button"
                    data-cursor={on ? undefined : "Open"}
                    onClick={() => select(s.key)}
                    onKeyDown={(e) => onKey(e, i)}
                    aria-expanded={open}
                    aria-controls={`${panelId} ${uid}-inline-${s.key}`}
                    className={cn(
                      "relative isolate grid w-full grid-cols-[2.75rem_1fr_auto] items-center gap-3 px-2 py-[clamp(0.9rem,2.2svh,1.35rem)] text-left transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand sm:grid-cols-[3.5rem_1fr_auto]",
                      // hover: a white fill wipes in, the title slides over and the arrow turns
                      "[&:hover>.row-fill]:scale-x-100 [&:focus-visible>.row-fill]:scale-x-100",
                      "[&:hover>.row-title]:translate-x-3 [&:focus-visible>.row-title]:translate-x-3",
                      "[&:hover>.row-arrow]:-rotate-45",
                      on ? "text-ink" : "text-slate hover:text-ink focus-visible:text-ink",
                    )}
                  >
                    <span
                      aria-hidden
                      className="row-fill absolute inset-0 -z-10 origin-left scale-x-0 rounded-xl bg-white transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    />
                    {/* active marker */}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute -top-px left-0 h-[2px] origin-left bg-brand transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        "w-full",
                        on ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                    <span className="font-display text-[15px] font-medium tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="row-title font-display text-[clamp(1.375rem,2.3vw,2.25rem)] leading-[1.1] font-medium tracking-[-0.03em] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]">
                      {s.title}
                    </span>
                    <span
                      aria-hidden
                      className={cn(
                        "row-arrow grid size-10 place-items-center rounded-full border transition-[background-color,border-color,color,transform] duration-500",
                        on ? "border-brand bg-brand text-white" : "border-line bg-white text-ink",
                      )}
                    >
                      <ArrowRight size={18} className="hidden lg:block" />
                      <Plus
                        size={18}
                        className={cn("transition-transform duration-500 lg:hidden", open && "rotate-45")}
                      />
                    </span>
                  </button>

                  {/* inline panel below lg */}
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        id={`${uid}-inline-${s.key}`}
                        className="overflow-hidden lg:hidden"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.6, ease: ease.out }}
                      >
                        <div className="pb-8">
                          <Detail service={s} />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.li>
              );
            })}
          </ul>

          {/* detail panel, lg and up */}
          <div className="hidden lg:col-span-6 lg:block xl:col-span-7 [@media(min-height:760px)]:sticky [@media(min-height:760px)]:top-24">
            <div
              id={panelId}
              role="region"
              aria-live="polite"
              aria-label={current.title}
              className="relative overflow-hidden rounded-[clamp(1.25rem,2vw,2rem)] border border-line bg-white p-[clamp(1rem,1.6vw,1.75rem)] shadow-[var(--shadow-card)]"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.key}
                  // the next service wipes up into place, the last one lifts away
                  initial={reduce ? { opacity: 0 } : { opacity: 1, y: 36, clipPath: "inset(100% 0% 0% 0%)" }}
                  animate={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)" }}
                  exit={
                    reduce
                      ? { opacity: 0 }
                      : { y: -24, clipPath: "inset(0% 0% 100% 0%)", transition: { duration: 0.35, ease: ease.inOut } }
                  }
                  transition={{ duration: 0.7, ease: ease.out }}
                >
                  <Detail service={current} wide />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Detail({ service: s, wide = false }: { service: Service; wide?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className={cn(wide && "2xl:grid 2xl:grid-cols-[1fr_1fr] 2xl:gap-8")}>
      <motion.div
        className={cn(
          "h-[clamp(12rem,27svh,15.5rem)]",
          wide && "2xl:h-full 2xl:min-h-[clamp(16rem,40svh,22rem)]",
        )}
        initial={reduce ? false : { clipPath: "inset(12% 12% 12% 12% round 16px)", opacity: 0 }}
        animate={{ clipPath: "inset(0% 0% 0% 0% round 16px)", opacity: 1 }}
        transition={{ duration: dur.md, ease: ease.out }}
      >
        <ServiceVisual service={s.key} />
      </motion.div>

      <div className={cn("mt-5", wide && "2xl:mt-0 2xl:flex 2xl:flex-col 2xl:justify-center")}>
        <p className="text-[13px] font-medium tracking-[0.08em] text-brand uppercase">{s.title}</p>
        <h3 className="mt-2 text-[clamp(1.375rem,2vw,2rem)] leading-[1.1] tracking-[-0.02em] text-ink">{s.tag}</h3>
        <p className="mt-3 text-[16px] leading-relaxed text-slate">{s.summary}</p>
        <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${s.title} includes`}>
          {s.features.map((f) => (
            <li key={f} className="rounded-full border border-line bg-mist px-3 py-1.5 text-[14px] text-ink">
              {f}
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <Button variant="primary" href={serviceHref[s.key]} icon={<ArrowUpRight size={18} />}>
            Learn more about {s.title}
          </Button>
        </div>
      </div>
    </div>
  );
}
