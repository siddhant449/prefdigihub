"use client";

import {
  animate,
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { dur, ease, inViewMargin, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { CompareSerp } from "@/components/visuals/compare-serp";
import { CompareAi } from "@/components/visuals/compare-ai";
import { CompareDashboard } from "@/components/visuals/compare-dashboard";
import { Scramble } from "@/components/motion/scramble";
import { ClipReveal } from "@/components/motion/scroll-fx";

/**
 * 06 Comparison (v2). Light editorial section: a numbered tab index on the
 * left auto-advances (a brand line fills under the active row) and the live
 * mock on the right swaps with a soft rise. Pauses on hover, focus, off
 * screen and for reduced motion.
 */
const DURATION = 6;

const TABS = [
  {
    key: "organic",
    title: "Traditional organic search",
    text: "Live Google search results showing actual rankings and SERP visibility.",
    Panel: CompareSerp,
  },
  {
    key: "ai",
    title: "AI search visibility",
    text: "How a brand appears in AI-generated answers across Google AI Mode, ChatGPT, Gemini and Perplexity.",
    Panel: CompareAi,
  },
  {
    key: "data",
    title: "Multi-platform analytics",
    text: "Measurable data on rankings, mentions and performance across traditional and AI search.",
    Panel: CompareDashboard,
  },
] as const;

export function Comparison() {
  const section = useRef<HTMLElement>(null);
  const inView = useInView(section, { margin: "-20% 0px -20% 0px" });
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const progress = useMotionValue(0);

  const running = inView && !hovered && !reduce;

  // Auto-advance: the active row's line fills over DURATION, then moves on.
  useEffect(() => {
    if (!running) return;
    const remaining = DURATION * (1 - progress.get());
    const c = animate(progress, 1, {
      duration: remaining,
      ease: "linear",
      onComplete: () => {
        progress.set(0);
        setActive((a) => (a + 1) % TABS.length);
      },
    });
    return () => c.stop();
  }, [running, active, progress]);

  const select = (i: number) => {
    progress.set(0);
    setActive(i);
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const j = (i + dir + TABS.length) % TABS.length;
    select(j);
    document.getElementById(`tab-${TABS[j].key}`)?.focus();
  };

  const { Panel } = TABS[active];

  return (
    <section
      ref={section}
      id="comparison"
      className="relative scroll-mt-24 bg-mist py-[clamp(5rem,14svh,10rem)] text-ink"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
    >
      <div className="container-x">
        {/* header */}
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
              <Scramble text="06" trigger="view" duration={700} />
            </motion.span>
            <LineReveal
              className="mt-5 text-[clamp(2.25rem,min(4.6vw,8svh),5rem)] leading-[1.02] tracking-[-0.04em]"
              lines={[
                "See the difference:",
                "traditional search vs.",
                <span key="3" className="text-brand">
                  AI search visibility
                </span>,
              ]}
            />
          </div>
          <motion.p
            className="max-w-[26rem] text-[17px] leading-relaxed text-slate lg:col-span-4 lg:justify-self-end"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: inViewMargin }}
            transition={{ duration: dur.md, ease: ease.out, delay: 0.2 }}
          >
            Real examples across Google Search, Google AI Mode, ChatGPT, Gemini and Perplexity, showing where your
            brand appears, how it is discovered, and the data behind that visibility.
          </motion.p>
        </div>

        <div className="mt-[clamp(2.5rem,7svh,5rem)] grid gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-16">
          {/* index */}
          <div
            role="tablist"
            aria-label="Search visibility examples"
            aria-orientation="vertical"
            className="border-b border-line lg:col-span-4"
          >
            {TABS.map((t, i) => (
              <motion.div
                key={t.key}
                initial={reduce ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: inViewMargin }}
                transition={{ duration: dur.md, ease: ease.out, delay: i * stagger.items }}
              >
                <TabButton
                  id={t.key}
                  index={i}
                  title={t.title}
                  text={t.text}
                  active={i === active}
                  progress={progress}
                  onSelect={() => select(i)}
                  onKeyDown={(e) => onKey(e, i)}
                />
              </motion.div>
            ))}
          </div>

          {/* live mock */}
          <div className="relative min-w-0 lg:col-span-8">
            <div className="mb-3 flex items-center justify-between gap-4 text-[13px] text-slate">
              <span className="font-display font-medium tabular-nums text-ink">
                0{active + 1} <span className="text-slate">/ 0{TABS.length}</span>
              </span>
              <span>Illustrative example</span>
            </div>
            <ClipReveal radius={28} inset={6} zoom={1.04}>
            <div className="rounded-[clamp(1.25rem,2.4vw,2rem)] border border-line bg-white/60 p-2 sm:p-3">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={TABS[active].key}
                  role="tabpanel"
                  id={`panel-${TABS[active].key}`}
                  aria-labelledby={`tab-${TABS[active].key}`}
                  // next demo wipes up into place, the last one lifts away
                  initial={reduce ? false : { y: 30, clipPath: "inset(100% 0% 0% 0%)" }}
                  animate={{ y: 0, clipPath: "inset(0% 0% 0% 0%)" }}
                  exit={reduce ? undefined : { y: -20, clipPath: "inset(0% 0% 100% 0%)", transition: { duration: 0.35, ease: ease.inOut } }}
                  transition={{ duration: 0.7, ease: ease.out }}
                >
                  <Panel />
                </motion.div>
              </AnimatePresence>
            </div>
            </ClipReveal>
          </div>
        </div>

        <LineReveal
          as="p"
          className="mt-[clamp(3rem,9svh,6rem)] font-display text-[clamp(1.375rem,2vw,2rem)] leading-tight font-medium tracking-[-0.02em]"
          lines={[
            <>
              Real search experiences. Real visibility. <span className="text-brand">Measurable results.</span>
            </>,
          ]}
        />
      </div>
    </section>
  );
}

function TabButton({
  id,
  index,
  title,
  text,
  active,
  progress,
  onSelect,
  onKeyDown,
}: {
  id: string;
  index: number;
  title: string;
  text: string;
  active: boolean;
  progress: MotionValue<number>;
  onSelect: () => void;
  onKeyDown: (e: KeyboardEvent) => void;
}) {
  return (
    <button
      role="tab"
      type="button"
      id={`tab-${id}`}
      aria-selected={active}
      aria-controls={`panel-${id}`}
      tabIndex={active ? 0 : -1}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={cn(
        "relative grid w-full grid-cols-[2.75rem_1fr] gap-x-3 border-t border-line py-[clamp(1rem,2.6svh,1.5rem)] text-left transition-colors duration-500 focus-visible:outline-offset-4",
        active ? "text-ink" : "text-slate hover:text-ink focus-visible:text-ink",
      )}
    >
      <span className={cn("pt-1 font-display text-[15px] tabular-nums transition-colors duration-500", active && "text-brand")}>
        0{index + 1}
      </span>
      <span className="font-display text-[clamp(1.25rem,1.6vw,1.6rem)] leading-tight font-medium tracking-[-0.02em]">
        {title}
      </span>
      <span
        className={cn(
          "col-start-2 grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
          active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <span className="overflow-hidden">
          <span className="block pt-2 text-[15px] leading-relaxed text-slate">{text}</span>
        </span>
      </span>
      {/* progress line over the row's top hairline */}
      <span aria-hidden className="absolute inset-x-0 -top-px h-[2px] overflow-hidden">
        {active && <motion.span className="block h-full origin-left bg-brand" style={{ scaleX: progress }} />}
      </span>
    </button>
  );
}
