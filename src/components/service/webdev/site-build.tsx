"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { Check, FileCheck2, Gauge, Menu, MousePointer2, MousePointerClick, Plane, Ship, Smartphone, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Glow } from "@/components/ui/atmosphere";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * The loop, step by step. Each phase lasts `ms`; the annotation it lights is
 * one of the four promises from the hero.
 *  grid     the layout grid appears inside an empty browser
 *  blocks   skeleton blocks land on it, the load bar runs   (Performance focused)
 *  content  real copy and imagery fill the blocks
 *  seo      the title tag, H1 and structured data are marked (SEO ready)
 *  click    a visitor's pointer clicks the call to action, an enquiry arrives (Conversion focused)
 *  tablet   the window narrows; the page reflows to two columns (Responsive)
 *  phone    it narrows again into a phone; the page stacks and scrolls (Responsive)
 */
const PHASES = [
  { key: "grid", ms: 900 },
  { key: "blocks", ms: 1300 },
  { key: "content", ms: 900 },
  { key: "seo", ms: 2300 },
  { key: "click", ms: 2900 },
  { key: "tablet", ms: 2400 },
  { key: "phone", ms: 3200 },
] as const;
type Phase = (typeof PHASES)[number]["key"];
const order = PHASES.map((p) => p.key);
const at = (ph: Phase, k: Phase) => order.indexOf(ph) >= order.indexOf(k);

const PROMISES = [
  { key: "perf", label: "Performance focused", text: "Lean pages that open quickly on any connection.", Icon: Gauge, phases: ["blocks"] },
  { key: "seo", label: "SEO ready", text: "Clean structure, titles and markup search engines can read.", Icon: Search, phases: ["seo"] },
  { key: "conv", label: "Conversion focused", text: "Clear calls to action and forms that turn visits into enquiries.", Icon: MousePointerClick, phases: ["click"] },
  { key: "resp", label: "Responsive", text: "Layouts that adapt to every screen, from desktop to phone.", Icon: Smartphone, phases: ["tablet", "phone"] },
] as const;

const WIDTH: Record<Phase, string> = {
  grid: "100%",
  blocks: "100%",
  content: "100%",
  seo: "100%",
  click: "100%",
  tablet: "62%",
  phone: "min(19.5rem, 36%)",
};

/** runs the phases in order and loops, only while the stage is on screen */
function usePhaseLoop(run: boolean): Phase {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!run) return;
    const t = setTimeout(() => setI((v) => (v + 1) % PHASES.length), PHASES[i].ms);
    return () => clearTimeout(t);
  }, [run, i]);
  return PHASES[i].key;
}

/**
 * Web Development, under the hero: instead of a stock photo, a website gets
 * built in front of the reader. A browser window holds a sample business
 * site that assembles itself on a loop (grid, blocks, content), marks what
 * search engines read, takes a visitor's click and an enquiry, then reflows
 * to tablet and phone. Beside it the four promises from the hero light up as
 * the loop reaches each one. It plays on its own once in view; nothing is
 * tied to the scroll. Phones and reduced motion: the finished desktop page,
 * every promise listed.
 */
export function SiteBuild() {
  const calm = useCalmMotion();
  const reduce = useSafeReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, { margin: "0px 0px -10% 0px" });
  const still = calm || reduce;
  const loop = usePhaseLoop(inView && !still);
  const phase: Phase = still ? "content" : loop;

  return (
    <section aria-label="A website, built in front of you" className="relative overflow-clip bg-mist pb-[clamp(4rem,11svh,7rem)] max-md:pb-12 text-ink">
      <Glow tone="ice" className="-right-[14vw] top-[10%] size-[52vw]" />
      <Glow tone="brand" className="-bottom-[22vw] -left-[18vw] size-[44vw]" drift={50} />
      <div className="relative container-x grid items-center gap-x-10 gap-y-10 max-md:gap-y-6 lg:grid-cols-12">
        <div className="lg:col-span-4 xl:col-span-3">
          <p className="mono-label text-slate">Watch one come together</p>
          <h2 className="mt-4 font-display text-[clamp(1.75rem,2.6vw,2.6rem)] leading-[1.05] font-medium tracking-[-0.035em]">
            Every page we ship does <span className="em-serif text-brand">four jobs</span>.
          </h2>
          <ul className="mt-8 max-md:mt-6 flex flex-col">
            {PROMISES.map((p) => {
              const on = still || (p.phases as readonly Phase[]).includes(phase);
              return (
                <li key={p.key} className="flex gap-4 border-t border-line py-4">
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-full border transition-all duration-500",
                      on && !still ? "scale-110 border-brand bg-brand text-white" : "border-line bg-surface text-slate",
                    )}
                  >
                    <p.Icon size={17} strokeWidth={1.8} />
                  </span>
                  <span>
                    <span className={cn("block font-display text-[17px] font-medium transition-colors duration-500", on && !still ? "text-brand" : "text-ink")}>
                      {p.label}
                    </span>
                    <span className="mt-1 block text-[14px] leading-snug text-slate">{p.text}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* the stage (decorative: the list beside it says the same in words) */}
        <div ref={stage} aria-hidden className="relative flex h-[clamp(24rem,72svh,42rem)] items-stretch justify-center lg:col-span-8 xl:col-span-9">
          <motion.div
            className={cn(
              "keep-light relative flex flex-col overflow-hidden border border-[#d6dce5] bg-white text-[#0b1220] shadow-[0_40px_80px_-40px_rgba(6,22,63,0.45)]",
              phase === "phone" ? "rounded-[2.2rem] border-[6px] border-[#0b1220]" : "rounded-[1.1rem]",
            )}
            initial={false}
            animate={{ width: WIDTH[phase] }}
            transition={{ duration: still ? 0 : 0.9, ease: [0.76, 0, 0.24, 1] }}
          >
            <Chrome phase={phase} />
            <div className="@container relative flex-1 overflow-hidden">
              <SamplePage phase={phase} still={still} />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/** browser bar: dots, the tab title (the meta title), the address, the load bar */
function Chrome({ phase }: { phase: Phase }) {
  const phone = phase === "phone";
  const loading = phase === "blocks";
  return (
    <div className="relative shrink-0 border-b border-[#e3e7ed] bg-[#f5f6f8]">
      {phone ? (
        <div className="flex h-9 items-center justify-center">
          <span className="h-1.5 w-16 rounded-full bg-[#0b1220]/80" />
        </div>
      ) : (
        <div className="flex h-11 items-center gap-3 px-4">
          <span className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-[#e3e7ed]" />
            <span className="size-2.5 rounded-full bg-[#e3e7ed]" />
            <span className="size-2.5 rounded-full bg-[#e3e7ed]" />
          </span>
          <span
            className={cn(
              "relative hidden max-w-[16rem] min-w-0 flex-1 truncate rounded-md px-2.5 py-1 text-[13px] transition-colors duration-500 sm:block",
              at(phase, "content") ? "bg-white text-[#0b1220]" : "bg-transparent text-transparent",
              phase === "seo" && "ring-2 ring-[#1f5fa6]",
            )}
          >
            Your Business | Freight forwarding
          </span>
          <Tag show={phase === "seo"} className="relative shrink-0">
            Title tag
          </Tag>
          <span className="ml-auto truncate rounded-full bg-white px-3 py-1 font-mono text-[13px] text-[#334155]">yourbusiness.com</span>
        </div>
      )}
      <motion.span
        className="absolute bottom-0 left-0 h-[2px] bg-[#1f5fa6]"
        initial={false}
        animate={{ width: loading ? "100%" : "0%", opacity: loading ? 1 : 0 }}
        transition={{ width: { duration: loading ? 1.2 : 0, ease: [0.16, 1, 0.3, 1] }, opacity: { duration: 0.3, delay: loading ? 0 : 0.2 } }}
      />
    </div>
  );
}

/** a small marker naming what search engines read */
function Tag({ show, className, children }: { show: boolean; className?: string; children: string }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.span
          initial={{ opacity: 0, y: 6, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className={cn("absolute z-20 flex items-center gap-1.5 rounded-full bg-[#1f5fa6] px-2.5 py-1 font-mono text-[13px] whitespace-nowrap text-white shadow-lg", className)}
        >
          <Check size={13} strokeWidth={2.4} />
          {children}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

/** a block that lands as a skeleton, then shows its real content */
function Block({
  phase,
  delay = 0,
  className,
  inner,
  skeleton,
  children,
}: {
  phase: Phase;
  delay?: number;
  className?: string;
  /** layout classes for the content itself (flex rows and the like) */
  inner?: string;
  skeleton?: string;
  children: React.ReactNode;
}) {
  const landed = at(phase, "blocks");
  const filled = at(phase, "content");
  return (
    <motion.div
      className={cn("relative", className)}
      initial={false}
      animate={landed ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1], delay: landed && !filled ? delay : 0 }}
    >
      <motion.div className={inner} initial={false} animate={{ opacity: filled ? 1 : 0 }} transition={{ duration: 0.45, delay: filled ? delay * 0.6 : 0 }}>
        {children}
      </motion.div>
      {!filled && <span className={cn("absolute inset-0 rounded-md bg-[#e8edf4]", skeleton)} />}
    </motion.div>
  );
}

const FEATURES = [
  { Icon: Plane, title: "Air freight", text: "Urgent cargo, booked and tracked." },
  { Icon: Ship, title: "Sea freight", text: "Full and shared containers." },
  { Icon: FileCheck2, title: "Customs support", text: "Paperwork handled for you." },
];

/** the sample business site inside the window; reflows by the window's width (container queries) */
function SamplePage({ phase, still }: { phase: Phase; still: boolean }) {
  const phone = phase === "phone";
  const clicked = phase === "click";
  return (
    <motion.div
      className="relative"
      initial={false}
      animate={{ y: phone && !still ? "-34%" : "0%" }}
      transition={{ duration: phone ? 2.4 : 0.6, ease: [0.65, 0, 0.35, 1], delay: phone ? 0.9 : 0 }}
    >
      {/* the layout grid, visible while the page is being laid out */}
      <motion.div
        className="pointer-events-none absolute inset-0 grid grid-cols-4 gap-3 px-[5cqw] @[40rem]:grid-cols-12"
        initial={false}
        animate={{ opacity: phase === "grid" || phase === "blocks" ? 1 : 0 }}
        transition={{ duration: 0.5 }}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className={cn("h-full bg-[#1f5fa6]/[0.06]", i >= 4 && "hidden @[40rem]:block")} />
        ))}
      </motion.div>

      {/* nav */}
      <Block phase={phase} className="px-[5cqw] py-4" inner="flex items-center justify-between" skeleton="mx-[5cqw] my-3">
        <span className="flex items-center gap-2 font-display text-[15px] font-semibold">
          <span className="size-5 rounded-md bg-gradient-to-br from-[#1f5fa6] to-[#3b9cbb]" />
          Your Business
        </span>
        <span className="hidden items-center gap-5 text-[13px] text-[#334155] @[34rem]:flex">
          <span>Services</span>
          <span>Tracking</span>
          <span>About</span>
          <span className="rounded-full bg-[#0b1220] px-3 py-1.5 text-white">Get a quote</span>
        </span>
        <Menu size={18} className="@[34rem]:hidden" />
      </Block>

      {/* hero */}
      <div className="grid items-center gap-5 px-[5cqw] pt-[3cqw] pb-6 @[40rem]:grid-cols-12 @[40rem]:gap-6">
        <div className="relative @[40rem]:col-span-6">
          <Block phase={phase} delay={0.08} skeleton="h-3 w-1/2">
            <p className="font-mono text-[13px] text-[#1f5fa6]">Air, sea and road freight</p>
          </Block>
          <Block phase={phase} delay={0.14} className="mt-2" skeleton="h-auto">
            <p className="font-display text-[clamp(1.3rem,5cqw,2.6rem)] leading-[1.02] font-semibold tracking-[-0.035em]">
              Freight forwarding, tracked door to door.
            </p>
          </Block>
          <Tag show={phase === "seo"} className="-top-3 right-0 @[40rem]:-right-4">
            H1 heading
          </Tag>
          <Block phase={phase} delay={0.2} className="mt-3" skeleton="h-auto">
            <p className="max-w-[26rem] text-[13px] leading-relaxed text-[#334155] @[48rem]:text-[14px]">
              Clear quotes, customs support and live updates on every shipment.
            </p>
          </Block>
          <Block phase={phase} delay={0.26} className="mt-4" inner="flex flex-wrap gap-2" skeleton="h-9 w-2/3 rounded-full">
            <span className="relative">
              <motion.span
                className="inline-block rounded-full bg-[#1f5fa6] px-4 py-2 text-[13px] font-medium text-white"
                initial={false}
                animate={clicked ? { scale: [1, 1, 0.92, 1.04, 1] } : { scale: 1 }}
                transition={{ duration: 1.6, times: [0, 0.6, 0.68, 0.82, 1] }}
              >
                Get a quote
              </motion.span>
              {/* the visitor's pointer, travelling in to click */}
              <AnimatePresence>
                {clicked && (
                  <motion.span
                    className="absolute top-1/2 left-1/2 z-20 text-[#0b1220]"
                    initial={{ x: 140, y: 90, opacity: 0 }}
                    animate={{ x: [140, 6, 6, 6], y: [90, 4, 4, 4], opacity: [0, 1, 1, 0] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 2.6, times: [0, 0.4, 0.8, 1], ease: [0.65, 0, 0.35, 1] }}
                  >
                    <MousePointer2 size={22} fill="white" strokeWidth={1.6} />
                    <motion.span
                      className="absolute -top-3 -left-3 size-6 rounded-full border-2 border-[#1f5fa6]"
                      initial={{ scale: 0.2, opacity: 0 }}
                      animate={{ scale: [0.2, 0.2, 1.8], opacity: [0, 0.9, 0] }}
                      transition={{ duration: 1.6, times: [0, 0.6, 1], delay: 0.9 }}
                    />
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
            <span className="inline-block rounded-full border border-[#d6dce5] px-4 py-2 text-[13px] font-medium">Track a shipment</span>
          </Block>
        </div>

        {/* a route map, drawn in code */}
        <Block phase={phase} delay={0.18} className="@[40rem]:col-span-6" skeleton="rounded-xl">
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-gradient-to-br from-[#06163f] via-[#0b2557] to-[#1f5fa6]">
            <svg viewBox="0 0 320 200" className="absolute inset-0 size-full">
              {Array.from({ length: 9 }, (_, r) =>
                Array.from({ length: 15 }, (_, c) => (
                  <circle key={`${r}-${c}`} cx={12 + c * 21.5} cy={14 + r * 22} r={1.1} fill="rgba(167,227,242,0.22)" />
                )),
              )}
              <motion.path
                d="M40 150 C 110 40, 200 40, 280 70"
                fill="none"
                stroke="#a7e3f2"
                strokeWidth={2}
                strokeLinecap="round"
                initial={false}
                animate={{ pathLength: at(phase, "content") ? 1 : 0 }}
                transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1] }}
              />
              <circle cx={40} cy={150} r={5} fill="#a7e3f2" />
              <circle cx={280} cy={70} r={9} fill="rgba(167,227,242,0.25)" />
              <circle cx={280} cy={70} r={5} fill="#a7e3f2" />
            </svg>
            <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[13px] font-medium text-[#0b1220]">Shipment on its way</span>
          </div>
        </Block>
      </div>

      {/* services */}
      <div className="relative grid gap-3 px-[5cqw] pb-8 @[30rem]:grid-cols-2 @[48rem]:grid-cols-3">
        {FEATURES.map((f, i) => (
          <Block key={f.title} phase={phase} delay={0.3 + i * 0.06} className="rounded-xl border border-[#e3e7ed] bg-[#f5f6f8] p-4" skeleton="rounded-xl">
            <f.Icon size={18} className="text-[#1f5fa6]" strokeWidth={1.8} />
            <p className="mt-3 font-display text-[15px] font-semibold">{f.title}</p>
            <p className="mt-1 text-[13px] text-[#334155]">{f.text}</p>
          </Block>
        ))}
        <Tag show={phase === "seo"} className="-top-4 left-[5cqw]">
          Structured data
        </Tag>
      </div>

      {/* the enquiry that the click produced */}
      <AnimatePresence>
        {clicked && (
          <motion.div
            className="absolute top-4 right-4 z-30 flex items-center gap-3 rounded-xl border border-[#e3e7ed] bg-white px-4 py-3 shadow-[0_18px_40px_-20px_rgba(6,22,63,0.5)]"
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: 1.5 }}
          >
            <span className="grid size-7 place-items-center rounded-full bg-[#1fa97a] text-white">
              <Check size={15} strokeWidth={2.6} />
            </span>
            <span>
              <span className="block text-[14px] font-semibold">New enquiry received</span>
              <span className="block text-[13px] text-[#334155]">Quote request, air freight</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
