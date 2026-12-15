"use client";

import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { caseStudies, type CaseStat } from "@/lib/content";
import { dur, ease, inViewMargin } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useAudit } from "@/components/providers/audit-modal";
import { Button } from "@/components/ui/button";
import { Counter } from "@/components/ui/counter";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { SectionHead } from "@/components/ui/section-head";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * 05 Case studies as a horizontal slider: exactly one full-width case card in
 * view at a time, swipe/drag on touch and trackpads (native scroll-snap),
 * previous/next buttons and a "01 / 02" counter. Replaces the long pinned
 * vertical stories so the page stays calm and short.
 *
 * Each card: case label + sector, client, headline, short story, the meta
 * ledger, every real metric as a large counted number, and the two actions.
 * Client rule: a metric with `value: null` is never shown. Some values are
 * flagged `placeholder` in content.ts until the client confirms them.
 */
type CaseStudy = (typeof caseStudies)[number];
type Metric = { label: CaseStat["label"]; value: number; prefix: string; suffix: string; decimals: number };

/** Only the metrics the client has given us, in the fixed order. */
const metricsOf = (c: CaseStudy): Metric[] =>
  c.stats
    .filter((s): s is CaseStat & { value: number } => s.value !== null)
    .map((s) => ({ label: s.label, value: s.value, prefix: s.prefix ?? "", suffix: s.suffix ?? "", decimals: s.decimals ?? 0 }));

const isNavy = (c: CaseStudy) => c.theme === "cobalt";
const pad = (n: number) => String(n).padStart(2, "0");

export function Results() {
  const reduce = useSafeReducedMotion();

  return (
    <section id="results" className="relative scroll-mt-24 bg-mist py-[clamp(5rem,14svh,10rem)] max-md:pt-4 max-md:pb-12 text-ink">
      <div className="container-x">
        <SectionHead index="05" label="Case studies" note="Real numbers only" />
        <div className="mt-[clamp(2rem,6svh,4rem)] max-md:mt-7 grid gap-6 lg:grid-cols-12 lg:items-end">
          <LineReveal
            className="text-[clamp(2.25rem,min(4.6vw,8svh),5rem)] leading-[1.02] tracking-[-0.04em] lg:col-span-8"
            lines={["We focus on what", "matters most:", <span key="3" className="em-serif text-brand">business outcomes</span>]}
          />
          <motion.p
            className="max-w-[24rem] text-[17px] leading-relaxed max-md:text-[16px] text-slate lg:col-span-4 lg:justify-self-end"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: inViewMargin }}
            transition={{ duration: dur.md, ease: ease.out, delay: 0.2 }}
          >
            Real strategies. Real results.
          </motion.p>
        </div>

        <CaseSlider reduce={reduce} />
      </div>
    </section>
  );
}

function CaseSlider({ reduce }: { reduce: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const total = caseStudies.length;

  // which slide is in front: the one whose left edge is closest to the track's
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const slides = [...el.children] as HTMLElement[];
        let best = 0;
        let bestD = Infinity;
        slides.forEach((s, i) => {
          // slides are positioned relative to the track: measure from the first one
          const d = Math.abs(s.offsetLeft - slides[0].offsetLeft - el.scrollLeft);
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        });
        setActive(best);
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  const go = (i: number) => {
    const el = track.current;
    const slides = el ? ([...el.children] as HTMLElement[]) : [];
    const slide = slides[Math.max(0, Math.min(total - 1, i))];
    if (!el || !slide) return;
    el.scrollTo({ left: slide.offsetLeft - slides[0].offsetLeft, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <motion.div
      className="mt-[clamp(2.5rem,7svh,5rem)] max-md:mt-7"
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: inViewMargin }}
      transition={{ duration: dur.lg, ease: ease.out }}
    >
      <div
        ref={track}
        role="region"
        aria-roledescription="carousel"
        aria-label="Case studies"
        className="no-scrollbar relative flex snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain"
      >
        {caseStudies.map((c, i) => (
          <CaseSlide key={c.key} study={c} index={i} total={total} />
        ))}
      </div>

      {/* controls: counter + progress, previous / next */}
      <div className="mt-6 flex items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <span className="mono-label text-ink tabular-nums" aria-live="polite">
            {pad(active + 1)} <span className="text-slate">/ {pad(total)}</span>
          </span>
          <span className="flex gap-1.5" aria-hidden>
            {caseStudies.map((c, i) => (
              <span
                key={c.key}
                className={cn(
                  "h-[3px] rounded-full transition-[width,background-color] duration-500",
                  i === active ? "w-10 bg-brand" : "w-5 bg-line",
                )}
              />
            ))}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <SlideButton label="Previous case study" disabled={active === 0} onClick={() => go(active - 1)}>
            <ArrowLeft size={18} aria-hidden />
          </SlideButton>
          <SlideButton label="Next case study" disabled={active === total - 1} onClick={() => go(active + 1)}>
            <ArrowRight size={18} aria-hidden />
          </SlideButton>
        </div>
      </div>
    </motion.div>
  );
}

function SlideButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-12 place-items-center rounded-full border border-ink/20 text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-on-ink focus-visible:border-ink focus-visible:bg-ink focus-visible:text-on-ink disabled:pointer-events-none disabled:opacity-35"
    >
      {children}
    </button>
  );
}

function CaseSlide({ study, index, total }: { study: CaseStudy; index: number; total: number }) {
  const navy = isNavy(study);
  const metrics = metricsOf(study);
  const headline = study.headline.replace(/\.$/, "");

  return (
    <article
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}: ${study.client}`}
      data-surface={navy ? "dark" : undefined}
      className={cn(
        "relative w-full shrink-0 basis-full snap-start snap-always overflow-hidden rounded-[28px] p-[clamp(1.5rem,3.2vw,3rem)]",
        navy ? "bg-navy text-white" : "border border-line bg-surface text-ink",
      )}
    >
      <Backdrop navy={navy} />

      <div className="relative grid gap-[clamp(1.5rem,4svh,2.5rem)] max-md:gap-6 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <div className={cn("flex flex-wrap items-baseline gap-x-3 gap-y-1", navy ? "text-ice" : "text-slate")}>
            <span className={cn("mono-label", navy ? "text-white" : "text-ink")}>(Case {pad(index + 1)})</span>
            <span className="em-serif text-[clamp(1.05rem,1.6vw,1.35rem)] leading-tight">{study.sector}</span>
          </div>
          <h3 className="mt-3 text-[clamp(2rem,3.6vw,3.75rem)] leading-[0.98] tracking-[-0.04em]">{study.client}</h3>
          <p
            className={cn(
              "mt-3 max-w-[40rem] text-[clamp(1.05rem,1.3vw,1.25rem)] leading-snug",
              navy ? "text-white/85" : "text-slate",
            )}
          >
            {headline}: <span className={cn("font-medium", navy ? "text-ice" : "text-brand")}>{study.highlight}</span>.
          </p>
          <p className={cn("mt-3 max-w-[40rem] text-[15px] leading-relaxed", navy ? "text-white/75" : "text-slate")}>
            {study.text}
          </p>
        </div>

        {/* ledger: mono headers, hairline rows */}
        <dl className={cn("self-start border-b lg:col-span-5", navy ? "border-white/15" : "border-line")}>
          {study.meta.map((row) => (
            <div
              key={row.k}
              className={cn(
                "grid grid-cols-[minmax(7rem,38%)_1fr] items-baseline gap-4 border-t py-2.5",
                navy ? "border-white/15" : "border-line",
              )}
            >
              <dt className={cn("mono-label", navy ? "text-ice" : "text-slate")}>{row.k}</dt>
              <dd className="text-[15px] leading-snug font-medium">{row.v}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* the numbers (nulls never shown; some are flagged placeholders in content.ts) */}
      {metrics.length > 0 && (
        <dl
          className={cn(
            "relative mt-[clamp(1.75rem,5svh,3rem)] max-md:mt-6 grid grid-cols-2 border-t sm:grid-cols-3 lg:grid-cols-5",
            navy ? "border-white/15" : "border-line",
          )}
        >
          {metrics.map((m) => (
            <div key={m.label} className="pt-4 pr-4">
              <dt className={cn("mono-label", navy ? "text-ice" : "text-slate")}>{m.label}</dt>
              <dd className="mt-1 font-display text-[clamp(1.9rem,3vw,3.25rem)] leading-none whitespace-nowrap font-medium tracking-[-0.04em]">
                <StaticValue metric={m} />
              </dd>
            </div>
          ))}
        </dl>
      )}

      <div className="relative mt-[clamp(1.75rem,5svh,2.5rem)] max-md:mt-6">
        <StoryActions study={study} navy={navy} />
      </div>
    </article>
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
          : "radial-gradient(55% 65% at 100% 100%, rgba(167,227,242,0.45), transparent 70%)",
      }}
    />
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

function StaticValue({ metric: m }: { metric: Metric }) {
  // counts up once, using the stat's own prefix/suffix (e.g. "10 to " + 15 + "%");
  // the value itself is the client's real number
  return (
    <span className="block whitespace-nowrap">
      <Counter value={m.value} prefix={m.prefix} suffix={m.suffix} decimals={m.decimals} duration={2.2} />
    </span>
  );
}
