"use client";

import {
  AnimatePresence,
  motion,
  useInView,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { aiPillars, askAi } from "@/lib/content";
import { dur, ease, inViewMargin } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useAudit } from "@/components/providers/audit-modal";
import { Button } from "@/components/ui/button";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { SectionHead } from "@/components/ui/section-head";
import { AiChatDemo } from "@/components/visuals/ai-chat-demo";
import { useDarkZone } from "@/lib/page-theme";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { useCalmMotion } from "@/components/ui/use-calm-motion";

const DWELL_MS = 2600;
const num = (i: number) => String(i + 1).padStart(2, "0");

/**
 * 03 AI search, in the Polpharma "sticky list + central object" layout:
 * - mono ledger head, then the argument split across two columns
 * - left: a sticky list of the six pillars (mono index, title, active marker,
 *   countdown bar, the active pillar's line)
 * - right: the AI assistant as the central object, set inside a large framed
 *   shape of hairlines (circle + rounded diamond) that turns a little with
 *   each pillar. The assistant re-asks and re-answers per pillar and then
 *   shows that pillar at work.
 * Pillars advance on their own after each answer while on screen, and hand
 * over to the visitor on hover, focus or click.
 */
export function AiSearch() {
  const { open } = useAudit();
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const [doneFor, setDoneFor] = useState(-1);
  const reduce = useSafeReducedMotion();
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
    <section ref={ref} id="ai" className="relative">
      <div
        data-surface="dark"
        // a full-bleed chapter (not another rounded panel): square edges, no
        // liquid; a still gradient plus a faint dot grid gives it its own texture.
        // overflow-clip (not hidden) keeps the sticky columns working.
        className="relative overflow-clip bg-navy text-white"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(167,227,242,0.12) 1px, transparent 0), radial-gradient(ellipse 70% 55% at 88% 0%, rgba(31,95,166,0.7), transparent 70%), radial-gradient(ellipse 55% 45% at 0% 100%, rgba(59,156,187,0.25), transparent 70%)",
          backgroundSize: "28px 28px, auto, auto",
        }}
      >
        <div className="relative container-x py-[clamp(4rem,12svh,9rem)]">
          <SectionHead tone="dark" index="03" label="AI search visibility" note="Six pillars, one answer" />

          {/* ---------------- the argument ---------------- */}
          <div className="mt-[clamp(2rem,6svh,4rem)] grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
            <LineReveal
              lines={[
                "AI search is changing",
                "how people find",
                <span key="3" className="em-serif text-ice">
                  businesses.
                </span>,
              ]}
              className="text-[clamp(2.25rem,min(4.6vw,8svh),5rem)] leading-[1] tracking-[-0.04em] text-white lg:col-span-7"
            />
            <motion.div className="relative z-10 lg:col-span-5" {...fadeUp(0.15)}>
              <p className="max-w-[44ch] text-[17px] leading-relaxed text-white/80 sm:text-lg">
                People discover brands through search engines, AI platforms, real content, social media and review
                websites. Your digital presence needs to make sense across every one of these experiences.
              </p>
              <div className="mt-7 flex flex-col items-start gap-6">
                <Button variant="light" onClick={() => open("AI Search Visibility")} icon={<ArrowUpRight size={18} />}>
                  Build my search visibility
                </Button>
                {/* proof in one click: ask the assistants themselves */}
                <div>
                  <p className="mono-label text-ice">Or ask an AI about us</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {askAi.engines.map((e) => (
                      <li key={e.name}>
                        <a
                          href={e.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Ask ${e.name} about Pref Digi Hub (opens in a new tab)`}
                          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/25 bg-white/[0.06] py-2 pr-3 pl-3.5 text-[15px] font-medium text-white transition-colors duration-300 hover:border-white hover:bg-surface hover:text-ink focus-visible:border-white focus-visible:bg-surface focus-visible:text-ink"
                        >
                          <span aria-hidden className="size-2 rounded-full" style={{ background: e.dot }} />
                          {e.name}
                          <ArrowUpRight size={15} aria-hidden className="opacity-60" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>

          {/* ---------------- sticky list + central object ---------------- */}
          <div className="mt-[clamp(3.5rem,10svh,7rem)] grid items-start gap-12 lg:grid-cols-12 lg:gap-12 xl:gap-16">
            {/* pillar list */}
            <motion.div className="lg:sticky lg:top-[calc(76px+clamp(1rem,4svh,2.5rem))] lg:col-span-5" {...fadeUp(0.1)}>
              <p className="mono-label flex justify-between border-b border-white/20 pb-3 text-ice">
                <span>Six pillars of AI visibility</span>
                <span aria-hidden className="text-white tabular-nums">
                  {num(active)} / {num(aiPillars.length - 1)}
                </span>
              </p>
              <div
                role="tablist"
                aria-label="Pillars of AI visibility"
                aria-orientation="vertical"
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
                        "relative block w-full border-b border-white/15 py-[clamp(0.7rem,1.8svh,1.1rem)] pl-6 text-left transition-colors duration-300 outline-none focus-visible:bg-white/[0.06]",
                        on ? "text-white" : "text-white/60 hover:text-white focus-visible:text-white",
                      )}
                    >
                      {/* active marker */}
                      <span
                        aria-hidden
                        className={cn(
                          "absolute top-[clamp(1.05rem,2.5svh,1.5rem)] left-0 size-2 rounded-full bg-ice transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]",
                          on ? "scale-100" : "scale-0",
                        )}
                      />
                      <span className="flex items-baseline gap-4">
                        <span className={cn("mono-label shrink-0", on ? "text-ice" : "text-white/60")}>({num(i)})</span>
                        <span
                          className={cn(
                            "font-display text-[clamp(1.25rem,1.9vw,1.75rem)] leading-tight font-medium tracking-[-0.025em] transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]",
                            on && "translate-x-1",
                          )}
                        >
                          {p.title}
                        </span>
                      </span>
                      {/* the active pillar's line opens under its title */}
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.span
                            className="block overflow-hidden"
                            initial={reduce ? false : { height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={reduce ? undefined : { height: 0, opacity: 0 }}
                            transition={{ duration: 0.5, ease: ease.out }}
                          >
                            <span className="block max-w-[44ch] pt-2 pl-[3.6rem] text-[15px] leading-relaxed text-white/80 [@media(max-height:720px)]:hidden">
                              {p.text}
                            </span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                      {/* countdown to the next pillar while it plays on its own */}
                      {on && dwell && (
                        <motion.span
                          key={`bar-${active}`}
                          aria-hidden
                          className="absolute inset-x-0 -bottom-px h-[2px] origin-left bg-ice"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: DWELL_MS / 1000, ease: "linear" }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              {/* screen readers: the active pillar's line */}
              <p className="sr-only" aria-live="polite">
                {aiPillars[active].title}: {aiPillars[active].text}
              </p>
            </motion.div>

            {/* central object: the assistant inside a framed shape */}
            <motion.div
              id="ai-chat"
              className="relative lg:sticky lg:top-[calc(76px+clamp(0.75rem,3svh,2rem))] lg:col-span-7"
              onPointerEnter={() => setHeld(true)}
              onPointerLeave={() => setHeld(false)}
              initial={reduce ? false : { opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: inViewMargin }}
              transition={{ duration: dur.lg, ease: ease.out, delay: 0.1 }}
            >
              <Frame step={active} reduce={!!reduce} />
              <AiChatDemo pillar={active} play={inView} onDone={onDone} className="relative mx-auto max-w-[720px]" />
            </motion.div>
          </div>

          {/* closing statement: words appear, then the key phrase settles into ice serif */}
          <div className="mt-[clamp(5rem,16svh,10rem)]">
            <SectionHead tone="dark" label="Our approach" />
            <Statement className="mt-8 max-w-[62rem] font-display text-[clamp(1.75rem,3.2vw,3.25rem)] leading-[1.1] font-medium tracking-[-0.03em] text-white" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

/**
 * Hairline frame behind the assistant (Polpharma's framed objects): a large
 * circle and a rounded diamond, each turning a little with every pillar. Pure
 * SVG strokes; it sits outside the window and is trimmed by the navy frame.
 */
function Frame({ step, reduce }: { step: number; reduce: boolean }) {
  const spring = { type: "spring" as const, stiffness: 60, damping: 18 };
  return (
    <div
      aria-hidden
      // the rings overhang the chat and reach up into the copy above; fade their top so no line crosses the buttons
      className="pointer-events-none absolute top-1/2 left-1/2 hidden aspect-square w-[118%] -translate-x-1/2 -translate-y-1/2 [mask-image:linear-gradient(to_bottom,transparent_3%,black_26%)] lg:block"
    >
      <motion.svg
        viewBox="0 0 200 200"
        className="absolute inset-0 size-full"
        initial={false}
        animate={{ rotate: reduce ? 0 : step * 12 }}
        transition={spring}
      >
        <circle cx="100" cy="100" r="98" fill="none" stroke="rgba(167,227,242,0.22)" strokeWidth="0.35" />
        {/* the marker rides the lower arc, beside the chat, never near the copy */}
        <circle cx="100" cy="198" r="1.4" fill="#A7E3F2" />
        <circle cx="100" cy="100" r="74" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.3" strokeDasharray="1 2.2" />
      </motion.svg>
      <motion.svg
        viewBox="0 0 200 200"
        className="absolute inset-[9%] size-[82%]"
        initial={false}
        animate={{ rotate: reduce ? 45 : 45 - step * 8 }}
        transition={spring}
      >
        <rect x="22" y="22" width="156" height="156" rx="34" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.4" />
      </motion.svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const STATEMENT: { w: string; key?: boolean }[] = [
  ..."The goal isn't to create content for AI. The goal is to create".split(" ").map((w) => ({ w })),
  ..."better information for people".split(" ").map((w) => ({ w, key: true })),
  ..."that AI and search engines can understand.".split(" ").map((w) => ({ w })),
];
const STATEMENT_TEXT = STATEMENT.map((s) => s.w).join(" ");

/**
 * Aren's opacity-then-colour reveal, scroll-scrubbed: every word rises from a
 * faint state to white; the key phrase is set in serif italic and, a beat
 * later, settles from white into ice.
 */
function Statement({ className }: { className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useCalmMotion(); // no scroll-scrubbed words on small or touch screens
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const n = STATEMENT.length;
  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{STATEMENT_TEXT}</span>
      {STATEMENT.map((s, i) => (
        <Word
          key={i}
          word={s.w}
          accent={!!s.key}
          progress={scrollYProgress}
          range={[i / n, Math.min(1, (i + 1.5) / n)]}
          still={!!reduce}
        />
      ))}
    </p>
  );
}

function Word({
  word,
  accent,
  progress,
  range,
  still,
}: {
  word: string;
  accent: boolean;
  progress: MotionValue<number>;
  range: [number, number];
  still: boolean;
}) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  // the colour step lands after the opacity step
  const color = useTransform(progress, [range[1], Math.min(1, range[1] + 0.12)], ["#FFFFFF", "#A7E3F2"]);
  return (
    <span aria-hidden className={cn("inline-block whitespace-pre", accent && "em-serif")}>
      <motion.span style={still ? { color: accent ? "#A7E3F2" : undefined } : { opacity, color: accent ? color : undefined }}>
        {word}
      </motion.span>{" "}
    </span>
  );
}
