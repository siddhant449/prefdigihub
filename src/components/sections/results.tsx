"use client";

import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
  type Variants,
} from "motion/react";
import { useLenis } from "lenis/react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { caseStudies, type CaseStat } from "@/lib/content";
import { dur, ease, inViewMargin } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useAudit } from "@/components/providers/audit-modal";
import { Button } from "@/components/ui/button";
import { Counter } from "@/components/ui/counter";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { SectionHead } from "@/components/ui/section-head";
import { VelocitySkew } from "@/components/motion/scroll-fx";
import { useDarkZone } from "@/lib/page-theme";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * 05 Case studies as "big number" stories. Each case pins for a while and its
 * hero element is ONE giant number that rolls through the case's results as
 * you scroll (Ad spend, Impressions, CTR, Conversions, ROAS), with a rail of
 * metric labels showing where you are. ABC Cargo is a navy story (the page
 * turns navy around it), Tesse a light one.
 *
 * Client rule: a metric with `value: null` is waiting for the real number and
 * is skipped entirely. Tesse has a single metric, so it shows one static
 * number with no fake steps.
 *
 * Below lg, under 720px tall, or with reduced motion: unpinned panels with
 * every metric as a large row.
 */
type CaseStudy = (typeof caseStudies)[number];
type Metric = { label: CaseStat["label"]; value: number; text: string };

const PIN_QUERY = "(min-width: 1024px) and (min-height: 720px)";

function usePinnable() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(PIN_QUERY);
    const update = () => setOn(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return on;
}

const fmt = (s: CaseStat) =>
  (s.prefix ?? "") +
  (s.value ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: s.decimals ?? 0,
    maximumFractionDigits: s.decimals ?? 0,
  }) +
  (s.suffix ?? "");

/** Only the metrics the client has given us, in the fixed order. */
const metricsOf = (c: CaseStudy): Metric[] =>
  c.stats
    .filter((s): s is CaseStat & { value: number } => s.value !== null)
    .map((s) => ({ label: s.label, value: s.value, text: fmt(s) }));

const isNavy = (c: CaseStudy) => c.theme === "cobalt";

export function Results() {
  const pinnable = usePinnable();
  const reduce = useSafeReducedMotion();
  const pinned = pinnable && !reduce;

  return (
    <section
      id="results"
      className="relative scroll-mt-24 bg-mist pt-[clamp(5rem,14svh,10rem)] pb-[clamp(3rem,10svh,7rem)] text-ink"
    >
      <div className="container-x">
        <SectionHead index="05" label="Case studies" note="Real numbers only" />
        <div className="mt-[clamp(2rem,6svh,4rem)] grid gap-6 lg:grid-cols-12 lg:items-end">
          <LineReveal
            className="text-[clamp(2.25rem,min(4.6vw,8svh),5rem)] leading-[1.02] tracking-[-0.04em] lg:col-span-8"
            lines={["We focus on what", "matters most:", <span key="3" className="em-serif text-brand">business outcomes</span>]}
          />
          <motion.p
            className="max-w-[24rem] text-[17px] leading-relaxed text-slate lg:col-span-4 lg:justify-self-end"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: inViewMargin }}
            transition={{ duration: dur.md, ease: ease.out, delay: 0.2 }}
          >
            Real strategies. Real results.
          </motion.p>
        </div>

        <CaseIndex />
      </div>

      <div className="mt-[clamp(2.5rem,7svh,5rem)] space-y-[clamp(1.25rem,4svh,3rem)]">
        {caseStudies.map((c, i) =>
          pinned ? <PinnedStory key={c.key} study={c} index={i} /> : <FlatStory key={c.key} study={c} index={i} />,
        )}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * Giant hover-reveal index (Bulletproof): huge client names as ledger rows,
 * a card with the case's biggest real number follows the pointer.
 * ------------------------------------------------------------------------- */

const POWER3 = [0.215, 0.61, 0.355, 1] as const;
const metaOf = (c: CaseStudy, keys: string[]) => c.meta.find((m) => keys.includes(m.k))?.v ?? "";
/** the largest real figure in the case (never a null) */
const biggest = (c: CaseStudy): Metric | null =>
  metricsOf(c).reduce<Metric | null>((a, b) => (!a || b.value > a.value ? b : a), null);

function CaseIndex() {
  const reduce = useSafeReducedMotion();
  const area = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [fine, setFine] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const sync = () => setFine(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // the card trails the pointer (lerp) and leans with horizontal speed; runs only while shown
  const target = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (hover === null || !fine || reduce) return;
    const pos = { ...target.current };
    let raf = 0;
    const tick = () => {
      const dx = target.current.x - pos.x;
      pos.x += dx * 0.12;
      pos.y += (target.current.y - pos.y) * 0.12;
      const tilt = Math.max(-6, Math.min(6, dx * 0.05));
      if (card.current) card.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(${tilt}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hover, fine, reduce]);

  const onMove = (e: React.PointerEvent) => {
    const r = area.current?.getBoundingClientRect();
    if (!r) return;
    target.current = { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  // scrolling moves the list under a still pointer and fires no pointer events:
  // re-read what is under the pointer and close the card once it has left the rows
  useEffect(() => {
    if (!fine || reduce) return;
    const last = { x: -1, y: -1 };
    const onWindowMove = (e: PointerEvent) => {
      last.x = e.clientX;
      last.y = e.clientY;
    };
    const onScroll = () => {
      const el = area.current;
      if (!el || last.x < 0 || el.contains(document.activeElement)) return;
      const r = el.getBoundingClientRect();
      target.current = { x: last.x - r.left, y: last.y - r.top };
      const row = document.elementFromPoint(last.x, last.y)?.closest<HTMLElement>("[data-row]");
      setHover(row && el.contains(row) ? Number(row.dataset.row) : null);
    };
    window.addEventListener("pointermove", onWindowMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onWindowMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, [fine, reduce]);

  const shown = hover !== null ? caseStudies[hover] : null;
  const big = shown ? biggest(shown) : null;

  return (
    <div
      ref={area}
      className="relative mt-[clamp(2.5rem,7svh,5rem)]"
      onPointerMove={onMove}
      onPointerLeave={() => setHover(null)}
    >
      <div className="mono-label grid grid-cols-[3.5rem_minmax(0,1fr)_auto] gap-4 pb-3 text-slate lg:grid-cols-[3.5rem_minmax(0,1fr)_repeat(3,11rem)_2rem]">
        <span>No.</span>
        <span>Client</span>
        <span className="hidden lg:block">Sector</span>
        <span className="hidden lg:block">Market</span>
        <span className="hidden lg:block">Engagement</span>
        <span aria-hidden className="hidden lg:block" />
      </div>
      <ol className="border-b border-line">
        {caseStudies.map((c, i) => {
          return (
            <motion.li
              key={c.key}
              className="border-t border-line"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 1.2, ease: POWER3, delay: i * 0.1 }}
            >
              <a
                href={`#case-${c.key}`}
                data-cursor="View"
                data-row={i}
                onPointerEnter={() => setHover(i)}
                onFocus={(e) => {
                  // keyboard: park the card beside the focused row
                  const r = area.current?.getBoundingClientRect();
                  const row = e.currentTarget.getBoundingClientRect();
                  if (r) target.current = { x: r.width * 0.55, y: row.top - r.top + row.height / 2 };
                  setHover(i);
                }}
                onBlur={() => setHover(null)}
                className={cn(
                  "grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-4 py-[clamp(1rem,3svh,1.75rem)] text-slate transition-colors duration-500 hover:text-ink focus-visible:text-ink lg:grid-cols-[3.5rem_minmax(0,1fr)_repeat(3,11rem)_2rem]",
                  hover === i && "text-ink",
                )}
              >
                <span className="mono-label self-start pt-[0.9em] tabular-nums">({String(i + 1).padStart(2, "0")})</span>
                <span className="font-display text-[clamp(2.25rem,4.6vw,5.5rem)] leading-[0.95] font-medium tracking-[-0.045em] text-balance transition-transform duration-[800ms] ease-[cubic-bezier(0.19,1,0.22,1)] [a:hover>&]:translate-x-3 [a:focus-visible>&]:translate-x-3">
                  {c.client}
                </span>
                <span className="mono-label hidden lg:block">{metaOf(c, ["Industry"])}</span>
                <span className="mono-label hidden lg:block">{metaOf(c, ["Headquarters", "Market"])}</span>
                <span className="mono-label hidden lg:block">{metaOf(c, ["Engagement", "Duration"])}</span>
                <ArrowDownRight
                  size={22}
                  aria-hidden
                  className="justify-self-end transition-transform duration-[800ms] ease-[cubic-bezier(0.19,1,0.22,1)] [a:hover>&]:-rotate-45"
                />
              </a>
            </motion.li>
          );
        })}
      </ol>

      {/* the trailing card (fine pointers only; decorative, the numbers are in each story) */}
      {fine && !reduce && (
        <div aria-hidden className="pointer-events-none absolute top-0 left-0 z-20">
          <div ref={card} className="will-change-transform">
            <AnimatePresence>
              {shown && big && (
                <motion.div
                  key={shown.key}
                  className={cn(
                    "absolute -top-28 left-6 w-[19rem] overflow-hidden rounded-[22px] p-5 shadow-[0_30px_60px_-25px_rgba(6,22,63,0.45)]",
                    isNavy(shown) ? "bg-navy text-white" : "border border-line bg-surface text-ink",
                  )}
                  initial={{ opacity: 0, scale: 0.85, clipPath: "inset(40% 20% 40% 20% round 22px)" }}
                  animate={{ opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0% round 22px)" }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
                >
                  <p className={cn("mono-label", isNavy(shown) ? "text-ice" : "text-brand")}>{big.label}</p>
                  <p className="mt-2 font-display text-[3rem] leading-none font-medium tracking-[-0.045em] whitespace-nowrap">
                    {big.text}
                  </p>
                  <p className={cn("em-serif mt-4 text-[19px] leading-snug", isNavy(shown) ? "text-white/85" : "text-slate")}>
                    {shown.sector}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Pinned story (lg, tall enough, motion allowed)
 * ------------------------------------------------------------------------- */

const NO_REF = { current: null };

function PinnedStory({ study, index }: { study: CaseStudy; index: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const navy = isNavy(study);
  const metrics = metricsOf(study);
  const m = metrics.length;
  const multi = m > 1;
  const [active, setActive] = useState(0);

  // navy story: the whole page turns navy around it while it is pinned
  useDarkZone(navy ? stage : NO_REF);

  // pinned progress decides which metric the big number shows
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const i = Math.min(m - 1, Math.max(0, Math.floor(v * m)));
    setActive((a) => (a === i ? a : i));
  });

  // entry: the panel opens out of a circle growing from its bottom edge
  const { scrollYProgress: enter } = useScroll({ target: wrap, offset: ["start end", "start start"] });
  const radius = useTransform(enter, [0, 0.85], [16, 140]);
  const circle = useMotionTemplate`circle(${radius}% at 50% 100%)`;
  const scale = useTransform(enter, [0, 0.9], [0.92, 1]);

  const goTo = (i: number) => {
    const el = wrap.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    const y = top + ((i + 0.5) / m) * range;
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <div
      ref={wrap}
      id={`case-${study.key}`}
      className="relative scroll-mt-[76px]"
      // each metric gets ~70% of a screen of scroll; a single metric just holds briefly
      style={{ height: multi ? `${100 + m * 70}svh` : "130svh" }}
    >
      <div
        ref={stage}
        className="sticky top-[76px] h-[calc(100svh-76px)] px-[clamp(0.5rem,1vw,1rem)] pb-[clamp(0.5rem,1vw,1rem)]"
      >
        <motion.article
          aria-label={`Case study: ${study.client}`}
          data-surface={navy ? "dark" : undefined}
          style={{ clipPath: circle, scale }}
          className={cn(
            "relative flex h-full flex-col overflow-hidden rounded-[clamp(1.25rem,2.4vw,2rem)]",
            navy ? "bg-navy text-white" : "border border-line bg-surface text-ink",
          )}
        >
          <Backdrop navy={navy} />
          <div className="container-x relative flex h-full flex-col py-[clamp(1.25rem,4svh,3rem)]">
            <StoryHead study={study} index={index} navy={navy} />

            {/* the big number */}
            <div className="mt-auto grid items-end gap-x-8 gap-y-[clamp(0.75rem,2svh,1.25rem)] pt-[clamp(1rem,3svh,2rem)] xl:grid-cols-[minmax(0,1fr)_auto]">
              <div className="min-w-0">
                <MetricLabel label={metrics[active].label} navy={navy} />
                <VelocitySkew max={3}>
                  <div
                    aria-hidden
                    className="font-display text-[clamp(3.75rem,min(11vw,20svh),14rem)] leading-[0.9] font-medium tracking-[-0.05em]"
                  >
                    {multi ? <RollValue text={metrics[active].text} /> : <StaticValue metric={metrics[0]} />}
                  </div>
                </VelocitySkew>
                {/* the numbers for screen readers, all at once */}
                <ul className="sr-only">
                  {metrics.map((x) => (
                    <li key={x.label}>
                      {x.label}: {x.text}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col items-start gap-[clamp(0.75rem,2.4svh,1.5rem)] xl:items-end">
                {multi && (
                  <Rail metrics={metrics} progress={scrollYProgress} active={active} onPick={goTo} navy={navy} />
                )}
                <StoryActions study={study} navy={navy} />
              </div>
            </div>
          </div>
        </motion.article>
      </div>
    </div>
  );
}

function Backdrop({ navy }: { navy: boolean }) {
  // plain gradients only (no blur)
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{
        background: navy
          ? "radial-gradient(60% 70% at 100% 0%, rgba(31,95,166,0.55), transparent 70%), radial-gradient(45% 55% at 0% 100%, rgba(59,156,187,0.28), transparent 70%)"
          : "radial-gradient(55% 65% at 100% 100%, rgba(167,227,242,0.55), transparent 70%)",
      }}
    />
  );
}

function StoryHead({
  study,
  index,
  navy,
  compact,
}: {
  study: CaseStudy;
  index: number;
  navy: boolean;
  compact?: boolean;
}) {
  const headline = study.headline.replace(/\.$/, "");
  return (
    <div className="grid gap-[clamp(1rem,3svh,2rem)] lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-7">
        <div className={cn("flex flex-wrap items-baseline gap-x-3 gap-y-1", navy ? "text-ice" : "text-slate")}>
          <span className={cn("mono-label", navy ? "text-white" : "text-ink")}>(Case {String(index + 1).padStart(2, "0")})</span>
          <span className="em-serif text-[clamp(1.05rem,2.4svh,1.4rem)] leading-tight">{study.sector}</span>
        </div>
        <h3 className="mt-[clamp(0.5rem,1.8svh,1.25rem)] text-[clamp(2rem,min(3.6vw,6.4svh),4.25rem)] leading-[0.98] tracking-[-0.04em]">
          {study.client}
        </h3>
        <p
          className={cn(
            "mt-[clamp(0.5rem,1.8svh,1rem)] max-w-[40rem] text-[clamp(1rem,min(1.35vw,2.5svh),1.3rem)] leading-snug",
            navy ? "text-white/85" : "text-slate",
          )}
        >
          {headline}: <span className={cn("font-medium", navy ? "text-ice" : "text-brand")}>{study.highlight}</span>.
        </p>
        <p
          className={cn(
            "mt-3 max-w-[40rem] leading-relaxed",
            compact ? "text-[16px]" : "text-[15px] [@media(max-height:900px)]:hidden",
            navy ? "text-white/75" : "text-slate",
          )}
        >
          {study.text}
        </p>
      </div>
      {/* Signal-A ledger: mono headers, hairline rows */}
      <dl className={cn("self-start border-b lg:col-span-5", navy ? "border-white/15" : "border-line")}>
        {study.meta.map((row) => (
          <div
            key={row.k}
            className={cn(
              "grid grid-cols-[minmax(7rem,38%)_1fr] items-baseline gap-4 border-t py-[clamp(0.5rem,1.4svh,0.8rem)]",
              navy ? "border-white/15" : "border-line",
            )}
          >
            <dt className={cn("mono-label", navy ? "text-ice" : "text-slate")}>{row.k}</dt>
            <dd className="text-[15px] leading-snug font-medium">{row.v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function StoryActions({ study, navy }: { study: CaseStudy; navy: boolean }) {
  const { open } = useAudit();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button href="#" variant={navy ? "light" : "primary"} icon={<ArrowUpRight size={18} />}>
        View full case study
        <span className="sr-only">: {study.client}</span>
      </Button>
      <Button variant={navy ? "outline-light" : "outline"} onClick={() => open()}>
        Start a project like this
      </Button>
    </div>
  );
}

function MetricLabel({ label, navy }: { label: string; navy: boolean }) {
  return (
    <div className="mono-label relative mb-[clamp(0.25rem,1svh,0.75rem)] h-[1.6em] overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.p
          key={label}
          className={cn("flex items-center gap-2", navy ? "text-ice" : "text-brand")}
          initial={{ y: "100%" }}
          animate={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.5, ease: ease.out }}
        >
          <span aria-hidden className={cn("size-2 rounded-full", navy ? "bg-ice" : "bg-brand")} />
          {label}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

/* Slot-machine roll: the old value's characters lift out, the new ones rise in, staggered. */
const rollParent: Variants = { hidden: {}, show: {}, gone: {} };
const rollChar: Variants = {
  hidden: { y: "105%" },
  show: (i: number) => ({ y: "0%", transition: { duration: 0.75, ease: ease.out, delay: i * 0.035 } }),
  gone: (i: number) => ({ y: "-105%", transition: { duration: 0.45, ease: ease.inOut, delay: i * 0.02 } }),
};

function RollValue({ text }: { text: string }) {
  return (
    <span className="relative block overflow-hidden pb-[0.06em] whitespace-nowrap">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={text} className="flex" variants={rollParent} initial="hidden" animate="show" exit="gone">
          {[...text].map((ch, i) => (
            <motion.span key={i} custom={i} variants={rollChar} className="inline-block whitespace-pre">
              {ch}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function StaticValue({ metric }: { metric: Metric }) {
  // counts up once; the value itself is the client's real number
  const start = metric.text.search(/\d/);
  const prefix = metric.text.slice(0, start);
  const suffix = metric.text.slice(start).replace(/^[\d,.]+/, "");
  return (
    <span className="block whitespace-nowrap">
      <Counter value={metric.value} prefix={prefix} suffix={suffix} duration={2.4} />
    </span>
  );
}

function Rail({
  metrics,
  progress,
  active,
  onPick,
  navy,
}: {
  metrics: Metric[];
  progress: MotionValue<number>;
  active: number;
  onPick: (i: number) => void;
  navy: boolean;
}) {
  return (
    <ol className="flex flex-wrap gap-x-1 gap-y-2 xl:justify-end" aria-label="Results in this case">
      {metrics.map((x, i) => (
        <RailItem
          key={x.label}
          i={i}
          n={metrics.length}
          label={x.label}
          progress={progress}
          on={i === active}
          onPick={onPick}
          navy={navy}
        />
      ))}
    </ol>
  );
}

function RailItem({
  i,
  n,
  label,
  progress,
  on,
  onPick,
  navy,
}: {
  i: number;
  n: number;
  label: string;
  progress: MotionValue<number>;
  on: boolean;
  onPick: (i: number) => void;
  navy: boolean;
}) {
  const fill = useTransform(progress, (v) => Math.min(1, Math.max(0, v * n - i)));
  return (
    <li>
      <button
        type="button"
        onClick={() => onPick(i)}
        aria-current={on ? "true" : undefined}
        className={cn(
          "mono-label flex w-[7.5rem] flex-col gap-2 rounded-lg px-2 py-1.5 text-left transition-colors duration-300",
          navy
            ? on
              ? "text-white"
              : "text-white/70 hover:text-white focus-visible:text-white"
            : on
              ? "text-ink"
              : "text-slate hover:text-ink focus-visible:text-ink",
        )}
      >
        <span className={cn("block h-[3px] w-full overflow-hidden rounded-full", navy ? "bg-white/15" : "bg-line")}>
          <motion.span
            className={cn("block h-full origin-left rounded-full", navy ? "bg-ice" : "bg-brand")}
            style={{ scaleX: fill }}
          />
        </span>
        {label}
      </button>
    </li>
  );
}

/* ---------------------------------------------------------------------------
 * Flat story (mobile, short screens, reduced motion): every metric as a row
 * ------------------------------------------------------------------------- */

function FlatStory({ study, index }: { study: CaseStudy; index: number }) {
  const reduce = useSafeReducedMotion();
  const navy = isNavy(study);
  const metrics = metricsOf(study);
  return (
    <div id={`case-${study.key}`} className="scroll-mt-24 px-[clamp(0.5rem,1vw,1rem)]">
      <motion.article
        aria-label={`Case study: ${study.client}`}
        data-surface={navy ? "dark" : undefined}
        className={cn(
          "relative overflow-hidden rounded-[clamp(1.25rem,2.4vw,2rem)]",
          navy ? "bg-navy text-white" : "border border-line bg-surface text-ink",
        )}
        initial={reduce ? false : { opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: inViewMargin }}
        transition={{ duration: dur.lg, ease: ease.out }}
      >
        <Backdrop navy={navy} />
        <div className="container-x relative py-[clamp(1.75rem,5vw,3.5rem)]">
          <StoryHead study={study} index={index} navy={navy} compact />
          <ul className={cn("mt-8 grid border-t sm:grid-cols-2", navy ? "border-white/15" : "border-line")}>
            {metrics.map((x) => (
              <li key={x.label} className={cn("border-b py-5 sm:odd:pr-6", navy ? "border-white/15" : "border-line")}>
                <p className={cn("mono-label", navy ? "text-ice" : "text-brand")}>{x.label}</p>
                <p className="mt-1 font-display text-[clamp(2.75rem,11vw,5rem)] leading-none font-medium tracking-[-0.04em] whitespace-nowrap">
                  {x.text}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <StoryActions study={study} navy={navy} />
          </div>
        </div>
      </motion.article>
    </div>
  );
}
