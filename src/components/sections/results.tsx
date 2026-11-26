"use client";

import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useReducedMotion,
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
import { Scramble } from "@/components/motion/scramble";
import { VelocitySkew } from "@/components/motion/scroll-fx";
import { useDarkZone } from "@/lib/page-theme";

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
  const reduce = useReducedMotion();
  const pinned = pinnable && !reduce;

  return (
    <section
      id="results"
      className="relative scroll-mt-24 bg-mist pt-[clamp(5rem,14svh,10rem)] pb-[clamp(3rem,10svh,7rem)] text-ink"
    >
      <div className="container-x">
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
              <Scramble text="05" trigger="view" duration={700} />
            </motion.span>
            <LineReveal
              className="mt-5 text-[clamp(2.25rem,min(4.6vw,8svh),5rem)] leading-[1.02] tracking-[-0.04em]"
              lines={["We focus on what", "matters most:", <span key="3" className="text-brand">business outcomes</span>]}
            />
          </div>

          {/* editorial index of the work below */}
          <motion.div
            className="lg:col-span-4 lg:justify-self-end"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: inViewMargin }}
            transition={{ duration: dur.md, ease: ease.out, delay: 0.2 }}
          >
            <p className="text-[17px] leading-relaxed text-slate">Real strategies. Real results.</p>
            <ol className="mt-4 w-full border-b border-line sm:w-[26rem]">
              {caseStudies.map((c, i) => (
                <li key={c.key} className="border-t border-line">
                  <a
                    href={`#case-${c.key}`}
                    className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-2 py-3 text-[15px] font-medium text-ink transition-colors duration-300 hover:text-brand focus-visible:text-brand"
                  >
                    <span className="font-display font-normal text-slate tabular-nums">0{i + 1}</span>
                    <span>{c.client}</span>
                    <ArrowDownRight size={16} aria-hidden />
                  </a>
                </li>
              ))}
            </ol>
          </motion.div>
        </div>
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
            navy ? "bg-navy text-white" : "border border-line bg-white text-ink",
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
        <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px]", navy ? "text-ice" : "text-slate")}>
          <span className="font-semibold">Case {String(index + 1).padStart(2, "0")}</span>
          <span aria-hidden className={cn("h-px w-8", navy ? "bg-white/30" : "bg-line")} />
          <span>{study.sector}</span>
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
      <dl
        className={cn(
          "grid grid-cols-2 self-start overflow-hidden rounded-2xl border lg:col-span-5",
          navy ? "border-white/15 bg-white/[0.04]" : "border-line bg-mist/60",
        )}
      >
        {study.meta.map((row, i) => (
          <div
            key={row.k}
            className={cn(
              "px-4 py-[clamp(0.6rem,1.6svh,0.9rem)]",
              i % 2 === 0 && (navy ? "border-r border-white/15" : "border-r border-line"),
              i < 2 && (navy ? "border-b border-white/15" : "border-b border-line"),
            )}
          >
            <dt className={cn("text-[13px]", navy ? "text-ice" : "text-slate")}>{row.k}</dt>
            <dd className="mt-0.5 text-[15px] leading-snug font-medium">{row.v}</dd>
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
    <div className="relative mb-[clamp(0.25rem,1svh,0.75rem)] h-[1.6em] overflow-hidden text-[clamp(15px,2.2svh,18px)] font-medium">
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
          "flex w-[7.25rem] flex-col gap-2 rounded-lg px-2 py-1.5 text-left text-[14px] font-medium transition-colors duration-300",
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
  const reduce = useReducedMotion();
  const navy = isNavy(study);
  const metrics = metricsOf(study);
  return (
    <div id={`case-${study.key}`} className="scroll-mt-24 px-[clamp(0.5rem,1vw,1rem)]">
      <motion.article
        aria-label={`Case study: ${study.client}`}
        data-surface={navy ? "dark" : undefined}
        className={cn(
          "relative overflow-hidden rounded-[clamp(1.25rem,2.4vw,2rem)]",
          navy ? "bg-navy text-white" : "border border-line bg-white text-ink",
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
                <p className={cn("text-[15px] font-medium", navy ? "text-ice" : "text-brand")}>{x.label}</p>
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
