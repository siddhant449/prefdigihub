"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { aiPillars, askAi } from "@/lib/content";
import { dur, ease, inViewMargin } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useAudit } from "@/components/providers/audit-modal";
import { Button } from "@/components/ui/button";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { WordReveal } from "@/components/ui/text/word-reveal";
import { AiVisibilityReport } from "@/components/visuals/ai-visibility-report";
import { Scramble } from "@/components/motion/scramble";
import { useDarkZone } from "@/lib/page-theme";

const ADVANCE_MS = 3200;

/**
 * 03 AI search. A rounded navy frame on the mist page (same treatment as the
 * hero). Left: the argument and six pillars that auto-advance until someone
 * takes over with pointer or keyboard. Right: a sticky product card that
 * reacts to the active pillar.
 */
export function AiSearch() {
  const { open } = useAudit();
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px -20% 0px" });
  const auto = !held && !reduce && inView;

  // walk through the pillars on its own while on screen and not held
  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setActive((a) => (a + 1) % aiPillars.length), ADVANCE_MS);
    return () => clearInterval(id);
  }, [auto]);

  const fadeUp = (delay = 0) => ({
    initial: reduce ? false : ({ opacity: 0, y: 24 } as const),
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: inViewMargin },
    transition: { duration: dur.md, ease: ease.out, delay },
  });

  // while this section owns the screen the whole page turns navy around the frame
  useDarkZone(ref);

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
          <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12 xl:gap-20">
            {/* ---------------- argument + pillars ---------------- */}
            <div>
              <motion.span aria-hidden className="numeral numeral-light block text-[clamp(1.75rem,3vw,3rem)] leading-none" {...fadeUp()}>
                <Scramble text="03" trigger="view" duration={700} />
              </motion.span>
              <LineReveal
                lines={["AI search is changing", "how people find", "businesses."]}
                className="mt-[clamp(1.5rem,4svh,2.5rem)] text-[clamp(2.25rem,min(4.6vw,8svh),5rem)] leading-[1] tracking-[-0.04em] text-white [&>span:last-child>span]:text-ice"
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

              {/* the six pillars: readable, focusable, and they drive the report */}
              <ol
                className="mt-14 border-t border-white/15"
                onPointerEnter={() => setHeld(true)}
                onPointerLeave={() => setHeld(false)}
              >
                {aiPillars.map((p, i) => {
                  const on = i === active;
                  return (
                    <li key={p.title} className="relative border-b border-white/15">
                      <button
                        type="button"
                        onPointerEnter={() => setActive(i)}
                        onClick={() => setActive(i)}
                        onFocus={() => {
                          setActive(i);
                          setHeld(true);
                        }}
                        onBlur={() => setHeld(false)}
                        aria-expanded={on}
                        className={cn(
                          "flex w-full items-baseline gap-5 py-4 text-left transition-colors duration-300 hover:text-white focus-visible:text-white",
                          on ? "text-white" : "text-white/70",
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "w-7 shrink-0 font-display text-[14px] font-medium tabular-nums transition-colors duration-300",
                            on ? "text-ice" : "text-white/55",
                          )}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="flex-1">
                          <span className="block font-display text-[clamp(1.125rem,1.5vw,1.375rem)] font-medium tracking-[-0.02em]">
                            {p.title}
                          </span>
                          <AnimatePresence initial={false}>
                            {on && (
                              <motion.span
                                key="t"
                                className="block overflow-hidden text-[15px] leading-relaxed text-white/75"
                                initial={reduce ? false : { height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={reduce ? undefined : { height: 0, opacity: 0 }}
                                transition={{ duration: 0.5, ease: ease.out }}
                              >
                                <span className="block pt-1.5">{p.text}</span>
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </span>
                        <ArrowUpRight
                          size={18}
                          aria-hidden
                          className={cn(
                            "shrink-0 self-center transition-[opacity,transform] duration-300",
                            on ? "rotate-45 text-ice opacity-100" : "opacity-0",
                          )}
                        />
                      </button>
                      {/* timer line while the list advances on its own */}
                      {on && auto && (
                        <motion.span
                          key={`bar-${active}`}
                          aria-hidden
                          className="absolute inset-x-0 -bottom-px h-px origin-left bg-ice"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: ADVANCE_MS / 1000, ease: "linear" }}
                        />
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* ---------------- sticky report ---------------- */}
            <motion.div
              className="relative lg:sticky lg:top-[calc(76px+clamp(0.75rem,3svh,2rem))]"
              onPointerEnter={() => setHeld(true)}
              onPointerLeave={() => setHeld(false)}
              initial={reduce ? false : { opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: inViewMargin }}
              transition={{ duration: dur.lg, ease: ease.out, delay: 0.1 }}
            >
              <AiVisibilityReport step={active} className="mx-auto max-w-[760px]" />
            </motion.div>
          </div>

          {/* closing statement, scrubbed word by word */}
          <div className="mt-[clamp(5rem,16svh,10rem)] grid gap-6 border-t border-white/15 pt-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12 xl:gap-20">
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
