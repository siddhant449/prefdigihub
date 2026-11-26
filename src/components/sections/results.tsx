"use client";

import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { caseStudies } from "@/lib/content";
import { cn } from "@/lib/utils";
import { useAudit } from "@/components/providers/audit-modal";
import { Button } from "@/components/ui/button";
import { Counter } from "@/components/ui/counter";
import { SplitReveal } from "@/components/ui/split-reveal";
import { CaseFlightPath } from "@/components/visuals/case-flight-path";
import { CaseRings } from "@/components/visuals/case-rings";

type CaseStudy = (typeof caseStudies)[number];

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

export function Results() {
  const container = useRef<HTMLDivElement>(null);
  const stacking = useStacking();
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start start", "end end"],
  });
  const n = caseStudies.length;

  return (
    <section id="results" className="relative bg-ink pt-28 pb-16 sm:pt-36 lg:pb-0">
      <div className="container-x">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <p className="text-haze lg:col-span-3">Real strategies. Real results.</p>
          <SplitReveal
            as="h2"
            text="We focus on what matters most: business outcomes"
            className="text-[clamp(2rem,5vw,4.25rem)] lg:col-span-9"
          />
        </div>
      </div>

      <div ref={container} className="container-x relative mt-14 lg:mt-20">
        {caseStudies.map((c, i) => (
          <CaseSlot
            key={c.key}
            study={c}
            index={i}
            total={n}
            progress={scrollYProgress}
            stacking={stacking}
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
}: {
  study: CaseStudy;
  index: number;
  total: number;
  progress: MotionValue<number>;
  stacking: boolean;
}) {
  // Each panel shrinks and dims as the panels after it slide over.
  const start = index / total;
  const scale = useTransform(progress, [start, 1], [1, 1 - (total - 1 - index) * 0.06]);
  const dim = useTransform(progress, [start, 1], [0, (total - 1 - index) * 0.55]);

  // Desktop: every panel is exactly one screen tall (100svh minus the 76px
  // navbar and breathing room), pinned just under the navbar. Nothing inside
  // can overflow, so no panel is ever covered before it has been fully seen.
  return (
    <div className={cn("mb-6 lg:mb-0", stacking && "sticky top-[88px] pb-6")}>
      <motion.article
        style={stacking ? { scale } : undefined}
        className={cn(
          "relative w-full origin-top overflow-hidden rounded-[28px] lg:rounded-[36px]",
          stacking && "h-[calc(100svh-7rem)]",
        )}
      >
        {study.theme === "gold" ? <TessePanel study={study} /> : <AbcPanel study={study} />}
        {stacking && (
          <motion.div
            aria-hidden
            style={{ opacity: dim }}
            className="pointer-events-none absolute inset-0 bg-ink"
          />
        )}
      </motion.article>
    </div>
  );
}

// Shared panel frame: content grid takes the free height, stats sit at the bottom.
const PANEL = "relative flex h-full flex-col";
const BODY =
  "relative grid min-h-0 flex-1 gap-8 p-7 sm:p-10 lg:grid-cols-12 lg:gap-10 lg:p-10 xl:p-12 lg:[@media(max-height:820px)]:gap-6 lg:[@media(max-height:820px)]:p-7";
const LEFT = "flex min-h-0 flex-col lg:col-span-7";
const RIGHT = "flex min-h-0 flex-col gap-5 lg:col-span-5";
const TEXT =
  "mt-4 max-w-xl text-[17px] leading-relaxed lg:text-[clamp(15px,2svh,17px)] lg:[@media(max-height:760px)]:hidden";
const ACTIONS = "mt-7 flex flex-wrap items-center gap-3 lg:mt-auto lg:pt-6 lg:[@media(max-height:820px)]:pt-4";

/* -------------------------------- ABC Cargo ------------------------------- */

function AbcPanel({ study }: { study: CaseStudy }) {
  const { open } = useAudit();

  return (
    <div className={cn(PANEL, "bg-gradient-to-br from-cobalt-deep via-cobalt to-[#3d3dff] text-white")}>
      <div className="dot-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top_right,#000,transparent_70%)]" />
      <div className="pointer-events-none absolute -top-72 -right-72 size-[900px] rounded-full bg-[radial-gradient(closest-side,rgba(185,184,255,0.32),rgba(185,184,255,0.1)_50%,transparent)]" />

      <div className={BODY}>
        <div className={LEFT}>
          <p className="text-[15px] text-haze">{study.sector}</p>
          <h3 className="mt-3 text-[clamp(1.75rem,min(3.2vw,5svh),3.25rem)] leading-[0.95]">{study.client}</h3>
          <p className="mt-5 max-w-xl text-lg leading-snug text-white/90 lg:text-[clamp(16px,2.3svh,20px)]">
            {study.headline.replace(/\.$/, "")}: <span className="highlight">{study.highlight}</span>, built as one
            system.
          </p>
          <p className={cn(TEXT, "text-white/80")}>{study.text}</p>
          <div className={ACTIONS}>
            <Button href="#" variant="signal" icon={<ArrowUpRight size={18} />}>
              View full case study
            </Button>
            <Button variant="ghost" onClick={() => open()}>
              Start a project like this
            </Button>
          </div>
        </div>

        <div className={RIGHT}>
          <MetaGrid study={study} tone="cobalt" className="shrink-0" />
          {/* the route flexes into whatever height is left */}
          <div className="flex min-h-[120px] flex-1 items-center">
            <CaseFlightPath className="h-full" />
          </div>
        </div>
      </div>

      <StatsRow study={study} tone="cobalt" />
    </div>
  );
}

/* ---------------------------------- Tesse --------------------------------- */

function TessePanel({ study }: { study: CaseStudy }) {
  const { open } = useAudit();

  return (
    <div className={cn(PANEL, "bg-[#110f0a] text-[#f4ecdc]")}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,rgba(226,184,102,0.18),transparent_60%)]" />

      <div className={BODY}>
        <div className={LEFT}>
          <div className="flex flex-wrap gap-2 text-[15px]">
            <span className="rounded-full border border-[#E2B866]/60 px-3 py-1 text-[#E2B866]">Case study</span>
            <span className="rounded-full border border-white/15 px-3 py-1 text-white/75">{study.sector}</span>
          </div>
          <h3 className="mt-5 text-[clamp(1.6rem,min(2.7vw,4.4svh),2.9rem)] leading-[1.02]">
            {study.client}:
            <span className="mt-2 block text-[#E2B866]">{study.headline.replace(/\.$/, "")}.</span>
          </h3>
          <p className={cn(TEXT, "mt-5 text-white/80")}>{study.text}</p>
          <div className={ACTIONS}>
            <Button
              href="#"
              variant="signal"
              className="bg-[#E2B866] text-[#110f0a]"
              icon={<ArrowUpRight size={18} />}
            >
              View full case study
            </Button>
            <Button variant="ghost" className="border-[#E2B866]/40" onClick={() => open()}>
              Start a project like this
            </Button>
          </div>
        </div>

        <div className={RIGHT}>
          <MetaGrid study={study} tone="gold" className="shrink-0" />
          {/* rings scale to the height that is left, never past it */}
          <div className="relative flex min-h-[200px] flex-1 items-center justify-center lg:min-h-[140px]">
            <CaseRings className="h-full max-h-[340px] w-auto max-w-full" />
          </div>
        </div>
      </div>

      <StatsRow study={study} tone="gold" />
    </div>
  );
}

/* --------------------------------- shared --------------------------------- */

function MetaGrid({
  study,
  tone,
  className,
}: {
  study: CaseStudy;
  tone: "cobalt" | "gold";
  className?: string;
}) {
  const gold = tone === "gold";
  return (
    <dl
      className={cn(
        "relative grid grid-cols-2 overflow-hidden rounded-2xl border",
        gold ? "border-[#E2B866]/35 bg-[#110f0a]/85" : "border-white/25 bg-white/[0.08]",
        className,
      )}
    >
      {study.meta.map((m, i) => (
        <motion.div
          key={m.k}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          transition={{ duration: 0.7, delay: 0.1 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
          className={cn(
            "p-4 sm:p-5 lg:px-5 lg:py-4 lg:[@media(max-height:820px)]:py-3",
            i % 2 === 0 && (gold ? "border-r border-[#E2B866]/20" : "border-r border-white/15"),
            i < 2 && (gold ? "border-b border-[#E2B866]/20" : "border-b border-white/15"),
          )}
        >
          <dt className={cn("text-[14px]", gold ? "text-[#E2B866]/80" : "text-haze")}>{m.k}</dt>
          <dd className="mt-1.5 text-[16px] font-medium leading-snug">{m.v}</dd>
        </motion.div>
      ))}
    </dl>
  );
}

function StatsRow({ study, tone }: { study: CaseStudy; tone: "cobalt" | "gold" }) {
  const gold = tone === "gold";
  return (
    <div className={cn("relative shrink-0 overflow-hidden border-t", gold ? "border-[#E2B866]/20" : "border-white/20")}>
      <div className="-mt-px -ml-px grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
      {study.stats
        .filter((s): s is typeof s & { value: number } => s.value !== null)
        .map((s) => (
        <div
          key={s.label}
          className={cn(
            "min-w-0 border-t border-l px-5 py-5 sm:px-7 sm:py-6 lg:px-[clamp(0.9rem,1.4vw,1.5rem)] lg:py-[clamp(0.75rem,2svh,1.4rem)]",
            gold ? "border-[#E2B866]/20" : "border-white/20",
          )}
        >
          <Counter
            value={s.value}
            prefix={"prefix" in s ? s.prefix : ""}
            suffix={"suffix" in s ? s.suffix : ""}
            decimals={"decimals" in s ? s.decimals : 0}
            className={cn(
              "block font-display text-[clamp(1.2rem,min(1.65vw,3.2svh),1.85rem)] leading-tight font-semibold whitespace-nowrap tabular-nums",
              gold && "text-[#E2B866]",
            )}
          />
          <span className={cn("mt-1 block text-[14px] leading-snug", gold ? "text-white/75" : "text-white/80")}>{s.label}</span>
        </div>
      ))}
      </div>
    </div>
  );
}
