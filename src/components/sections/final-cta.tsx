"use client";

import { AnimatePresence, motion, useInView, useScroll, useTransform } from "motion/react";
import { ArrowRight, ArrowUpRight, Check, Phone, RotateCcw, Search } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useAudit } from "@/components/providers/audit-modal";
import { Button } from "@/components/ui/button";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { contact } from "@/lib/content";
import { dur, ease, inViewMargin } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { SectionHead } from "@/components/ui/section-head";
import { useDarkZone } from "@/lib/page-theme";
import { AmbientLiquid } from "@/components/gl/ambient-liquid";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * 07 Final CTA (v2): giant type and a real search bar. Type a business name and
 * an in-place "visibility check" scans four platforms, then says honestly that
 * a quick scan isn't enough and opens the audit. No scores are invented.
 */
const CLOCKS = [
  { city: "Ahmedabad", country: "India", tz: "Asia/Kolkata" },
  { city: "Dubai", country: "UAE", tz: "Asia/Dubai" },
];

const PLATFORMS = [
  { name: "Google Search", ready: "Ready for a ranking check" },
  { name: "ChatGPT", ready: "Ready for an AI answer check" },
  { name: "Google Maps", ready: "Ready for a local listing check" },
  { name: "Instagram", ready: "Ready for a profile check" },
];

/** Live local time for each office. Client-side only and only ticks while on screen. */
function useClock(active: boolean) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    if (!active) return;
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 15_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [active]);
  return now;
}

function formatTime(d: Date | null, tz: string) {
  if (!d) return "00:00";
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz });
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: inViewMargin },
  transition: { duration: dur.md, ease: ease.out, delay },
});

export function FinalCta() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useSafeReducedMotion();
  const inView = useInView(ref);
  const now = useClock(inView);

  // the frame settles into place as it arrives (mirror of the hero frame)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const frameScale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);
  useDarkZone(ref);

  return (
    <section id="contact" ref={ref} className="relative p-[clamp(0.5rem,1vw,1rem)] lg:h-[100svh] lg:min-h-[620px]">
      <motion.div
        data-surface="dark"
        style={reduce ? undefined : { scale: frameScale }}
        className="relative isolate h-full overflow-hidden rounded-[clamp(1.25rem,2.4vw,2rem)] bg-navy text-white"
      >
        {/* living backdrop: the hero's liquid */}
        <AmbientLiquid className="-z-10" opacity={0.9} />
        {/* atmosphere: plain gradients only */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(50% 60% at 90% 10%, rgba(59,156,187,0.32), transparent 70%), radial-gradient(60% 55% at 75% 105%, rgba(31,95,166,0.5), transparent 72%), radial-gradient(45% 50% at 0% 0%, rgba(11,37,87,0.9), transparent 70%)",
          }}
        />

        <div className="container-x flex h-full flex-col gap-[clamp(1.5rem,4svh,2.5rem)] py-[clamp(2.5rem,8svh,4rem)] lg:justify-between lg:py-[clamp(1.25rem,4svh,3rem)]">
          <SectionHead tone="dark" index="07" label="Get started" note="Free search visibility check" />

          {/* editorial statement: staggered lines (left, right, indented), grotesk mixed with serif italic */}
          <LineReveal
            as="h2"
            delay={0.1}
            label="Is your brand showing up where your customers search?"
            className="text-[clamp(2.6rem,min(7.4vw,10.5svh),8.25rem)] leading-[0.94] tracking-[-0.05em] text-white"
            lineStyles={[undefined, { textAlign: "right" }, { paddingLeft: "clamp(0rem, 9vw, 10rem)" }]}
            lines={[
              "Is your brand",
              <>
                <span className="em-serif text-ice">showing up</span> where
              </>,
              <>
                your customers <span className="em-serif text-ice">search?</span>
              </>,
            ]}
          />

          <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
            <motion.div {...rise(0.25)} className="lg:col-span-7">
              <VisibilityCheck />
            </motion.div>

            <div className="lg:col-span-5">
              <motion.p
                {...rise(0.35)}
                className="max-w-[42ch] text-[clamp(1rem,min(1.2vw,2.1svh),1.125rem)] leading-relaxed text-white/80"
              >
                Find out how visible your business really is across Google, AI search, and the platforms influencing
                your next customer.
              </motion.p>
              <motion.div {...rise(0.4)} className="mt-4">
                <Button variant="outline-light" href={contact.phoneHref} icon={<Phone size={16} />}>
                  Talk to a search expert
                </Button>
              </motion.div>
              <motion.dl
                {...rise(0.5)}
                className="mt-[clamp(1rem,3svh,1.75rem)] grid max-w-md grid-cols-2 border-t border-white/15"
              >
                {CLOCKS.map((c, i) => (
                  <div key={c.city} className={i === 0 ? "pt-3 pr-6" : "border-l border-white/15 pt-3 pl-6"}>
                    <dt className="mono-label flex items-center gap-2 text-white/75">
                      <span aria-hidden className="size-1.5 rounded-full bg-ice" />
                      {c.city}, {c.country}
                    </dt>
                    <dd
                      className={cn(
                        "mt-1.5 font-mono text-[clamp(1.375rem,2vw,1.75rem)] leading-none tracking-[-0.02em] tabular-nums transition-opacity duration-500",
                        now ? "opacity-100" : "opacity-0",
                      )}
                    >
                      {formatTime(now, c.tz)}
                    </dd>
                  </div>
                ))}
              </motion.dl>
            </div>
          </div>
        </div>
      </motion.div>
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
          placeholder="Type your business name"
          autoComplete="organization"
          aria-describedby={hintId}
          className="h-[clamp(3.5rem,8svh,4.5rem)] w-full rounded-full border-2 border-transparent bg-surface pr-[4.75rem] pl-16 font-display text-[clamp(1.0625rem,1.5vw,1.375rem)] font-medium tracking-[-0.01em] text-ink transition-colors placeholder:text-slate focus-visible:border-ice focus-visible:outline-none"
        />
        <button
          type="submit"
          aria-label="Check visibility"
          className="absolute top-1/2 right-2 grid size-[clamp(2.75rem,6.5svh,3.5rem)] -translate-y-1/2 place-items-center rounded-full bg-brand text-on-ink transition-colors hover:bg-ink focus-visible:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice"
        >
          <ArrowRight size={22} />
        </button>
      </form>
      <p id={hintId} aria-live="polite" className="mt-2 min-h-[1.25rem] pl-6 text-[14px] text-ice">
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
            <p className="flex min-w-0 items-baseline gap-3 text-[15px] text-white/80">
              <span className="mono-label shrink-0 text-ice">Quick look</span>
              <span className="truncate font-semibold text-white">&ldquo;{query}&rdquo;</span>
            </p>
            {/* mono ledger: platform left, status right, hairline rows */}
            <ul className="mt-2 grid border-b border-white/15 sm:grid-cols-2 sm:gap-x-8">
              {PLATFORMS.map((p, i) => {
                const ok = i < resolved;
                return (
                  <li key={p.name} className="flex items-center justify-between gap-4 border-t border-white/15 py-2">
                    <span className="mono-label flex shrink-0 items-center gap-2 text-white">
                      {ok ? (
                        <span className="grid size-4 shrink-0 place-items-center rounded-full bg-ice text-navy">
                          <Check size={11} strokeWidth={3} aria-hidden />
                        </span>
                      ) : (
                        <span
                          aria-hidden
                          className="size-4 shrink-0 animate-spin rounded-full border-2 border-white/25 border-t-ice"
                        />
                      )}
                      {p.name}
                    </span>
                    <span className="truncate text-right text-[14px] text-white/75">{ok ? p.ready : "Scanning"}</span>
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
              <p className="text-[15px] text-white">A quick scan can&rsquo;t tell you enough. Let&rsquo;s check this properly.</p>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="light"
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
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[14px] text-white/80 underline decoration-white/30 underline-offset-4 transition-colors hover:text-ice focus-visible:text-ice"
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
          <Button variant="light" onClick={() => open()} icon={<ArrowUpRight size={18} />}>
            Check my search visibility
          </Button>
          <span className="text-[14px] text-white/75">or type your business name above</span>
        </div>
      )}
    </div>
  );
}
