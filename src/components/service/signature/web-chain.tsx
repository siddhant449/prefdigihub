"use client";

import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { ChapterHead } from "@/components/ui/chapter-head";
import { useDarkZone } from "@/lib/page-theme";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { cn } from "@/lib/utils";
import { Heading, Rise, pad2 } from "../parts";

/** "SEO: what the website gives it" -> { name, text } */
function split(token: string) {
  const at = token.indexOf(":");
  return at < 0 ? { name: token, text: "" } : { name: token.slice(0, at).trim(), text: token.slice(at + 1).trim() };
}

type Pt = { x: number; y: number };

/**
 * Web signature: one system, six connections. The website is the hub, set
 * large on the left with a pulsing origin; its six connections stand on the
 * right, each with what the website hands it. Hairline spokes run from the
 * hub to every connection. The section holds while you scroll: each spoke
 * draws in turn, its row lights up, and a signal travels along the newest
 * spoke. Below, the after-launch care as spec rows. Calm devices get the
 * hub and a fully lit list, no spokes.
 */
export function WebChainSignature({ page }: { page: ServicePage }) {
  const sig = page.signature;
  const [hub, ...links] = (sig.tokens ?? []).map(split);
  const n = links.length;
  const ref = useRef<HTMLElement>(null);
  useDarkZone(ref);
  const calm = useCalmMotion();

  return (
    <section ref={ref} data-surface="dark" className="relative bg-navy text-white">
      <div className="container-x relative pt-[clamp(4.5rem,13svh,8.5rem)] max-md:pt-12">
        <ChapterHead index="03" label={sig.label} note={`One system, ${n === 6 ? "six" : n} connections`} tone="dark" />
        <div className="mt-[clamp(2rem,6svh,4rem)] max-md:mt-7 grid gap-6 lg:grid-cols-12 lg:items-end">
          <Heading lines={sig.lines} accentClass="em-serif text-ice" className="lg:col-span-7" />
          <Rise delay={0.2} className="lg:col-span-4 lg:col-start-9">
            <p className="max-w-[26rem] text-[17px] leading-relaxed max-md:text-[16px] text-white/75">{sig.body}</p>
          </Rise>
        </div>
      </div>

      {hub && (calm ? <CalmSystem hub={hub} links={links} /> : <HeldSystem hub={hub} links={links} />)}

      <div className="container-x pb-[clamp(4.5rem,13svh,8.5rem)] max-md:pb-12">
        <div className="mt-[clamp(3.5rem,11svh,6.5rem)] max-md:mt-8 grid gap-8 max-md:gap-6 lg:grid-cols-12">
          <Rise className="lg:col-span-4">
            <span className="mono-label text-ice">After launch</span>
            <h3 className="mt-3 max-w-[22rem] font-display text-[clamp(1.6rem,2.4vw,2.25rem)] leading-[1.1] font-medium tracking-[-0.03em]">
              Launch is the start, not the finish line.
            </h3>
          </Rise>
          <ul className="lg:col-span-7 lg:col-start-6">
            {sig.items.map((it, i) => (
              <li key={it.title} className="border-t border-white/15 last:border-b">
                <Rise delay={0.05 * i} className="grid gap-1 py-4 max-sm:gap-0 max-sm:py-3 sm:grid-cols-[minmax(11rem,15rem)_1fr] sm:items-baseline sm:gap-6">
                  <span className="font-display text-[18px] font-medium tracking-[-0.01em]">{it.title}</span>
                  <span className="text-[15px] leading-relaxed text-white/75">{it.text}</span>
                </Rise>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** The hub word and its pulsing origin point (the spokes start at the dot). */
function Hub({ hub, dotRef, still }: { hub: { name: string; text: string }; dotRef?: React.Ref<HTMLSpanElement>; still?: boolean }) {
  return (
    <div>
      <p className="mono-label text-ice">The hub</p>
      <div className="mt-4 flex items-center gap-[clamp(1rem,2vw,1.75rem)]">
        <p className="em-serif text-[clamp(3.25rem,6.6vw,6.75rem)] max-md:text-[2.5rem] leading-[0.9] text-white">{hub.name}</p>
        <span ref={dotRef} aria-hidden className="relative grid size-3 shrink-0 place-items-center">
          {!still && (
            <motion.span
              className="absolute inset-0 rounded-full border border-ice"
              animate={{ scale: [1, 3.2], opacity: [0.7, 0] }}
              transition={{ duration: 2.2, ease: "easeOut", repeat: Infinity }}
            />
          )}
          <span className="size-3 rounded-full bg-ice" />
        </span>
      </div>
      {hub.text && <p className="mt-4 max-w-[16rem] text-[15px] leading-relaxed text-white/65">{hub.text}.</p>}
    </div>
  );
}

/**
 * Desktop: a held stage (one screen tall, pinned for n x 45svh of scroll).
 * Spoke geometry is measured from the DOM (hub dot to each row's marker), so
 * the curves always meet the type, at any width.
 */
function HeldSystem({ hub, links }: { hub: { name: string; text: string }; links: { name: string; text: string }[] }) {
  const n = links.length;
  const held = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const marks = useRef<(HTMLSpanElement | null)[]>([]);
  const reduce = useSafeReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9-]/g, "");
  const [geo, setGeo] = useState<{ w: number; h: number; from: Pt; to: Pt[] } | null>(null);
  const [active, setActive] = useState(-1);

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const c = (r: DOMRect, side: "l" | "r"): Pt => ({ x: (side === "r" ? r.right : r.left) - box.left, y: r.top + r.height / 2 - box.top });
      const d = dot.current?.getBoundingClientRect();
      if (!d) return;
      const to = marks.current.map((m) => (m ? c(m.getBoundingClientRect(), "l") : { x: 0, y: 0 }));
      setGeo({ w: box.width, h: box.height, from: { x: d.left + d.width / 2 - box.left, y: d.top + d.height / 2 - box.top }, to });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: held, offset: ["start start", "end end"] });
  // the first and last slices are breathing room; connections light across the middle
  const p = useTransform(scrollYProgress, [0.06, 0.92], [0, 1], { clamp: true });
  useMotionValueEvent(p, "change", (v) => setActive(v <= 0 ? -1 : Math.min(n - 1, Math.floor(v * n - 0.0001 + 0.3))));
  const bar = useTransform(p, [0, 1], [0, 1]);

  return (
    <div ref={held} style={{ height: `calc(100svh + ${n * 45}svh)` }} className="relative mt-[clamp(1rem,4svh,2.5rem)]">
      <div className="sticky top-0 flex h-svh flex-col justify-center">
        <div ref={stage} className="container-x relative grid grid-cols-12 items-center gap-x-8">
          {/* spokes */}
          {geo && (
            <svg aria-hidden className="pointer-events-none absolute inset-0 overflow-visible" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`}>
              {geo.to.map((t, i) => {
                const dx = (t.x - geo.from.x) * 0.55;
                const d = `M ${geo.from.x} ${geo.from.y} C ${geo.from.x + dx} ${geo.from.y}, ${t.x - dx} ${t.y}, ${t.x} ${t.y}`;
                return <Spoke key={i} id={`${uid}-s${i}`} d={d} i={i} n={n} p={p} pulse={!reduce && i === active} last={i === n - 1} />;
              })}
            </svg>
          )}

          <div className="relative col-span-4">
            <Hub hub={hub} dotRef={dot} still={reduce} />
          </div>

          <ol aria-label="What the website connects to" className="relative col-span-6 col-start-7">
            {links.map((l, i) => (
              <Row key={l.name} l={l} i={i} n={n} p={p} markRef={(el) => { marks.current[i] = el; }} />
            ))}
          </ol>
        </div>

        {/* progress: which connection is lit */}
        <div className="container-x mt-[clamp(1.5rem,5svh,3rem)] flex items-center gap-5">
          <span className="mono-label w-[11ch] shrink-0 text-white/65 tabular-nums">
            {pad2(Math.max(1, active + 1))} / {pad2(n)}
          </span>
          <span aria-hidden className="relative block h-px flex-1 bg-white/15">
            <motion.span style={{ scaleX: bar }} className="absolute inset-0 origin-left bg-ice" />
          </span>
        </div>
      </div>
    </div>
  );
}

function Spoke({ id, d, i, n, p, pulse, last }: { id: string; d: string; i: number; n: number; p: MotionValue<number>; pulse: boolean; last: boolean }) {
  const draw = useTransform(p, [i / n, (i + 0.75) / n], [0, 1], { clamp: true });
  return (
    <g>
      <path d={d} fill="none" stroke="currentColor" strokeWidth={1} className="text-white/12" />
      <motion.path id={id} d={d} fill="none" strokeWidth={last ? 1.5 : 1} className={last ? "stroke-ice" : "stroke-white/70"} style={{ pathLength: draw }} />
      {pulse && (
        <circle r={3} className="fill-ice">
          <animateMotion dur="1.8s" repeatCount="indefinite" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines="0.45 0 0.2 1">
            <mpath href={`#${id}`} />
          </animateMotion>
        </circle>
      )}
    </g>
  );
}

function Row({
  l,
  i,
  n,
  p,
  markRef,
}: {
  l: { name: string; text: string };
  i: number;
  n: number;
  p: MotionValue<number>;
  markRef: (el: HTMLSpanElement | null) => void;
}) {
  const on = useTransform(p, [(i + 0.45) / n, (i + 0.8) / n], [0, 1], { clamp: true });
  const name = useTransform(on, [0, 1], [0.3, 1]);
  const text = useTransform(on, [0, 1], [0.2, 0.72]);
  const x = useTransform(on, [0, 1], [10, 0]);
  const last = i === n - 1;
  return (
    <li className="grid grid-cols-[2.5rem_1fr] items-center gap-x-4 border-t border-white/10 py-[clamp(0.55rem,1.7svh,1.05rem)] last:border-b">
      <span className="mono-label flex items-center gap-2 text-white/55">
        <span ref={markRef} aria-hidden className={cn("block size-[7px] rounded-full", last ? "bg-ice" : "bg-white/70")} />
        <span className="sr-only">Connection</span>
        {pad2(i + 1)}
      </span>
      <motion.div style={{ x }} className="grid gap-x-6 gap-y-0.5 xl:grid-cols-[minmax(9rem,13rem)_1fr] xl:items-baseline">
        <motion.span
          style={{ opacity: name }}
          className={cn(
            "text-[clamp(1.5rem,2.3vw,2.35rem)] leading-[1.05]",
            last ? "em-serif text-ice" : "font-display font-medium tracking-[-0.035em] text-white",
          )}
        >
          {l.name}
        </motion.span>
        {l.text && (
          <motion.span style={{ opacity: text }} className="text-[15px] leading-snug text-white">
            {l.text}
          </motion.span>
        )}
      </motion.div>
    </li>
  );
}

/** Phones, touch and reduced motion: the hub over a fully lit list joined by one rule. */
function CalmSystem({ hub, links }: { hub: { name: string; text: string }; links: { name: string; text: string }[] }) {
  return (
    <div className="container-x mt-[clamp(2.5rem,7svh,4rem)] max-md:mt-7">
      <Rise>
        <Hub hub={hub} still />
      </Rise>
      <ol aria-label="What the website connects to" className="relative mt-8 border-l border-white/20 pl-6 max-md:mt-5">
        {links.map((l, i) => (
          <li key={l.name} className="relative py-3.5 max-md:py-2">
            <span aria-hidden className={cn("absolute top-[1.45rem] max-md:top-[1.05rem] -left-[calc(1.5rem+4px)] size-[7px] rounded-full", i === links.length - 1 ? "bg-ice" : "bg-white/70")} />
            <Rise delay={0.04 * i}>
              <p className="mono-label text-white/55 max-md:hidden">{pad2(i + 1)}</p>
              <p className={cn("mt-1 max-md:mt-0 max-md:text-[1.35rem] text-[clamp(1.6rem,7vw,2.1rem)] leading-[1.05]", i === links.length - 1 ? "em-serif text-ice" : "font-display font-medium tracking-[-0.035em]")}>
                {l.name}
              </p>
              {l.text && <p className="mt-1.5 max-md:mt-0.5 max-md:leading-snug max-w-[30rem] text-[15px] leading-relaxed text-white/72">{l.text}</p>}
            </Rise>
          </li>
        ))}
      </ol>
    </div>
  );
}

