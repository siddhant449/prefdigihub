"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { aiPillars, askAi } from "@/lib/content";
import { dur, ease, inViewMargin } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useAudit } from "@/components/providers/audit-modal";
import { Button } from "@/components/ui/button";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { WordReveal } from "@/components/ui/text/word-reveal";
import { AiChatDemo } from "@/components/visuals/ai-chat-demo";
import { Scramble } from "@/components/motion/scramble";
import { useDarkZone } from "@/lib/page-theme";

const DWELL_MS = 2600;

/**
 * 03 AI search. A navy frame (the page turns navy around it). Left: the
 * argument, the ask-an-AI links and six pillar chips. Right: a sticky AI
 * assistant that re-asks and re-answers for the active pillar and then shows
 * that pillar at work. Pillars advance on their own after each answer while
 * on screen, and hand over to the visitor on hover, focus or click.
 */
export function AiSearch() {
  const { open } = useAudit();
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const [doneFor, setDoneFor] = useState(-1);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px -20% 0px" });
  const auto = !held && !reduce && inView;
  const dwell = auto && doneFor === active;

  useDarkZone(ref);

  // after an answer finishes, wait a beat and move to the next pillar
  useEffect(() => {
    if (!dwell) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % aiPillars.length), DWELL_MS);
    return () => clearTimeout(t);
  }, [dwell]);

  const onDone = useCallback(() => setDoneFor(active), [active]);

  const fadeUp = (delay = 0) => ({
    initial: reduce ? false : ({ opacity: 0, y: 24 } as const),
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: inViewMargin },
    transition: { duration: dur.md, ease: ease.out, delay },
  });

  return (
    <section ref={ref} id="ai" className="relative px-[clamp(0.5rem,1vw,1rem)] py-[clamp(0.5rem,1vw,1rem)]">
      <div
        data-surface="dark"
        className="relative rounded-[clamp(1.25rem,2.4vw,2rem)] bg-navy text-white"
        style={{
          // static light, no filters: blue bloom top right, teal pool bottom left
          backgroundImage:
            "radial-gradient(ellipse 70% 55% at 88% 0%, rgba(31,95,166,0.75), transparent 70%), radial-gradient(ellipse 55% 45% at 0% 100%, rgba(59,156,187,0.28), transparent 70%)",
        }}
      >
        <div className="container-x py-[clamp(4rem,12svh,9rem)]">
          <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-12 xl:gap-20">
            {/* ---------------- argument + pillars ---------------- */}
            <div>
              <motion.span
                aria-hidden
                className="numeral numeral-light block text-[clamp(1.75rem,3vw,3rem)] leading-none"
                {...fadeUp()}
              >
                <Scramble text="03" trigger="view" duration={700} />
              </motion.span>
              <LineReveal
                lines={["AI search is changing", "how people find", <span key="3" className="text-ice">businesses.</span>]}
                className="mt-[clamp(1.5rem,4svh,2.5rem)] text-[clamp(2.25rem,min(4.6vw,8svh),5rem)] leading-[1] tracking-[-0.04em] text-white"
              />
              <motion.p className="mt-7 max-w-[44ch] text-[17px] leading-relaxed text-white/80 sm:text-lg" {...fadeUp(0.15)}>
                People discover brands through search engines, AI platforms, real content, social media and review
                websites. Your digital presence needs to make sense across every one of these experiences.
              </motion.p>

              <motion.div className="mt-9 flex flex-col items-start gap-7" {...fadeUp(0.25)}>
                <Button variant="light" onClick={() => open("AI Search Visibility")} icon={<ArrowUpRight size={18} />}>
                  Build my search visibility
                </Button>

                {/* proof in one click: ask the assistants themselves */}
                <div>
                  <p className="text-[15px] text-white/75">Or ask an AI about us</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {askAi.engines.map((e) => (
                      <li key={e.name}>
                        <a
                          href={e.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Ask ${e.name} about Pref Digi Hub (opens in a new tab)`}
                          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.06] py-2 pr-3 pl-3.5 text-[15px] font-medium text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-ink focus-visible:border-white focus-visible:bg-white focus-visible:text-ink"
                        >
                          <span aria-hidden className="size-2 rounded-full" style={{ background: e.dot }} />
                          {e.name}
                          <ArrowUpRight size={15} aria-hidden className="opacity-60" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>

              {/* six pillars as chips: each one changes what the assistant shows */}
              <motion.div className="mt-12" {...fadeUp(0.3)}>
                <p className="text-[13px] font-medium tracking-[0.12em] text-ice uppercase">Six pillars of AI visibility</p>
                <div
                  role="tablist"
                  aria-label="Pillars of AI visibility"
                  className="mt-4 grid grid-cols-2 gap-2"
                  onPointerEnter={() => setHeld(true)}
                  onPointerLeave={() => setHeld(false)}
                >
                  {aiPillars.map((p, i) => {
                    const on = i === active;
                    return (
                      <button
                        key={p.title}
                        type="button"
                        role="tab"
                        aria-selected={on}
                        aria-controls="ai-chat"
                        onPointerEnter={() => setActive(i)}
                        onClick={() => setActive(i)}
                        onFocus={() => {
                          setActive(i);
                          setHeld(true);
                        }}
                        onBlur={() => setHeld(false)}
                        className={cn(
                          "relative flex items-center gap-3 overflow-hidden rounded-2xl border px-3.5 py-3 text-left transition-colors duration-300",
                          on
                            ? "border-white bg-white text-ink"
                            : "border-white/20 bg-white/[0.04] text-white hover:border-white/60 hover:bg-white/10 focus-visible:border-white focus-visible:bg-white/10",
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn("font-display text-[13px] font-semibold tabular-nums", on ? "text-brand" : "text-ice")}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="font-display text-[15px] leading-tight font-medium sm:text-[16px]">{p.title}</span>
                        {/* countdown to the next pillar while it plays on its own */}
                        {on && dwell && (
                          <motion.span
                            key={`bar-${active}`}
                            aria-hidden
                            className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-brand"
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: DWELL_MS / 1000, ease: "linear" }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4 min-h-[3.25rem]" aria-live="polite">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.p
                      key={active}
                      className="max-w-[44ch] text-[16px] leading-relaxed text-white/80"
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.3 }}
                    >
                      <span className="font-semibold text-white">{aiPillars[active].title}:</span> {aiPillars[active].text}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>

            {/* ---------------- sticky assistant ---------------- */}
            <motion.div
              id="ai-chat"
              className="relative lg:sticky lg:top-[calc(76px+clamp(0.75rem,3svh,2rem))]"
              onPointerEnter={() => setHeld(true)}
              onPointerLeave={() => setHeld(false)}
              initial={reduce ? false : { opacity: 0, y: 60, rotate: 1.5 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, margin: inViewMargin }}
              transition={{ duration: dur.lg, ease: ease.out, delay: 0.1 }}
            >
              <AiChatDemo pillar={active} play={inView} onDone={onDone} className="mx-auto max-w-[760px]" />
            </motion.div>
          </div>

          {/* closing statement, scrubbed word by word */}
          <div className="mt-[clamp(5rem,16svh,10rem)] grid gap-6 border-t border-white/15 pt-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-12 xl:gap-20">
            <p className="text-[15px] font-medium text-ice">Our approach</p>
            <WordReveal
              text="The goal isn't to create content for AI. The goal is to create better information for people that AI and search engines can understand."
              className="font-display text-[clamp(1.5rem,2.6vw,2.6rem)] leading-[1.15] font-medium tracking-[-0.03em] text-white"
              dim={0.25}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
