"use client";


import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { ChapterHead } from "@/components/ui/chapter-head";
import { cn } from "@/lib/utils";
import { ease } from "@/lib/motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Heading, Rise, pad2 } from "../parts";
import { Glow } from "@/components/ui/atmosphere";

/**
 * SEO offerings (02): the sticky reading split, with a Rejouice-style clip
 * wipe (0.6s, cubic-bezier(.52,0,0,1)) whenever the pinned detail changes.
 *
 * Offerings as a sticky reading split (desktop): the names run down the
 * right in large type; whichever crosses the middle of the screen (or is
 * hovered / focused) lights up and its detail shows in the pinned column on
 * the left. Phones get a plain list with every detail visible, no tricks.
 */
export function SeoOfferings({ page }: { page: ServicePage }) {
  const { offerings } = page;
  const items = offerings.items;
  const [active, setActive] = useState(0);
  const [openM, setOpenM] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  const reduce = useSafeReducedMotion();

  // the row crossing the screen's middle band becomes active
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    el.querySelectorAll("[data-i]").forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, []);

  const cur = items[active];

  return (
    <section id="offerings" className="relative scroll-mt-24 overflow-clip bg-mist py-[clamp(4rem,12svh,8rem)] text-ink">
      <Glow tone="brand" className="top-[6%] -left-[24vw] size-[52vw]" />
      <Glow tone="ice" className="-right-[18vw] bottom-[8%] size-[50vw]" drift={110} />
      <div className="relative container-x">
        <ChapterHead index="02" label={offerings.label} note={`${items.length} services`} />

        <div className="mt-[clamp(2rem,6svh,4rem)] grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* pinned column */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[clamp(6rem,16svh,9rem)]">
              <Heading lines={offerings.lines} className="text-[clamp(2.1rem,min(3.8vw,7svh),4.25rem)]" />
              <Rise delay={0.15}>
                <p className="mt-5 max-w-[30rem] text-[17px] leading-relaxed text-slate">{offerings.body}</p>
              </Rise>

              {/* detail of the active offering (desktop) */}
              <div className="mt-[clamp(1.75rem,5svh,3rem)] hidden border-t border-line pt-5 lg:block" aria-live="polite">
                <p className="mono-label text-slate tabular-nums">
                  <span className="text-ink">{pad2(active + 1)}</span> / {pad2(items.length)}
                  <span className="ml-3 text-brand">{cur.label}</span>
                </p>
                <div className="relative mt-3 min-h-[9.5rem]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={active}
                      initial={reduce ? false : { clipPath: "inset(0 0 100% 0)", y: 12 }}
                      animate={{ clipPath: "inset(0 0 0% 0)", y: 0 }}
                      exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.15 } }}
                      transition={{ duration: 0.6, ease: [0.52, 0, 0, 1] }}
                    >
                      <h3 className="font-display text-[clamp(1.35rem,1.8vw,1.75rem)] leading-[1.15] font-medium tracking-[-0.02em]">
                        {cur.title}
                      </h3>
                      <p className="mt-3 max-w-[32rem] text-[16px] leading-relaxed text-slate">{cur.text}</p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>

          {/* the names */}
          <ol ref={list} className="border-b border-line lg:col-span-7">
            {items.map((it, i) => (
              <li key={it.label} data-i={i} className="border-t border-line">
                {/* desktop: a focusable row that drives the pinned detail */}
                <button
                  type="button"
                  onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                  aria-pressed={active === i}
                  className={cn(
                    "hidden w-full grid-cols-[3rem_1fr] items-baseline gap-4 py-[clamp(0.9rem,2.2svh,1.35rem)] text-left lg:grid",
                    "transition-colors duration-500",
                    active === i ? "text-ink" : "text-ink/45 hover:text-ink/75",
                  )}
                >
                  <span className={cn("mono-label transition-colors duration-500", active === i ? "text-brand" : "text-slate")}>
                    {pad2(i + 1)}
                  </span>
                  <span className="flex items-baseline gap-4">
                    <span
                      className={cn(
                        "font-display text-[clamp(1.75rem,3vw,3rem)] leading-[1.05] font-medium tracking-[-0.035em] transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]",
                        active === i && "translate-x-2 text-ink",
                      )}
                    >
                      {it.label}
                    </span>
                  </span>
                </button>

                {/* phones and tablets: names only, tap to open the detail in place */}
                <div className="lg:hidden">
                  <button
                    type="button"
                    aria-expanded={openM === i}
                    aria-controls={`offer-${i}`}
                    onClick={() => setOpenM((o) => (o === i ? -1 : i))}
                    className="grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-3 py-4 text-left"
                  >
                    <span className="mono-label text-brand">{pad2(i + 1)}</span>
                    <span className="font-display text-[clamp(1.35rem,5vw,1.75rem)] leading-[1.1] font-medium tracking-[-0.03em]">{it.label}</span>
                    <span
                      aria-hidden
                      className={cn(
                        "grid size-10 place-items-center rounded-full border transition-[transform,background-color,border-color,color] duration-500",
                        openM === i ? "rotate-45 border-ink bg-ink text-on-ink" : "border-line text-ink",
                      )}
                    >
                      <Plus size={16} />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {openM === i && (
                      <motion.div
                        id={`offer-${i}`}
                        className="overflow-hidden"
                        initial={reduce ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduce ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.45, ease: ease.out }}
                      >
                        <div className="pb-5 pl-[3.25rem]">
                          <p className="text-[16px] leading-snug font-medium text-ink">{it.title}</p>
                          <p className="mt-1.5 text-[15px] leading-relaxed text-slate">{it.text}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
