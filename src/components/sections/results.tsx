"use client";

import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { caseStudies } from "@/lib/content";
import { dur, ease, inViewMargin, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useAudit } from "@/components/providers/audit-modal";
import { Button } from "@/components/ui/button";
import { Counter } from "@/components/ui/counter";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { CaseFlightPath } from "@/components/visuals/case-flight-path";
import { CaseRings } from "@/components/visuals/case-rings";
import { Scramble } from "@/components/motion/scramble";

/**
 * 05 Case studies (v2). Editorial case panels (Exo Ape / Mandelo feel):
 * on large screens each panel is exactly one screen tall, pins under the
 * navbar, scales in as it arrives, and settles back as the next one slides
 * over it. ABC Cargo is a navy panel, Tesse a light ice panel.
 * Stats with `value: null` are waiting for the client and never render.
 */
type CaseStudy = (typeof caseStudies)[number];
type Tone = "navy" | "light";

// Stack only where a full panel fits comfortably (fold rule).
const STACK_QUERY = "(min-width: 1024px) and (min-height: 720px)";

function useStacking() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(STACK_QUERY);
    const update = () => setOn(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return on;
}

const toneOf = (s: CaseStudy): Tone => (s.theme === "cobalt" ? "navy" : "light");

export function Results() {
  const container = useRef<HTMLDivElement>(null);
  const stacking = useStacking();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: container, offset: ["start start", "end end"] });
  const n = caseStudies.length;

  return (
    <section id="results" className="relative scroll-mt-24 bg-mist pt-[clamp(5rem,14svh,10rem)] pb-[clamp(3rem,10svh,7rem)] text-ink">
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

      <div ref={container} className="container-x relative mt-[clamp(2.5rem,7svh,5rem)]">
        {caseStudies.map((c, i) => (
          <CaseSlot
            key={c.key}
            study={c}
            index={i}
            total={n}
            progress={scrollYProgress}
            stacking={stacking && !reduce}
            pinned={stacking}
          />
        ))}
      </div>
    </section>
  );
}

function CaseSlot({
  study,
  index,
  total,
  progress,
  stacking,
  pinned,
}: {
  study: CaseStudy;
  index: number;
  total: number;
  progress: MotionValue<number>;
  /** scroll-linked scaling (off for reduced motion) */
  stacking: boolean;
  /** sticky one-screen panels */
  pinned: boolean;
}) {
  // A zero-height marker at the panel's natural position: the sticky panel
  // itself can't be measured while it is pinned. It is also the anchor target.
  const marker = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: enter } = useScroll({ target: marker, offset: ["start end", "start start"] });
  const enterScale = useTransform(enter, [0, 0.88], [0.9, 1]);
  // signature reveal: the panel opens out of a circle growing from its bottom edge
  const radius = useTransform(enter, [0, 0.85], [18, 140]);
  const circle = useMotionTemplate`circle(${radius}% at 50% 100%)`;

  // Settles back as the panels after it slide over.
  const start = index / total;
  const later = total - 1 - index;
  const coverScale = useTransform(progress, [start, 1], [1, 1 - later * 0.06]);
  const dim = useTransform(progress, [start, 1], [0, later * 0.5]);

  return (
    <>
      <div ref={marker} id={`case-${study.key}`} aria-hidden className="h-0 scroll-mt-[88px]" />
      <div className={cn("mb-5 lg:mb-6", pinned && "sticky top-[88px] mb-0 pb-6 lg:mb-0")}>
        <motion.div
          style={stacking ? { scale: enterScale, clipPath: circle } : undefined}
          className="origin-bottom"
          // the fade runs in both modes: `stacking` only becomes true after mount
          initial={reduce ? false : { opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: inViewMargin }}
          transition={{ duration: dur.lg, ease: ease.out }}
        >
          <motion.article
            aria-label={`Case study: ${study.client}`}
            style={stacking ? { scale: coverScale } : undefined}
            className={cn(
              "relative w-full origin-top overflow-hidden rounded-[clamp(1.25rem,2.4vw,2rem)]",
              pinned && "h-[calc(100svh-7rem)]",
            )}
          >
            <CasePanel study={study} index={index} />
            {stacking && later > 0 && (
              <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-ink" />
            )}
          </motion.article>
        </motion.div>
      </div>
      {/* hold: the pinned panel stays fully readable for a while before the next one slides over */}
      {pinned && later > 0 && <div aria-hidden className="h-[45svh]" />}
    </>
  );
}

/* ---------------------------------- panel --------------------------------- */

function CasePanel({ study, index }: { study: CaseStudy; index: number }) {
  const { open } = useAudit();
  const tone = toneOf(study);
  const navy = tone === "navy";

  return (
    <div
      className={cn(
        "relative flex h-full flex-col",
        navy ? "bg-navy text-white" : "border border-line bg-white text-ink",
      )}
    >
      {/* atmosphere: plain gradients only (the panel scales, so no blur filters) */}
      {navy ? (
        <>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_80%_at_95%_0%,rgba(59,156,187,0.38),transparent_62%)]" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_60%_110%,rgba(31,95,166,0.45),transparent_65%)]" />
        </>
      ) : (
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_30%,rgba(167,227,242,0.45),transparent_65%)]" />
      )}

      <div className="relative grid min-h-0 flex-1 gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:gap-10 lg:p-[clamp(1.75rem,4svh,3rem)] xl:gap-16">
        {/* story */}
        <div className="flex min-h-0 flex-col lg:col-span-7">
          <div className={cn("flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[14px]", navy ? "text-ice" : "text-slate")}>
            <span className="font-display font-medium tabular-nums">Case 0{index + 1}</span>
            <span aria-hidden className={cn("h-px w-8 self-center", navy ? "bg-white/30" : "bg-line")} />
            <span className={navy ? "text-white/80" : "text-slate"}>{study.sector}</span>
          </div>

          <LineReveal
            as="h3"
            className="mt-[clamp(0.75rem,2.5svh,1.5rem)] text-[clamp(2rem,min(4vw,6.6svh),4.5rem)] leading-[0.98] tracking-[-0.04em]"
            lines={[study.client]}
          />

          <p
            className={cn(
              "mt-[clamp(0.75rem,2.5svh,1.5rem)] max-w-[38rem] text-[clamp(1.0625rem,min(1.45vw,2.6svh),1.375rem)] leading-snug",
              navy ? "text-white/90" : "text-ink",
            )}
          >
            {study.headline.replace(/\.$/, "")}:{" "}
            <span className={cn("font-medium", navy ? "text-ice" : "text-brand")}>{study.highlight}</span>.
          </p>

          <p
            className={cn(
              "mt-4 max-w-[36rem] text-[clamp(15px,2svh,17px)] leading-relaxed lg:[@media(max-height:780px)]:hidden",
              navy ? "text-white/75" : "text-slate",
            )}
          >
            {study.text}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3 lg:mt-auto lg:pt-6">
            <Button href="#" variant={navy ? "light" : "primary"} icon={<ArrowUpRight size={18} />}>
              View full case study
            </Button>
            <Button variant={navy ? "outline-light" : "outline"} onClick={() => open()}>
              Start a project like this
            </Button>
          </div>
        </div>

        {/* facts + visual */}
        <div className="flex min-h-0 flex-col gap-5 lg:col-span-5">
          <MetaGrid study={study} tone={tone} />
          <div className="flex min-h-[140px] flex-1 items-center justify-center">
            {navy ? (
              <CaseFlightPath className="max-w-[40rem]" />
            ) : (
              <CaseRings className="h-full max-h-[340px] min-h-[180px] w-auto max-w-full lg:min-h-[120px]" />
            )}
          </div>
        </div>
      </div>

      <StatsRow study={study} tone={tone} />
    </div>
  );
}

function MetaGrid({ study, tone }: { study: CaseStudy; tone: Tone }) {
  const navy = tone === "navy";
  const reduce = useReducedMotion();
  return (
    <dl
      className={cn(
        "relative grid shrink-0 grid-cols-2 overflow-hidden rounded-[20px] border",
        navy ? "border-white/15 bg-navy-2/70" : "border-line bg-mist/80",
      )}
    >
      {study.meta.map((m, i) => (
        <motion.div
          key={m.k}
          initial={reduce ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: inViewMargin }}
          transition={{ duration: dur.sm, ease: ease.out, delay: 0.1 + i * stagger.items }}
          className={cn(
            "p-4 sm:px-5 sm:py-4 lg:[@media(max-height:820px)]:py-3",
            i % 2 === 0 && (navy ? "border-r border-white/12" : "border-r border-line"),
            i < 2 && (navy ? "border-b border-white/12" : "border-b border-line"),
          )}
        >
          <dt className={cn("text-[13px]", navy ? "text-ice/90" : "text-slate")}>{m.k}</dt>
          <dd className="mt-1 text-[15px] leading-snug font-medium sm:text-[16px]">{m.v}</dd>
        </motion.div>
      ))}
    </dl>
  );
}

function StatsRow({ study, tone }: { study: CaseStudy; tone: Tone }) {
  const navy = tone === "navy";
  const stats = study.stats.filter((s): s is typeof s & { value: number } => s.value !== null);
  if (!stats.length) return null;
  const period = study.meta.find((m) => m.k === "Engagement" || m.k === "Duration")?.v;
  const border = navy ? "border-white/15" : "border-line";

  return (
    <div className={cn("relative shrink-0 overflow-hidden border-t", border)}>
      <div className="-mt-px -ml-px grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {/* row label (desktop): keeps both panels on the same five-column rhythm */}
        <div className={cn("hidden min-w-0 border-t border-l px-[clamp(1rem,1.6vw,1.75rem)] py-[clamp(0.75rem,2svh,1.4rem)] lg:block", border)}>
          <p className="font-display text-[clamp(1.4rem,min(2vw,3.6svh),2.25rem)] leading-tight font-medium tracking-[-0.03em]">
            Results
          </p>
          {period && <p className={cn("mt-1 text-[14px] leading-snug", navy ? "text-white/75" : "text-slate")}>{period}</p>}
        </div>
        {stats.map((s) => (
          <div
            key={s.label}
            className={cn("min-w-0 border-t border-l px-5 py-5 sm:px-7 lg:px-[clamp(1rem,1.6vw,1.75rem)] lg:py-[clamp(0.75rem,2svh,1.4rem)]", border)}
          >
            <Counter
              value={s.value}
              prefix={s.prefix ?? ""}
              suffix={s.suffix ?? ""}
              decimals={s.decimals ?? 0}
              className={cn(
                "block font-display text-[clamp(1.4rem,min(2vw,3.6svh),2.25rem)] leading-tight font-medium tracking-[-0.03em] whitespace-nowrap tabular-nums",
                navy ? "text-white" : "text-brand",
              )}
            />
            <p className={cn("mt-1 text-[14px] leading-snug", navy ? "text-white/75" : "text-slate")}>{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
