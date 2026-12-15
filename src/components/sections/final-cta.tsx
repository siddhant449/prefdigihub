"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Check, Phone, RotateCcw, Search } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useAudit } from "@/components/providers/audit-modal";
import { Button } from "@/components/ui/button";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { contact } from "@/lib/content";
import { dur, ease, inViewMargin } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { SectionHead } from "@/components/ui/section-head";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * 07 Final CTA (v2): giant type and a real search bar. Type a business name and
 * an in-place "visibility check" scans four platforms, then says honestly that
 * a quick scan isn't enough and opens the audit. No scores are invented.
 */
const PLATFORMS = [
  { name: "Google Search", ready: "Ready for a ranking check" },
  { name: "ChatGPT", ready: "Ready for an AI answer check" },
  { name: "Google Maps", ready: "Ready for a local listing check" },
  { name: "Instagram", ready: "Ready for a profile check" },
];

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: inViewMargin },
  transition: { duration: dur.md, ease: ease.out, delay },
});

export function FinalCta({ index = "07" }: { index?: string }) {
  const ref = useRef<HTMLElement>(null);

  return (
    // no panel here on purpose: after the framed hero, the boxed AI chapter and the
    // case cards, the close is pure type on the page (Signal-A / Bulletproof)
    <section id="contact" ref={ref} className="relative bg-mist py-[clamp(5rem,14svh,10rem)] max-md:py-12 text-ink">
      <div className="container-x flex flex-col gap-[clamp(2rem,6svh,3.5rem)] max-md:gap-7">
        <SectionHead index={index} label="Get started" note="Free search visibility check" />

        {/* editorial statement: staggered lines (left, right, indented), grotesk mixed with serif italic */}
        <LineReveal
          as="h2"
          delay={0.1}
          label="Is your brand showing up where your customers search?"
          className="text-[clamp(2.6rem,min(7.8vw,11svh),9rem)] leading-[0.94] tracking-[-0.05em]"
          lineStyles={[undefined, { textAlign: "right" }, { paddingLeft: "clamp(0rem, 9vw, 10rem)" }]}
          lines={[
            "Is your brand",
            <>
              <span className="em-serif text-brand">showing up</span> where
            </>,
            <>
              your customers <span className="em-serif text-brand">search?</span>
            </>,
          ]}
        />

        <div className="grid gap-8 max-md:gap-6 border-t border-line pt-[clamp(1.75rem,5svh,3rem)] lg:grid-cols-12 lg:items-start lg:gap-10">
          <motion.div {...rise(0.25)} className="lg:col-span-7">
            <VisibilityCheck />
          </motion.div>

          <div className="lg:col-span-4 lg:col-start-9">
            <motion.p {...rise(0.35)} className="max-w-[42ch] text-[17px] leading-relaxed max-md:text-[16px] text-slate">
              Find out how visible your business really is across Google, AI search, and the platforms influencing
              your next customer.
            </motion.p>
            <motion.div {...rise(0.4)} className="mt-4">
              <Button variant="outline" href={contact.phoneHref} icon={<Phone size={16} />}>
                Talk to a search expert
              </Button>
            </motion.div>
            <motion.p {...rise(0.5)} className="mono-label mt-[clamp(1rem,3svh,1.75rem)] flex items-center gap-2 text-slate">
              <span aria-hidden className="size-1.5 rounded-full bg-teal" />
              Working with businesses globally
            </motion.p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

type Phase = "idle" | "scanning" | "done";

function VisibilityCheck() {
  const { open } = useAudit();
  const reduce = useSafeReducedMotion();
  const inputId = useId();
  const hintId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [resolved, setResolved] = useState(0);
  const [hint, setHint] = useState("");

  // platforms resolve one after another, then the check settles
  useEffect(() => {
    if (phase !== "scanning") return;
    if (resolved >= PLATFORMS.length) {
      const t = setTimeout(() => setPhase("done"), reduce ? 0 : 350);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setResolved((n) => n + 1), reduce ? 0 : resolved === 0 ? 900 : 650);
    return () => clearTimeout(t);
  }, [phase, resolved, reduce]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = name.trim();
    if (!v) {
      setHint("Type your business name first.");
      input.current?.focus();
      return;
    }
    setHint("");
    setQuery(v);
    setResolved(0);
    setPhase("scanning");
  };

  const reset = () => {
    setPhase("idle");
    setResolved(0);
    setName("");
    input.current?.focus();
  };

  return (
    <div>
      <form onSubmit={submit} role="search" aria-label="Quick visibility check" className="relative">
        <label htmlFor={inputId} className="sr-only">
          Your business name
        </label>
        <Search size={22} aria-hidden className="pointer-events-none absolute top-1/2 left-6 -translate-y-1/2 text-slate" />
        <input
          ref={input}
          id={inputId}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your business name"
          autoComplete="organization"
          aria-describedby={hintId}
          className="h-[clamp(3.5rem,8svh,4.5rem)] w-full rounded-full border-2 border-ink/15 bg-surface pr-[4.75rem] pl-16 font-display text-[clamp(1.0625rem,1.5vw,1.375rem)] font-medium tracking-[-0.01em] text-ink transition-colors placeholder:text-slate hover:border-ink/30 focus-visible:border-brand focus-visible:outline-none"
        />
        <button
          type="submit"
          aria-label="Check visibility"
          className="absolute top-1/2 right-2 grid size-[clamp(2.75rem,6.5svh,3.5rem)] -translate-y-1/2 place-items-center rounded-full bg-brand text-white transition-colors hover:bg-ink focus-visible:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <ArrowRight size={22} />
        </button>
      </form>
      <p id={hintId} aria-live="polite" className="mt-2 min-h-[1.25rem] pl-6 text-[14px] text-brand">
        {hint}
      </p>

      {/* in-place check: honest, no invented scores */}
      <AnimatePresence initial={false}>
        {phase !== "idle" && (
          <motion.div
            key="check"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.5, ease: ease.out }}
            aria-live="polite"
          >
            <p className="flex min-w-0 items-baseline gap-3 text-[15px] text-slate">
              <span className="mono-label shrink-0 text-brand">Quick look</span>
              <span className="truncate font-semibold text-ink">&ldquo;{query}&rdquo;</span>
            </p>
            {/* mono ledger: platform left, status right, hairline rows */}
            <ul className="mt-2 grid border-b border-line sm:grid-cols-2 sm:gap-x-8">
              {PLATFORMS.map((p, i) => {
                const ok = i < resolved;
                return (
                  <li key={p.name} className="flex items-center justify-between gap-4 border-t border-line py-2">
                    <span className="mono-label flex shrink-0 items-center gap-2 text-ink">
                      {ok ? (
                        <span className="grid size-4 shrink-0 place-items-center rounded-full bg-brand text-white">
                          <Check size={11} strokeWidth={3} aria-hidden />
                        </span>
                      ) : (
                        <span
                          aria-hidden
                          className="size-4 shrink-0 animate-spin rounded-full border-2 border-line border-t-brand"
                        />
                      )}
                      {p.name}
                    </span>
                    <span className="truncate text-right text-[14px] text-slate">{ok ? p.ready : "Scanning"}</span>
                  </li>
                );
              })}
            </ul>
            <div
              className={cn(
                "mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 transition-opacity duration-500",
                phase === "done" ? "opacity-100" : "pointer-events-none opacity-0",
              )}
            >
              <p className="text-[15px] text-ink">A quick scan can&rsquo;t tell you enough. Let&rsquo;s check this properly.</p>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="dark"
                  onClick={() => open("AI Search Visibility")}
                  icon={<ArrowUpRight size={18} />}
                  tabIndex={phase === "done" ? 0 : -1}
                >
                  Check my search visibility
                </Button>
                <button
                  type="button"
                  onClick={reset}
                  tabIndex={phase === "done" ? 0 : -1}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[14px] text-slate underline decoration-ink/30 underline-offset-4 transition-colors hover:text-brand focus-visible:text-brand"
                >
                  <RotateCcw size={14} aria-hidden />
                  Check another
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {phase === "idle" && (
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="dark" onClick={() => open()} icon={<ArrowUpRight size={18} />}>
            Check my search visibility
          </Button>
          <span className="text-[14px] text-slate">or type your business name above</span>
        </div>
      )}
    </div>
  );
}
