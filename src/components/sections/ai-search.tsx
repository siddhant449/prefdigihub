"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { aiPillars, askAi } from "@/lib/content";
import { cn, easeOutExpo } from "@/lib/utils";
import { useAudit } from "@/components/providers/audit-modal";
import { Button } from "@/components/ui/button";
import { SplitReveal } from "@/components/ui/split-reveal";
import { AiVisibilityReport } from "@/components/visuals/ai-visibility-report";

export function AiSearch() {
  const { open } = useAudit();
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px -20% 0px" });
  const near = useInView(ref, { margin: "100px" });

  // Walk through the pillars on its own until someone takes over with the pointer.
  useEffect(() => {
    if (held || reduce || !inView) return;
    const id = setInterval(() => setActive((a) => (a + 1) % aiPillars.length), 3200);
    return () => clearInterval(id);
  }, [held, reduce, inView]);

  return (
    <section ref={ref} id="ai" className="relative isolate overflow-clip bg-cobalt py-24 text-white sm:py-32">
      {/* texture: dot grid fading out, plus an ink pool at the bottom */}
      <div aria-hidden className="dot-grid absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_at_70%_45%,#000_10%,transparent_70%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-cobalt-deep/80 to-transparent" />
      <motion.div
        aria-hidden
        className="absolute -top-72 right-[-22%] -z-10 size-[1000px] rounded-full bg-[radial-gradient(closest-side,rgba(185,184,255,0.26),rgba(185,184,255,0.1)_45%,transparent)]"
        animate={reduce || !near ? { x: 0, y: 0 } : { x: [0, -60, 0], y: [0, 40, 0] }}
        transition={reduce || !near ? { duration: 0.6 } : { duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="container-x">
        <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-10">
          <div>
            <SplitReveal
              lines={["AI search is", "changing how", "people find", "businesses."]}
              className="text-[clamp(2rem,4.6vw,3.9rem)] font-bold"
            />
            <motion.p
              className="mt-8 max-w-[46ch] text-lg text-haze"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.3, ease: easeOutExpo }}
            >
              People discover brands through search engines, AI platforms, real content, social media and review
              websites. Your digital presence needs to make sense across every one of these experiences.
            </motion.p>
            <div className="mt-9">
              <Button
                variant="signal"
                onClick={() => open("AI Search Visibility")}
                icon={<ArrowUpRight size={18} />}
              >
                Build my search visibility
              </Button>
            </div>

            {/* Proof in one click: ask the assistants themselves */}
            <div className="mt-7">
              <p className="text-[15px] text-white/80">Or ask an AI about us</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {askAi.engines.map((e) => (
                  <li key={e.name}>
                    <a
                      href={e.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Ask ${e.name} about Pref Digi Hub (opens in a new tab)`}
                      className="group inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 py-2 pr-3 pl-3.5 text-[15px] font-medium text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-ink focus-visible:border-white focus-visible:bg-white focus-visible:text-ink"
                    >
                      <span aria-hidden className="size-2 rounded-full ring-1 ring-ink/20" style={{ background: e.dot }} />
                      {e.name}
                      <ArrowUpRight
                        size={15}
                        aria-hidden
                        className="-ml-1 w-0 opacity-0 transition-all duration-300 group-hover:ml-0 group-hover:w-[15px] group-hover:opacity-100 group-focus-visible:ml-0 group-focus-visible:w-[15px] group-focus-visible:opacity-100"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* The pillars as readable, focusable text — drives the diagram too */}
            <ul
              className="mt-12 border-t border-white/20"
              onPointerEnter={() => setHeld(true)}
              onPointerLeave={() => setHeld(false)}
            >
              {aiPillars.map((p, i) => {
                const on = i === active;
                return (
                  <li key={p.title} className="border-b border-white/20">
                    <button
                      type="button"
                      onPointerEnter={() => setActive(i)}
                      onFocus={() => {
                        setActive(i);
                        setHeld(true);
                      }}
                      onBlur={() => setHeld(false)}
                      aria-expanded={on}
                      className="group flex w-full items-start gap-4 py-4 text-left"
                    >
                      <span
                        className={cn(
                          "mt-2 size-2.5 shrink-0 rounded-full border transition-all duration-500",
                          on ? "scale-125 border-signal bg-signal shadow-[0_0_16px_#FFE94A]" : "border-white/50",
                        )}
                      />
                      <span className="flex-1">
                        <span
                          className={cn(
                            "block font-display text-[15px] font-semibold transition-colors duration-300 sm:text-base",
                            on ? "text-signal" : "text-white group-hover:text-white",
                          )}
                        >
                          {p.title}
                        </span>
                        <AnimatePresence initial={false}>
                          {on && (
                            <motion.span
                              key="t"
                              className="block overflow-hidden text-[15px] text-haze"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.5, ease: easeOutExpo }}
                            >
                              <span className="block pt-1.5">{p.text}</span>
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </span>
                      {on && !held && !reduce && (
                        <motion.span
                          key={`bar-${active}`}
                          aria-hidden
                          className="mt-3 h-px w-12 origin-left bg-signal"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 3.2, ease: "linear" }}
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div
            className="relative lg:sticky lg:top-24 lg:pt-6 xl:pb-80"
            onPointerEnter={() => setHeld(true)}
            onPointerLeave={() => setHeld(false)}
          >
            <AiVisibilityReport step={active} className="mx-auto max-w-[820px]" />
          </div>
        </div>

        <motion.blockquote
          className="mt-24 max-w-5xl border-l-2 border-signal pl-6 font-display text-[clamp(1.25rem,2.4vw,2rem)] font-medium leading-snug sm:mt-32 sm:pl-10"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 1.1, ease: easeOutExpo }}
        >
          The goal isn&apos;t to create content for AI.{" "}
          <span className="text-haze">
            The goal is to create better information for people that AI and search engines can understand.
          </span>
        </motion.blockquote>
      </div>
    </section>
  );
}
