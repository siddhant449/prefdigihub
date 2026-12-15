"use client";

import { motion } from "motion/react";
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Compass,
  FileText,
  Gauge,
  Link2,
  MapPin,
  Network,
  Package,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  SquarePlay,
  Store,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { ChapterHead } from "@/components/ui/chapter-head";
import { Glow } from "@/components/ui/atmosphere";
import { cn } from "@/lib/utils";
import { ease } from "@/lib/motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Heading, Rise, pad2 } from "../parts";

/** one per offering, in order */
const ICONS: LucideIcon[] = [
  ClipboardCheck, // audits
  Gauge, // technical
  FileText, // on-page
  MapPin, // local
  Store, // business profile
  ShoppingCart, // ecommerce
  ShoppingBag, // shopify
  Package, // amazon
  SquarePlay, // youtube
  Link2, // link building
  Network, // topical authority
  Award, // e-e-a-t
  Sparkles, // geo and aeo
  Compass, // consulting
];

/**
 * 02 What we do: every service in a rail on the left, the chosen one's detail
 * on the right. On phones the rail is a swipeable row of chips above the
 * panel. All panels share one grid cell, so the box keeps the height of the
 * longest and nothing below it moves; the unseen ones stay in the page for
 * search engines. Arrow keys, Home and End move through the services.
 */
export function SeoOfferings({ page }: { page: ServicePage }) {
  const { offerings } = page;
  const items = offerings.items;
  const [active, setActive] = useState(0);
  const id = useId();
  const reduce = useSafeReducedMotion();
  const rail = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const go = (i: number, focus = false) => {
    const n = (i + items.length) % items.length;
    setActive(n);
    if (focus) tabs.current[n]?.focus({ preventScroll: true });
  };

  // phones: keep the chosen chip in the middle of the row (moves the row only, never the page)
  useEffect(() => {
    const r = rail.current;
    const t = tabs.current[active];
    if (!r || !t || r.scrollWidth <= r.clientWidth) return;
    r.scrollTo({ left: t.offsetLeft - (r.clientWidth - t.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
  }, [active, reduce]);

  const onKey = (e: KeyboardEvent) => {
    const to: Record<string, number> = {
      ArrowDown: active + 1,
      ArrowRight: active + 1,
      ArrowUp: active - 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: items.length - 1,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    go(to[e.key], true);
  };

  return (
    <section id="offerings" className="relative scroll-mt-24 overflow-clip bg-mist py-[clamp(4rem,10svh,7rem)] text-ink max-md:py-12">
      <Glow tone="brand" className="top-[6%] -left-[24vw] size-[52vw]" />
      <Glow tone="ice" className="-right-[18vw] bottom-[8%] size-[50vw]" drift={110} />
      <div className="relative container-x">
        <ChapterHead index="02" label={offerings.label} note={`${items.length} services`} />

        <div className="mt-[clamp(1.5rem,4svh,2.5rem)] grid gap-x-12 gap-y-4 max-md:mt-5 lg:grid-cols-12 lg:items-end">
          <Heading lines={offerings.lines} className="text-[clamp(2.1rem,min(3.8vw,7svh),4.25rem)] lg:col-span-7" />
          <Rise delay={0.15} className="lg:col-span-5">
            <p className="max-w-[34rem] text-[17px] leading-relaxed text-slate max-md:text-[16px]">{offerings.body}</p>
          </Rise>
        </div>

        <Rise
          delay={0.1}
          className="mt-[clamp(1.75rem,5svh,3rem)] grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-[clamp(1.25rem,2vw,1.75rem)] border border-line bg-surface shadow-[var(--shadow-soft)] max-md:mt-6 lg:grid-cols-[clamp(15rem,22vw,19rem)_minmax(0,1fr)]"
        >
          {/* services */}
          <div
            ref={rail}
            role="tablist"
            aria-label="SEO services"
            aria-orientation="vertical"
            onKeyDown={onKey}
            className="no-scrollbar relative flex gap-2 overflow-x-auto overscroll-x-contain border-b border-line bg-mist/70 p-3 lg:flex-col lg:gap-0 lg:border-r lg:border-b-0 lg:p-0 lg:py-3"
          >
            {items.map((it, i) => {
              const on = i === active;
              return (
                <button
                  key={it.label}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${i}`}
                  aria-selected={on}
                  aria-controls={`${id}-panel-${i}`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => go(i)}
                  className={cn(
                    "relative flex shrink-0 cursor-pointer items-center gap-3 text-left font-medium whitespace-nowrap transition-colors duration-300 outline-none",
                    // phones: chips
                    "max-lg:min-h-11 max-lg:rounded-full max-lg:border max-lg:px-4 max-lg:text-[15px]",
                    on ? "max-lg:border-brand max-lg:bg-brand max-lg:text-white" : "max-lg:border-line max-lg:bg-surface max-lg:text-ink",
                    "max-lg:focus-visible:ring-2 max-lg:focus-visible:ring-brand/50",
                    // desktop: rail rows
                    "lg:py-[clamp(0.55rem,1.35svh,0.8rem)] lg:pr-5 lg:pl-6 lg:text-[16px] lg:focus-visible:bg-surface",
                    on ? "lg:text-brand lg:night:text-[#78acea]" : "lg:text-slate lg:hover:bg-surface/70 lg:hover:text-ink",
                  )}
                >
                  {on && (
                    <motion.span
                      layoutId={`${id}-on`}
                      aria-hidden
                      className="absolute inset-0 hidden border-l-[3px] border-brand bg-surface lg:block"
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 38 }}
                    />
                  )}
                  <span className="mono-label relative hidden text-[12px] tabular-nums opacity-70 lg:inline">{pad2(i + 1)}</span>
                  <span className="relative">{it.label}</span>
                </button>
              );
            })}
          </div>

          {/* detail */}
          <div className="relative grid grid-cols-[minmax(0,1fr)] p-5 pb-[4.75rem] sm:p-8 sm:pb-24 lg:p-[clamp(1.75rem,3.2vw,3.25rem)] lg:pb-24">
            {items.map((it, i) => {
              const on = i === active;
              const Icon = ICONS[i] ?? Compass;
              return (
                <div
                  key={it.label}
                  role="tabpanel"
                  id={`${id}-panel-${i}`}
                  aria-labelledby={`${id}-tab-${i}`}
                  aria-hidden={!on}
                  className={cn("flex flex-col [grid-area:1/1]", !on && "invisible")}
                >
                  <motion.div
                    className="flex flex-1 flex-col"
                    initial={false}
                    animate={on || reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                    transition={on && !reduce ? { duration: 0.5, ease: ease.out } : { duration: 0 }}
                  >
                    <p className="flex items-center gap-3 text-[15px] font-medium text-brand">
                      <span aria-hidden className="grid size-11 place-items-center rounded-2xl bg-brand text-white lg:size-12">
                        <Icon size={21} strokeWidth={1.75} />
                      </span>
                      {it.label}
                    </p>
                    <h3 className="mt-[clamp(1rem,2.6svh,1.5rem)] max-w-[24ch] font-display text-[clamp(1.45rem,2.5vw,2.4rem)] leading-[1.1] font-medium tracking-[-0.03em] text-balance">
                      {it.title}
                    </h3>
                    <p className="mt-3 max-w-[40rem] text-[17px] leading-relaxed text-slate max-md:text-[15px]">{it.text}</p>
                    <ul className="mt-[clamp(1.25rem,3.4svh,2rem)] grid gap-x-8 gap-y-[clamp(0.75rem,2.2svh,1.25rem)] border-t border-line pt-[clamp(1.25rem,3.4svh,2rem)] sm:grid-cols-2 max-md:mt-4 max-md:pt-4 lg:flex-1 lg:auto-rows-fr lg:gap-4">
                      {it.points?.map((p) => (
                        <li key={p.title} className="flex gap-3 lg:items-center lg:gap-4 lg:rounded-2xl lg:border lg:border-line lg:bg-mist/60 lg:p-5">
                          <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand/10 text-brand night:bg-brand/30 lg:mt-0 lg:size-9">
                            <Check strokeWidth={2.5} className="size-[13px] lg:size-[17px]" />
                          </span>
                          <p className="text-[15px] leading-snug text-slate">
                            <span className="block text-[16px] font-medium text-ink max-md:text-[15px]">{p.title}</span>
                            {p.text}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                </div>
              );
            })}

            {/* step through without going back to the rail */}
            <div className="absolute inset-x-5 bottom-4 flex items-center justify-between sm:inset-x-8 sm:bottom-6 lg:inset-x-[clamp(1.75rem,3.2vw,3.25rem)]">
              <p className="mono-label text-slate tabular-nums">
                <span className="text-ink">{pad2(active + 1)}</span> / {pad2(items.length)}
              </p>
              <div className="flex gap-2">
                {[
                  { label: "Previous service", d: -1, I: ChevronLeft },
                  { label: "Next service", d: 1, I: ChevronRight },
                ].map(({ label, d, I }) => (
                  <button
                    key={label}
                    type="button"
                    aria-label={label}
                    onClick={() => go(active + d)}
                    className="grid size-11 cursor-pointer place-items-center rounded-full border border-line text-ink transition-colors hover:border-brand hover:bg-brand hover:text-white focus-visible:border-brand focus-visible:bg-brand focus-visible:text-white"
                  >
                    <I size={19} aria-hidden />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Rise>
      </div>
    </section>
  );
}
