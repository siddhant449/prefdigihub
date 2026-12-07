"use client";

import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import type { ServicePageProps } from "../pages/types";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { cn } from "@/lib/utils";
import { pad2 } from "../parts";
import { WordRise } from "./kit";
import { Glow } from "@/components/ui/atmosphere";

/** Each tile takes a social format's shape; the row alternates them. */
const shapes = [
  { ratio: "9:16", w: 0.5625, tone: "bg-ink text-on-ink" },
  { ratio: "4:5", w: 0.8, tone: "bg-surface text-ink border border-line" },
  { ratio: "1:1", w: 1, tone: "bg-brand text-white" },
  { ratio: "4:5", w: 0.8, tone: "bg-ice text-[#0b1220]" },
  { ratio: "9:16", w: 0.5625, tone: "bg-surface text-ink border border-line" },
  { ratio: "1:1", w: 1, tone: "bg-navy text-white" },
] as const;

/** Photos set between the offerings (decorative), one after every second tile. */
const photos = [
  { src: "/media/social-1.webp", ratio: "9:16", w: 0.5625, pos: "50% 40%" },
  { src: "/media/social-2.webp", ratio: "4:5", w: 0.8, pos: "50% 50%" },
  { src: "/media/social-3.webp", ratio: "9:16", w: 0.5625, pos: "50% 45%" },
  { src: "/media/social-4.webp", ratio: "4:5", w: 0.8, pos: "45% 50%" },
  { src: "/media/social-5.webp", ratio: "9:16", w: 0.5625, pos: "50% 50%" },
  { src: "/media/social-6.webp", ratio: "4:5", w: 0.8, pos: "35% 50%" },
] as const;

/** the held track moves this much faster than the page scrolls, so the longer row stays brisk */
const PACE = 1.25;

/**
 * Social offerings: a held horizontal track. The section is as tall as the
 * row is wide; while it scrolls past, the viewport holds still and the row of
 * tiles slides left, a hairline counting progress. Each tile is shaped like a
 * format (9:16, 4:5, 1:1), and after every second one sits a photo of content
 * being made or watched, whose image drifts against the track (inner
 * parallax). Calm motion: a native swipe row with snap points.
 */
export function SocialOfferings({ page }: ServicePageProps) {
  const { offerings } = page;
  const calm = useCalmMotion();
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const [dist, setDist] = useState(0);
  const [at, setAt] = useState(1);
  const n = offerings.items.length;

  // how far the row has to travel: its width minus the visible width
  useLayoutEffect(() => {
    const el = track.current;
    if (!el || calm) return;
    const measure = () => setDist(Math.max(0, el.scrollWidth - el.clientWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [calm]);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -dist]);
  const bar = useTransform(scrollYProgress, [0, 1], [0, 1]);
  // photos drift the other way inside their frames while the row slides left
  const drift = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  useMotionValueEvent(scrollYProgress, "change", (v) => setAt(Math.min(n, Math.floor(v * n) + 1)));

  const head = (
    <div className="relative container-x flex flex-wrap items-end justify-between gap-6">
      <WordRise
        as="h2"
        lines={offerings.lines}
        stagger={0.05}
        duration={0.8}
        ease={[0.16, 1, 0.3, 1]}
        className="font-display text-[clamp(2.1rem,min(4.2vw,7.5svh),4.5rem)] leading-[1.02] font-medium tracking-[-0.04em]"
      />
      <div className="flex flex-col items-end gap-3">
        <p className="max-w-[22rem] text-right text-[16px] leading-relaxed text-slate">{offerings.body}</p>
        {!calm && (
          <p className="mono-label text-ink" aria-hidden>
            {pad2(at)} / {pad2(n)}
          </p>
        )}
      </div>
    </div>
  );

  const photoTile = (k: number) => {
    const ph = photos[k % photos.length];
    return (
      <li
        key={`photo-${k}`}
        aria-hidden
        style={{ ["--w" as string]: ph.w }}
        className="relative h-[var(--tile-h)] w-[calc(var(--tile-h)*var(--w))] min-w-[13rem] shrink-0 snap-start overflow-hidden rounded-[22px] bg-ink"
      >
        <motion.div className="absolute inset-y-0 -inset-x-[9%]" style={calm ? undefined : { x: drift }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ph.src}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
            style={{ objectPosition: ph.pos }}
          />
        </motion.div>
        <span className="mono-label absolute bottom-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-white">{ph.ratio}</span>
      </li>
    );
  };

  const tiles = offerings.items.flatMap((it, i) => {
    const s = shapes[i % shapes.length];
    const text = (
      <li
        key={it.label}
        style={{ ["--w" as string]: s.w }}
        className={cn(
          "flex h-[var(--tile-h)] w-[calc(var(--tile-h)*var(--w))] min-w-[15.5rem] shrink-0 snap-start flex-col justify-between rounded-[22px] p-[clamp(1.1rem,1.6vw,1.6rem)]",
          s.tone,
        )}
      >
        <div className="mono-label flex items-baseline justify-between gap-4 opacity-80">
          <span>{pad2(i + 1)}</span>
          <span>{s.ratio}</span>
        </div>
        <div>
          <h3 className="font-display text-[clamp(1.35rem,1.75vw,1.7rem)] leading-[1.08] font-medium tracking-[-0.03em]">{it.label}</h3>
          <p className="mt-2 text-[15px] leading-snug opacity-85">{it.text}</p>
        </div>
      </li>
    );
    return i % 2 === 1 ? [text, photoTile((i - 1) / 2)] : [text];
  });

  if (calm) {
    return (
      <section aria-label={offerings.label} className="relative bg-mist py-[clamp(4rem,12svh,7rem)] text-ink">
        {head}
        <ul
          ref={track}
          className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--container-pad)] pb-4 [--tile-h:26rem] [scrollbar-width:none]"
        >
          {tiles}
        </ul>
      </section>
    );
  }

  return (
    <section
      ref={section}
      aria-label={offerings.label}
      style={{ height: `calc(100svh + ${Math.round(dist / PACE)}px)` }}
      className="relative bg-mist text-ink"
    >
      <div className="sticky top-0 flex h-svh flex-col justify-center gap-[clamp(1.5rem,5svh,3rem)] overflow-hidden pt-[clamp(4rem,9svh,6rem)]">
        <Glow tone="ice" className="-top-[24vw] -right-[16vw] size-[56vw]" drift={40} />
        <Glow tone="brand" className="-bottom-[26vw] -left-[18vw] size-[46vw]" drift={40} />
        {head}
        <motion.ul
          ref={track}
          style={{ x }}
          className="flex gap-[clamp(1rem,2vw,1.875rem)] px-[var(--container-pad)] [--tile-h:clamp(20rem,52svh,34rem)]"
        >
          {tiles}
        </motion.ul>
        <div className="relative container-x">
          <div aria-hidden className="h-px w-full bg-line">
            <motion.div style={{ scaleX: bar }} className="h-px w-full origin-left bg-ink" />
          </div>
        </div>
      </div>
    </section>
  );
}
