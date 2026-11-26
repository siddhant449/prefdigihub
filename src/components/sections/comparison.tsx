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
import { useEffect, useRef, useState } from "react";
import { cn, easeOutExpo } from "@/lib/utils";
import { SplitReveal } from "@/components/ui/split-reveal";
import { CompareSerp } from "@/components/visuals/compare-serp";
import { CompareAi } from "@/components/visuals/compare-ai";
import { CompareDashboard } from "@/components/visuals/compare-dashboard";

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
    text: "How a brand appears in AI-generated answers across Google AI Mode, ChatGPT, Gemini & Perplexity.",
    Panel: CompareAi,
  },
  {
    key: "data",
    title: "Multi-platform analytics",
    text: "Measurable data on rankings, mentions & performance across traditional and AI search.",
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

  // Auto-advance: the active tab's bar fills over DURATION, then moves on.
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

  const { Panel } = TABS[active];

  return (
    <section
      ref={section}
      id="comparison"
      className="relative overflow-hidden bg-paper py-28 text-ink sm:py-36"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
    >
      <div className="dot-grid-ink pointer-events-none absolute inset-0 [mask-image:linear-gradient(180deg,#000,transparent_45%)]" />
      <div className="container-x relative">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <SplitReveal
            as="h2"
            text="See the difference: traditional search vs. AI search visibility"
            className="text-[clamp(1.9rem,4.4vw,3.75rem)] lg:col-span-8"
          />
          <p className="max-w-md text-ink/65 lg:col-span-4">
            Real examples across Google Search, Google AI Mode, ChatGPT, Gemini, and Perplexity, showing where your
            brand appears, how it is discovered, and the data behind that visibility.
          </p>
        </div>

        <div className="mt-14 grid gap-8 lg:mt-20 lg:grid-cols-12">
          <div role="tablist" aria-label="Search visibility examples" className="flex flex-col gap-2 lg:col-span-4">
            {TABS.map((t, i) => (
              <TabButton
                key={t.key}
                title={t.title}
                text={t.text}
                active={i === active}
                progress={progress}
                onSelect={() => select(i)}
                id={t.key}
              />
            ))}
          </div>

          <div className="relative lg:col-span-8">
            <p className="mb-3 text-right text-[14px] text-ink/70">Illustrative example</p>
            <AnimatePresence mode="wait">
              <motion.div
                key={TABS[active].key}
                role="tabpanel"
                id={`panel-${TABS[active].key}`}
                aria-labelledby={`tab-${TABS[active].key}`}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.55, ease: easeOutExpo }}
              >
                <Panel />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <p className="mt-16 font-display text-[clamp(1.1rem,2vw,1.6rem)] font-semibold lg:mt-24">
          Real search experiences. Real visibility. Measurable results.
        </p>
      </div>
    </section>
  );
}

function TabButton({
  id,
  title,
  text,
  active,
  progress,
  onSelect,
}: {
  id: string;
  title: string;
  text: string;
  active: boolean;
  progress: MotionValue<number>;
  onSelect: () => void;
}) {
  return (
    <button
      role="tab"
      id={`tab-${id}`}
      aria-selected={active}
      aria-controls={`panel-${id}`}
      onClick={onSelect}
      className={cn(
        "group relative overflow-hidden rounded-2xl border p-5 text-left transition-colors duration-500",
        active ? "border-ink bg-ink text-white" : "border-ink/10 bg-white/50 hover:border-ink/30 hover:bg-white",
      )}
    >
      <span className="block font-display text-base font-semibold sm:text-lg">{title}</span>
      <span
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-500",
          active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <span className="overflow-hidden">
          <span className="block pt-2 text-[15px] text-white/75">{text}</span>
        </span>
      </span>
      <span className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10" aria-hidden>
        {active && (
          <motion.span className="block h-full origin-left bg-signal" style={{ scaleX: progress }} />
        )}
      </span>
    </button>
  );
}
