"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Code2,
  Mail,
  MessageSquareText,
  Search,
  Share2,
  Target,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { serviceHref, services, type Service, type ServiceKey } from "@/lib/content";
import { cn } from "@/lib/utils";
import { dur, ease, inViewMargin } from "@/lib/motion";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { ServiceVisual } from "@/components/visuals/service-visuals";
import { SectionHead } from "@/components/ui/section-head";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * 02 Services as an expanding panel accordion (lg+): seven tall panels side
 * by side. Collapsed panels are narrow strips (number, vertical title, glyph);
 * the active one grows to show the full service. Hover (with a short intent
 * delay), focus or click opens a panel. Below lg the same content becomes a
 * deck of sticky cards that stack as you scroll.
 */

const ICON: Record<ServiceKey, LucideIcon> = {
  seo: Search,
  ai: MessageSquareText,
  social: Share2,
  performance: TrendingUp,
  email: Mail,
  webdev: Code2,
  leads: Target,
};

type Tone = { panel: string; dark: boolean; muted: string; chip: string; rule: string };
const LIGHT: Tone = { panel: "bg-surface", dark: false, muted: "text-slate", chip: "border-line bg-mist text-ink", rule: "bg-line" };
const TONE: Record<ServiceKey, Tone> = {
  seo: LIGHT,
  ai: {
    panel: "bg-navy",
    dark: true,
    muted: "text-white/80",
    chip: "border-white/20 bg-white/[0.06] text-white",
    rule: "bg-white/15",
  },
  social: { panel: "bg-[#E6F4F8] night:bg-[#0F2333]", dark: false, muted: "text-slate", chip: "border-ink/10 bg-surface text-ink", rule: "bg-ink/10" },
  performance: LIGHT,
  email: { panel: "bg-[#E7EEF7] night:bg-[#111C35]", dark: false, muted: "text-slate", chip: "border-ink/10 bg-surface text-ink", rule: "bg-ink/10" },
  webdev: LIGHT,
  leads: {
    panel: "bg-brand",
    dark: true,
    muted: "text-white/90",
    chip: "border-white/25 bg-white/10 text-white",
    rule: "bg-white/20",
  },
};

const INTENT_MS = 120;

/** "Lead Generation" -> Lead <serif italic>Generation</serif>; single words stay sans. */
function AccentTitle({ title, accent }: { title: string; accent: string }): ReactNode {
  const i = title.lastIndexOf(" ");
  if (i < 0) return title;
  return (
    <>
      {title.slice(0, i)} <span className={cn("em-serif", accent)}>{title.slice(i + 1)}</span>
    </>
  );
}

/** Ledger rows inside a panel (Signal-A / Polpharma): mono label left, content right. */
function Ledger({ service: s, tone, full }: { service: Service; tone: Tone; full: boolean }) {
  const label = cn("mono-label pt-0.5", tone.dark ? "text-ice" : "text-slate");
  return (
    <dl className="grid grid-cols-[6.5rem_minmax(0,1fr)] text-[15px] leading-relaxed">
      <dt className={cn(label, "border-t py-3", tone.dark ? "border-white/15" : "border-ink/10")}>What we do</dt>
      <dd className={cn("border-t py-3", tone.dark ? "border-white/15 text-white/85" : "border-ink/10 text-slate")}>
        {full ? (
          <>
            <span className="hidden xl:[@media(min-height:800px)]:inline">{s.summary}</span>
            <span className="xl:[@media(min-height:800px)]:hidden">{s.short}</span>
          </>
        ) : (
          s.short
        )}
      </dd>
      <dt className={cn(label, "border-t border-b py-3", tone.dark ? "border-white/15" : "border-ink/10")}>Includes</dt>
      <dd className={cn("border-t border-b py-3", tone.dark ? "border-white/15" : "border-ink/10")}>
        <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-label={`${s.title} includes`}>
          {s.features.map((f) => (
            <li key={f} className="flex items-center gap-2">
              <span aria-hidden className={cn("size-1.5 rounded-full", tone.dark ? "bg-ice" : "bg-teal")} />
              {f}
            </li>
          ))}
        </ul>
      </dd>
    </dl>
  );
}
const num = (i: number) => String(i + 1).padStart(2, "0");

export function Services() {
  const reduce = useSafeReducedMotion();

  return (
    <section id="services" className="relative scroll-mt-24 bg-mist py-[clamp(5rem,14svh,10rem)] text-ink">
      <div className="container-x">
        {/* header: mono ledger line, then the statement with a serif accent */}
        <SectionHead index="02" label="Services" note="Seven disciplines, one system" />
        <div className="mt-[clamp(2rem,6svh,4rem)] grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <LineReveal
              className="text-[clamp(2.25rem,min(4.6vw,8svh),5rem)] leading-[1.02] tracking-[-0.04em]"
              lines={[
                "Everything you need",
                <span key="2">
                  to build <span className="em-serif text-brand">digital growth</span>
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
            Seven services that work as one system. Pick one to see what it does and how we run it for you.
          </motion.p>
        </div>

        <PanelRow />
        <CardDeck />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* lg+: expanding panels                                                */
/* ------------------------------------------------------------------ */

function PanelRow() {
  const uid = useId();
  const reduce = useSafeReducedMotion();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const intent = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(intent.current), []);

  // hover opens a panel after a short pause, so sweeping across doesn't thrash
  const hover = (i: number) => {
    clearTimeout(intent.current);
    intent.current = setTimeout(() => setActive(i), INTENT_MS);
  };
  const cancel = () => clearTimeout(intent.current);

  const onKey = (e: KeyboardEvent, i: number) => {
    const keys: Record<string, number> = {
      ArrowRight: i + 1,
      ArrowDown: i + 1,
      ArrowLeft: i - 1,
      ArrowUp: i - 1,
      Home: 0,
      End: services.length - 1,
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const j = (keys[e.key] + services.length) % services.length;
    tabs.current[j]?.focus();
    setActive(j);
  };

  return (
    <motion.div
      role="tablist"
      aria-label="Services"
      className="mt-[clamp(2.5rem,7svh,5rem)] hidden h-[clamp(30rem,72svh,40rem)] gap-2 lg:flex xl:gap-3"
      onPointerLeave={cancel}
      initial={reduce ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: inViewMargin }}
      transition={{ duration: dur.lg, ease: ease.out }}
    >
      {services.map((s, i) => {
        const on = i === active;
        const tone = TONE[s.key];
        const Icon = ICON[s.key];
        const tabId = `${uid}-tab-${s.key}`;
        const panelId = `${uid}-panel-${s.key}`;
        return (
          <motion.div
            key={s.key}
            className={cn(
              "relative isolate min-w-[4.5rem] basis-0 overflow-hidden rounded-[clamp(1.25rem,1.8vw,1.75rem)]",
              tone.panel,
              tone.dark ? "text-white" : "text-ink",
              !tone.dark && "ring-1 ring-ink/[0.06]",
            )}
            initial={false}
            animate={{ flexGrow: on ? 12 : 1 }}
            transition={{ duration: reduce ? 0 : 0.8, ease: ease.out }}
            onPointerEnter={() => hover(i)}
          >
            {/* the tab: covers a collapsed strip, sits behind the content when open */}
            <button
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={panelId}
              tabIndex={on ? 0 : -1}
              aria-label={`${num(i)} ${s.title}`}
              data-cursor={on ? undefined : "Open"}
              onClick={() => setActive(i)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                "absolute inset-0 rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-inset",
                tone.dark ? "focus-visible:ring-ice" : "focus-visible:ring-brand",
                on ? "z-0" : "z-10",
              )}
            />

            {/* collapsed strip: number, vertical title, glyph */}
            <div
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-0 flex flex-col items-center justify-between py-6 transition-opacity",
                on ? "opacity-0 duration-200" : "opacity-100 delay-300 duration-500",
              )}
            >
              <span className={cn("mono-label", tone.muted)}>{num(i)}</span>
              <span className="rotate-180 font-display text-[clamp(1.125rem,1.5vw,1.375rem)] font-medium tracking-[-0.02em] whitespace-nowrap [writing-mode:vertical-rl]">
                {s.title}
              </span>
              <span
                className={cn(
                  "grid size-10 place-items-center rounded-full",
                  tone.dark ? "bg-white/10 text-ice" : "bg-ink/[0.05] text-brand",
                )}
              >
                <Icon size={18} />
              </span>
            </div>

            {/* open content */}
            <div
              id={panelId}
              role="tabpanel"
              aria-labelledby={tabId}
              hidden={!on}
              className="pointer-events-none absolute inset-0 z-10"
            >
              <AnimatePresence initial={false}>
                {on && <PanelBody key={s.key} service={s} index={i} tone={tone} reduce={!!reduce} />}
              </AnimatePresence>
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}

function PanelBody({ service: s, index, tone, reduce }: { service: Service; index: number; tone: Tone; reduce: boolean }) {
  // each block rises out of a mask once the panel has mostly opened
  // initial/animate are always present so the hydration render matches SSR;
  // reduced motion just makes the transition instant
  const item = (k: number) => ({
    initial: { y: 28, opacity: 0, clipPath: "inset(0% 0% 100% 0%)" },
    animate: { y: 0, opacity: 1, clipPath: "inset(0% 0% -20% 0%)" },
    exit: { opacity: 0, transition: { duration: 0.15 } },
    transition: reduce ? { duration: 0 } : { duration: 0.7, ease: ease.out, delay: 0.28 + k * 0.06 },
  });

  return (
    // fixed min width: the content never reflows while the panel animates open
    <div className="grid h-full min-w-[28rem] grid-rows-[minmax(0,10.5rem)_minmax(0,1fr)] gap-5 p-[clamp(1.25rem,2vw,2rem)] xl:min-w-[36rem] xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] xl:grid-rows-1 xl:gap-[clamp(1.25rem,2vw,2rem)]">
      {/* shape morph (Polpharma): the visual opens out of an oval that settles
          into a rounded rectangle while it scales up */}
      <motion.div
        className={cn(
          // keep-light: the product mock reads like a screenshot in night mode too
          "keep-light relative h-full max-h-[26rem] min-h-0 self-center overflow-hidden",
          tone.dark ? "bg-white/[0.06]" : "bg-ink/[0.03]",
        )}
        style={{ borderRadius: 20 }}
        initial={{ opacity: 0, scale: 0.62, borderRadius: "50%" }}
        animate={{ opacity: 1, scale: 1, borderRadius: "20px" }}
        exit={{ opacity: 0, transition: { duration: 0.15 } }}
        transition={reduce ? { duration: 0 } : { duration: 1, ease: ease.out, delay: 0.18 }}
      >
        <ServiceVisual service={s.key} />
      </motion.div>

      <div className="pointer-events-auto flex min-h-0 min-w-0 flex-col">
        <motion.div className="flex items-center gap-3" {...item(0)}>
          <span className={cn("mono-label", tone.muted)}>({num(index)})</span>
          <span className={cn("h-px w-10", tone.rule)} />
          <span className={cn("mono-label truncate", tone.dark ? "text-ice" : "text-brand")}>{s.tag}</span>
        </motion.div>
        <motion.h3
          className="mt-[clamp(0.5rem,1.5svh,1.25rem)] font-display text-[clamp(1.75rem,min(3.4vw,6svh),3.75rem)] leading-[1] font-medium tracking-[-0.04em]"
          {...item(1)}
        >
          <AccentTitle title={s.title} accent={tone.dark ? "text-ice" : "text-brand"} />
        </motion.h3>
        <motion.div className="mt-[clamp(0.75rem,2.5svh,1.75rem)]" {...item(2)}>
          <Ledger service={s} tone={tone} full />
        </motion.div>
        <motion.div className="mt-auto pt-6" {...item(4)}>
          <Button variant={tone.dark ? "light" : "primary"} href={serviceHref[s.key]} icon={<ArrowUpRight size={18} />}>
            Learn more about {s.title}
          </Button>
        </motion.div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* below lg: a deck of sticky cards                                     */
/* ------------------------------------------------------------------ */

function CardDeck() {
  const reduce = useSafeReducedMotion();
  return (
    <ol className="mt-10 lg:hidden" aria-label="Services">
      {services.map((s, i) => {
        const tone = TONE[s.key];
        const Icon = ICON[s.key];
        return (
          <li
            key={s.key}
            className="sticky mb-4"
            // each card sticks a little lower, so the deck builds as you scroll
            style={{ top: `calc(84px + ${i * 12}px)` }}
          >
            <motion.article
              className={cn(
                "overflow-hidden rounded-[1.5rem] p-5 shadow-[0_-12px_32px_-20px_rgba(11,18,32,0.35)] sm:p-7",
                tone.panel,
                tone.dark ? "text-white" : "text-ink",
                !tone.dark && "ring-1 ring-ink/[0.06]",
              )}
              initial={reduce ? false : { opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: inViewMargin }}
              transition={{ duration: dur.md, ease: ease.out }}
            >
              <div className="flex items-center justify-between gap-4">
                <span className={cn("mono-label", tone.muted)}>({num(i)})</span>
                <span
                  aria-hidden
                  className={cn(
                    "grid size-10 place-items-center rounded-full",
                    tone.dark ? "bg-white/10 text-ice" : "bg-ink/[0.05] text-brand",
                  )}
                >
                  <Icon size={18} />
                </span>
              </div>
              <h3 className="mt-3 font-display text-[clamp(1.75rem,7vw,2.5rem)] leading-[1.02] font-medium tracking-[-0.03em]">
                <AccentTitle title={s.title} accent={tone.dark ? "text-ice" : "text-brand"} />
              </h3>
              <p className={cn("mono-label mt-2", tone.dark ? "text-ice" : "text-brand")}>{s.tag}</p>
              <div className="keep-light mt-5 h-[clamp(11rem,44vw,15rem)]">
                <ServiceVisual service={s.key} />
              </div>
              <div className="mt-5">
                <Ledger service={s} tone={tone} full={false} />
              </div>
              <div className="mt-6">
                <Button variant={tone.dark ? "light" : "primary"} href={serviceHref[s.key]} icon={<ArrowUpRight size={18} />}>
                  Learn more about {s.title}
                </Button>
              </div>
            </motion.article>
          </li>
        );
      })}
    </ol>
  );
}
