"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import type { ServicePageProps } from "../pages/types";
import { Glow } from "@/components/ui/atmosphere";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { cn } from "@/lib/utils";
import { WordRise } from "./kit";

/** Each card takes a social format's shape; the row alternates them. */
const shapes = [
  { ratio: "9:16", w: 0.5625 },
  { ratio: "4:5", w: 0.8 },
  { ratio: "1:1", w: 1 },
  { ratio: "4:5", w: 0.8 },
  { ratio: "9:16", w: 0.5625 },
  { ratio: "1:1", w: 1 },
] as const;

/**
 * One photo per offering, in offering order, cropped to that card's format
 * (Pexels, see public/media/CREDITS.md). Decorative: the card's text carries
 * the meaning.
 */
const photos = [
  { src: "/media/social-offer-01.webp", pos: "50% 40%" }, // strategy: planning wall
  { src: "/media/social-offer-02.webp", pos: "50% 40%" }, // content: open planner
  { src: "/media/social-offer-03.webp", pos: "50% 35%" }, // management: scrolling the feed
  { src: "/media/social-offer-04.webp", pos: "50% 40%" }, // creative: ring light and phone
  { src: "/media/social-offer-05.webp", pos: "50% 35%" }, // instagram: shooting a flat lay
  { src: "/media/social-offer-06.webp", pos: "50% 35%" }, // facebook: sharing a phone
  { src: "/media/social-offer-07.webp", pos: "50% 35%" }, // linkedin: presenting results
  { src: "/media/social-offer-08.webp", pos: "50% 40%" }, // video: camera on a tripod
  { src: "/media/social-offer-09.webp", pos: "50% 40%" }, // paid social: buying on a phone
  { src: "/media/social-offer-10.webp", pos: "50% 40%" }, // community: replying to messages
  { src: "/media/social-offer-11.webp", pos: "50% 45%" }, // creators: filming an unboxing
  { src: "/media/social-offer-12.webp", pos: "60% 45%" }, // analytics: charts on a laptop
] as const;

/**
 * Social offerings. On computers: every card at once, four across in three
 * even rows. On phones and tablets: a row the reader controls. Every offering is a photo card
 * shaped like a social format (9:16, 4:5, 1:1) with its name and promise on a
 * dark scrim. Nothing is tied to the page scroll, so the text is readable at
 * any scroll speed: the row swipes or drags with snap points, the arrows step
 * card by card, and a counter and hairline show where you are. Cards wipe in
 * once as they enter view and the photo eases closer on hover.
 */
export function SocialOfferings({ page }: ServicePageProps) {
  const { offerings } = page;
  const reduce = useSafeReducedMotion();
  const row = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const [progress, setProgress] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);
  // the grid on computers has nothing to scroll
  const [fits, setFits] = useState(false);
  const n = offerings.items.length;

  const cards = useCallback(() => [...(row.current?.querySelectorAll<HTMLElement>("[data-card]") ?? [])], []);

  // which card sits at the start of the row, how far along the row is, and whether either end is reached
  const sync = useCallback(() => {
    const el = row.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    const left = el.scrollLeft;
    const list = cards();
    let i = 0;
    list.forEach((c, k) => {
      if (c.offsetLeft - pad <= left + 8) i = k;
    });
    if (left >= max - 4) i = list.length - 1;
    setAt(i);
    setProgress(max > 0 ? left / max : 0);
    setEdges({ start: left <= 4, end: left >= max - 4 });
    setFits(max <= 4);
  }, [cards]);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", sync);
      ro.disconnect();
    };
  }, [sync]);

  const step = (dir: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    const list = cards();
    const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    const target = list[Math.max(0, Math.min(list.length - 1, at + dir))];
    if (target) el.scrollTo({ left: target.offsetLeft - pad, behavior: reduce ? "auto" : "smooth" });
  };

  // mouse drag (touch and trackpads scroll natively)
  const onDown = (e: ReactPointerEvent<HTMLUListElement>) => {
    if (fits || e.pointerType !== "mouse" || e.button !== 0 || !row.current) return;
    drag.current = { x: e.clientX, left: row.current.scrollLeft, moved: false };
  };
  const onMove = (e: ReactPointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    const el = row.current;
    if (!d || !el) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 4) {
      d.moved = true;
      setDragging(true);
      el.setPointerCapture(e.pointerId);
    }
    if (d.moved) el.scrollLeft = d.left - dx;
  };
  const onUp = (e: ReactPointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved || !row.current) return;
    row.current.releasePointerCapture(e.pointerId);
    setDragging(false);
  };

  return (
    <section aria-label={offerings.label} className="relative overflow-clip bg-mist py-[clamp(4rem,11svh,7rem)] max-md:py-12 text-ink">
      <Glow tone="ice" className="-top-[14vw] -right-[18vw] size-[52vw]" />
      <Glow tone="brand" className="-bottom-[22vw] -left-[18vw] size-[46vw]" drift={50} />

      <div className="relative container-x flex flex-wrap items-end justify-between gap-6">
        <WordRise
          as="h2"
          lines={offerings.lines}
          stagger={0.05}
          duration={0.8}
          ease={[0.16, 1, 0.3, 1]}
          className="font-display text-[clamp(2.1rem,min(4.2vw,7.5svh),4.5rem)] leading-[1.02] font-medium tracking-[-0.04em]"
        />
        <div className="flex flex-col items-start gap-4 sm:items-end">
          <p className="max-w-[22rem] text-[17px] leading-relaxed text-slate sm:text-right">{offerings.body}</p>
          <div className="flex items-center gap-4 laptop:hidden">
            <p className="mono-label text-ink tabular-nums" aria-live="polite">
              {at + 1} / {n}
            </p>
            <div className="flex gap-2">
              <StepButton label="Previous offering" disabled={edges.start} onClick={() => step(-1)}>
                <ArrowLeft size={18} />
              </StepButton>
              <StepButton label="Next offering" disabled={edges.end} onClick={() => step(1)}>
                <ArrowRight size={18} />
              </StepButton>
            </div>
          </div>
        </div>
      </div>

      <ul
        ref={row}
        tabIndex={fits ? undefined : 0}
        aria-label={`${offerings.label}: ${n} offerings${fits ? "" : ", scroll sideways"}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className={cn(
          "relative mt-[clamp(1.75rem,5svh,3rem)] max-md:mt-6 flex gap-[clamp(0.9rem,1.6vw,1.5rem)] overflow-x-auto px-[var(--container-pad)] pb-2 [--tile-h:clamp(23rem,55svh,34rem)] [scroll-padding-inline:var(--container-pad)] [scrollbar-width:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand [&::-webkit-scrollbar]:hidden",
          "laptop:grid laptop:auto-rows-fr laptop:grid-cols-4 laptop:overflow-visible laptop:px-[max(var(--container-pad),calc((100%-var(--container-max))/2+var(--container-pad)))] laptop:pb-0",
          dragging ? "cursor-grabbing snap-none select-none" : "snap-x snap-mandatory md:cursor-grab laptop:cursor-auto laptop:snap-none",
        )}
      >
        {offerings.items.map((it, i) => {
          const s = shapes[i % shapes.length];
          const ph = photos[i % photos.length];
          return (
            <motion.li
              key={it.label}
              data-card
              style={{ ["--w" as string]: s.w }}
              initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0% round 22px)" }}
              whileInView={{ clipPath: "inset(0% 0% 0% 0% round 22px)" }}
              viewport={{ once: true, margin: "0px 0px -8% 0px" }}
              transition={{ duration: 0.9, ease: [0.52, 0, 0, 1], delay: (i % 4) * 0.08 }}
              className="group relative h-[var(--tile-h)] w-[calc(var(--tile-h)*var(--w))] max-w-[84vw] min-w-[16rem] shrink-0 snap-start overflow-hidden rounded-[22px] bg-navy text-white laptop:h-auto laptop:min-h-[clamp(19rem,44svh,25rem)] laptop:w-auto laptop:max-w-none laptop:min-w-0"
            >
              {/* cards are at most 34rem tall, so next/image serves a right-sized AVIF/WebP instead of the full file */}
              <Image
                src={ph.src}
                alt=""
                fill
                draggable={false}
                sizes="(min-width: 768px) 34rem, 84vw"
                loading={i < 4 ? "eager" : "lazy"}
                className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                style={{ objectPosition: ph.pos }}
              />
              {/* scrims: a light veil under the top labels, a deep one under the text */}
              <div aria-hidden className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/55 to-transparent" />
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-[72%] bg-gradient-to-t from-[#060d1f] via-[#060d1f]/80 to-transparent" />

              <div className="relative flex h-full flex-col justify-between gap-16 p-[clamp(1.1rem,1.6vw,1.6rem)]">
                <div className="mono-label flex items-baseline justify-end text-white/90">
                  {/* the format belongs to the shaped cards; in the even grid it would be wrong */}
                  <span className="rounded-full bg-black/45 px-2.5 py-1 laptop:hidden">{s.ratio}</span>
                </div>
                <div>
                  <h3 className="font-display text-[clamp(1.35rem,1.75vw,1.7rem)] leading-[1.08] font-medium tracking-[-0.03em]">{it.label}</h3>
                  <p className="mt-2 text-[16px] leading-snug text-white/85">{it.text}</p>
                </div>
              </div>
            </motion.li>
          );
        })}
      </ul>

      <div className="relative container-x mt-[clamp(1.25rem,3svh,2rem)] laptop:hidden">
        <div aria-hidden className="h-px w-full bg-line">
          <div
            className="h-px w-full origin-left bg-ink transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${Math.max(1 / n, progress)})` }}
          />
        </div>
      </div>
    </section>
  );
}

function StepButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-full border border-ink/25 text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-on-ink focus-visible:border-ink focus-visible:bg-ink focus-visible:text-on-ink disabled:pointer-events-none disabled:opacity-35"
    >
      {children}
    </button>
  );
}
