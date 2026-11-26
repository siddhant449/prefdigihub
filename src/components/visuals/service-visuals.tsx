"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { BadgeCheck, Heart, Mail, MessageCircle, MousePointerClick, Search } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { ServiceKey } from "@/lib/content";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/lib/use-hydrated";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * v2 service mini animations: small, light product UI in the logo palette.
 * Each one runs on a shared clock that ticks only while it is on screen, and
 * freezes on its "finished" frame for reduced motion. No filters anywhere.
 */
const C = {
  brand: "#1F5FA6",
  teal: "#3B9CBB",
  ice: "#A7E3F2",
  mint: "#1FA97A",
  ink: "#0B1220",
  slate: "#4A5568",
  line: "#E3E7ED",
  mist: "#F5F6F8",
  red: "#E5484D",
  amber: "#F5B83D",
};

function useTick(interval: number, finalTick: number) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -5% 0px" });
  const reduce = useSafeReducedMotion();
  const hydrated = useHydrated();
  const [t, setT] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const id = window.setInterval(() => setT((v) => v + 1), interval);
    return () => window.clearInterval(id);
  }, [inView, reduce, interval]);

  // the finished frame only after hydration, so the first client render matches SSR
  return { ref, t: hydrated && reduce ? finalTick : t, live: inView && !reduce };
}

function Frame({
  children,
  className,
  frameRef,
}: {
  children: ReactNode;
  className?: string;
  frameRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      ref={frameRef}
      className={cn("relative h-full w-full overflow-hidden rounded-2xl bg-mist p-4 text-ink ring-1 ring-line sm:p-5", className)}
      style={{
        backgroundImage: `radial-gradient(${C.line} 1px, transparent 1px)`,
        backgroundSize: "16px 16px",
      }}
    >
      <div className="relative h-full">{children}</div>
    </div>
  );
}

const card = "rounded-xl bg-surface ring-1 ring-line";

/* SEO: "yourbrand.com" climbs the results to #1 ------------------------ */

const competitors = ["shipfast.com", "cargohub.co", "freightline.net"];

function SeoVisual() {
  const CYCLE = 6;
  const { ref, t } = useTick(950, 3);
  const step = t % CYCLE;
  const pos = Math.max(0, 3 - Math.min(step, 3));
  const rows = [...competitors];
  rows.splice(pos, 0, "yourbrand.com");

  return (
    <Frame frameRef={ref}>
      <div className={cn(card, "flex items-center gap-2 rounded-full px-3 py-2 text-[13px] text-slate")}>
        <Search size={14} className="text-brand" />
        <span className="truncate">freight forwarder near me</span>
      </div>
      <ul className="mt-2.5 space-y-1.5">
        {rows.map((r, i) => {
          const brand = r === "yourbrand.com";
          return (
            <motion.li
              key={r}
              layout
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-1.5 text-[13px]",
                brand ? "bg-brand text-white" : "bg-surface text-slate ring-1 ring-line",
              )}
            >
              <span className="w-4 tabular-nums">{i + 1}</span>
              <span className={cn("truncate", brand && "font-semibold")}>{r}</span>
              {brand && i === 0 && (
                <motion.span
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="ml-auto rounded-full bg-surface px-2 py-0.5 text-[13px] font-semibold text-brand"
                >
                  #1
                </motion.span>
              )}
            </motion.li>
          );
        })}
      </ul>
    </Frame>
  );
}

/* AI search: a question is typed, the answer streams, the brand is cited -- */

const prompt = "Who is the most reliable freight partner near me?";

function AiVisual() {
  const L = prompt.length;
  const CYCLE = L + 40;
  const { ref, t } = useTick(55, L + 30);
  const step = t % CYCLE;
  const typed = prompt.slice(0, Math.min(step, L));
  const answer = step - L - 4;
  const bars = [0.95, 0.8, 0.88, 0.55];

  return (
    <Frame frameRef={ref}>
      <div className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-md bg-ink px-3 py-2 text-[13px] leading-snug text-on-ink">
        {typed || " "}
        {step < L && <span className="ml-0.5 inline-block h-3 w-[2px] translate-y-0.5 animate-blink bg-surface" />}
      </div>
      <div className={cn(card, "mt-3 p-3")}>
        <p className="text-[13px] font-medium text-slate">Assistant</p>
        <div className="mt-2 space-y-1.5">
          {bars.map((w, i) => (
            <motion.div
              key={i}
              className="h-2 rounded-full bg-line"
              initial={false}
              animate={{ width: answer > i * 3 ? `${w * 100}%` : "0%" }}
              transition={{ duration: 0.5, ease: ease.out }}
            />
          ))}
        </div>
        <div className="mt-2.5 h-7">
          <AnimatePresence>
            {answer > 14 && (
              <motion.span
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: ease.out }}
                className="inline-flex items-center gap-1.5 rounded-full bg-mist px-2.5 py-1 text-[13px] font-semibold text-ink ring-1 ring-line"
              >
                <BadgeCheck size={14} color={C.mint} /> Your Brand, cited as source
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Frame>
  );
}

/* Social: a post collecting likes and comments ---------------------------- */

function SocialVisual() {
  const { ref, t, live } = useTick(120, 60);
  const likes = 1200 + ((t * 7) % 900);
  const comments = 48 + Math.floor(((t * 7) % 900) / 18);

  return (
    <Frame frameRef={ref}>
      <div className={cn(card, "flex h-full flex-col p-3")}>
        <div className="flex items-center gap-2">
          <div className="size-7 rounded-full" style={{ background: `linear-gradient(135deg, ${C.teal}, ${C.brand})` }} />
          <div className="text-[13px] leading-tight">
            <div className="font-semibold">yourbrand</div>
            <div className="text-slate">Sponsored</div>
          </div>
        </div>
        <div
          className="mt-2.5 min-h-0 flex-1 rounded-lg"
          style={{
            background: `radial-gradient(circle at 75% 30%, ${C.ice} 0, transparent 45%), linear-gradient(135deg, ${C.teal}, ${C.brand})`,
          }}
        />
        <div className="mt-2.5 flex items-center gap-4 text-[13px] text-ink">
          <span className="flex items-center gap-1.5">
            <Heart size={14} fill={C.red} stroke={C.red} />
            <span className="tabular-nums">{likes.toLocaleString("en-US")}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <MessageCircle size={14} className="text-slate" />
            <span className="tabular-nums">{comments}</span>
          </span>
        </div>
      </div>
      {live &&
        [0, 1, 2, 3].map((i) => (
          <motion.span
            key={i}
            aria-hidden
            className="absolute bottom-8"
            style={{ left: `${16 + i * 8}%` }}
            initial={{ y: 0, opacity: 0, scale: 0.6 }}
            animate={{ y: -110, opacity: [0, 1, 0], scale: [0.6, 1.1, 0.9], x: [0, i % 2 ? 10 : -10, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.55, ease: "easeOut" }}
          >
            <Heart size={16} fill={C.red} stroke="none" />
          </motion.span>
        ))}
    </Frame>
  );
}

/* Performance: a live line chart and ROAS ticking up --------------------- */

const chartPath = "M0 90 C 30 85, 45 70, 70 72 S 110 50, 135 55 S 175 30, 200 34 S 245 12, 280 8";

function PerformanceVisual() {
  const gid = useId();
  const { ref, t, live } = useTick(140, 40);
  const roas = 3.1 + ((t % 40) / 40) * 1.7;
  const spend = 12_400 + (t % 40) * 37;
  const loop = { duration: 4, repeat: Infinity, times: [0, 0.5, 0.85, 1] };

  return (
    <Frame frameRef={ref}>
      <div className={cn(card, "flex h-full flex-col p-3")}>
        <div className="flex items-end justify-between">
          <div>
            <div className="text-[13px] text-slate">Return on ad spend</div>
            <div className="font-display text-2xl font-semibold text-brand tabular-nums">{roas.toFixed(2)}x</div>
          </div>
          <div className="text-right text-[13px] text-slate">
            Spend
            <div className="font-medium text-ink tabular-nums">${spend.toLocaleString("en-US")}</div>
          </div>
        </div>
        <svg viewBox="0 0 280 100" className="mt-2 min-h-0 w-full flex-1 overflow-visible" preserveAspectRatio="none">
          <defs>
            <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={C.brand} stopOpacity="0.2" />
              <stop offset="100%" stopColor={C.brand} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[25, 50, 75].map((y) => (
            <line key={y} x1="0" x2="280" y1={y} y2={y} stroke={C.line} vectorEffect="non-scaling-stroke" />
          ))}
          <motion.path
            d={`${chartPath} L 280 100 L 0 100 Z`}
            fill={`url(#${gid})`}
            initial={false}
            animate={live ? { opacity: [0, 1, 1, 0] } : { opacity: 1 }}
            transition={live ? loop : { duration: 0.4 }}
          />
          <motion.path
            d={chartPath}
            fill="none"
            stroke={C.brand}
            strokeWidth="2.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            initial={false}
            animate={live ? { pathLength: [0, 1, 1, 1], opacity: [1, 1, 1, 0] } : { pathLength: 1, opacity: 1 }}
            transition={live ? { ...loop, ease: "easeInOut" } : { duration: 0.4 }}
          />
        </svg>
      </div>
    </Frame>
  );
}

/* Email: a lead travels opened → clicked → sale -------------------------- */

const emailPath = "M 30 70 C 80 10, 120 10, 140 60 S 210 120, 250 50";

function EmailVisual() {
  const { ref, live } = useTick(1000, 0);
  const nodes = [
    { x: 30, y: 70, label: "Opened", Icon: Mail },
    { x: 140, y: 60, label: "Clicked", Icon: MousePointerClick },
    { x: 250, y: 50, label: "Sale", Icon: BadgeCheck },
  ];
  return (
    <Frame frameRef={ref}>
      <div className="text-[13px] font-medium text-slate">Nurture workflow</div>
      <svg viewBox="0 0 280 130" className="mt-1 h-[82%] w-full overflow-visible">
        <path d={emailPath} fill="none" stroke={C.slate} strokeOpacity="0.3" strokeWidth="1.5" strokeDasharray="4 6" />
        <motion.path
          d={emailPath}
          fill="none"
          stroke={C.brand}
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={false}
          animate={live ? { pathLength: [0, 1, 1] } : { pathLength: 1 }}
          transition={live ? { duration: 3, repeat: Infinity, times: [0, 0.8, 1], ease: "easeInOut" } : { duration: 0.4 }}
        />
        {live && (
          <circle r="5" fill={C.teal}>
            <animateMotion dur="3s" repeatCount="indefinite" path={emailPath} keyPoints="0;1;1" keyTimes="0;0.8;1" calcMode="linear" />
          </circle>
        )}
        {nodes.map(({ x, y, label, Icon }, i) => (
          <g key={label} transform={`translate(${x} ${y})`}>
            <motion.circle
              r="16"
              fill="white"
              stroke={C.brand}
              strokeWidth="1.5"
              initial={false}
              animate={live ? { scale: [1, 1.15, 1] } : { scale: 1 }}
              transition={live ? { duration: 3, repeat: Infinity, delay: i * 1.2, times: [0, 0.1, 0.25] } : { duration: 0.3 }}
            />
            <foreignObject x="-8" y="-8" width="16" height="16">
              <Icon size={16} color={C.brand} />
            </foreignObject>
            <text y="36" textAnchor="middle" fontSize="13" fontWeight="500" fill={C.ink}>
              {label}
            </text>
          </g>
        ))}
      </svg>
    </Frame>
  );
}

/* Web development: a page assembles, performance score fills to 100 ----- */

function WebVisual() {
  const CYCLE = 12;
  const { ref, t } = useTick(450, 8);
  const step = t % CYCLE;
  const score = Math.min(100, Math.round((Math.min(step, 8) / 8) * 100));
  const R = 2 * Math.PI * 22;

  const blocks = ["col-span-6 h-3", "col-span-4 h-12", "col-span-2 h-12", "col-span-2 h-8", "col-span-2 h-8", "col-span-2 h-8"];

  return (
    <Frame frameRef={ref}>
      <div className="flex h-full gap-3">
        <div className={cn(card, "flex-1 overflow-hidden")}>
          <div className="flex gap-1 border-b border-line px-2.5 py-2">
            {[C.red, C.amber, C.mint].map((c) => (
              <span key={c} className="size-2 rounded-full" style={{ backgroundColor: c }} />
            ))}
          </div>
          <div className="grid grid-cols-6 gap-1.5 p-2.5">
            {blocks.map((b, i) => (
              <motion.div
                key={i}
                className={cn("rounded", b)}
                style={{ backgroundColor: i === 1 ? C.brand : i === 2 ? C.ice : C.line }}
                initial={false}
                animate={{ opacity: step > i ? 1 : 0, y: step > i ? 0 : 8, scale: step > i ? 1 : 0.92 }}
                transition={{ duration: 0.5, ease: ease.out }}
              />
            ))}
          </div>
        </div>
        <div className={cn(card, "flex w-[36%] flex-col items-center justify-center gap-1")}>
          <div className="relative grid size-20 place-items-center">
            <svg viewBox="0 0 56 56" className="absolute inset-0 size-full -rotate-90">
              <circle cx="28" cy="28" r="22" fill="none" stroke={C.line} strokeWidth="5" />
              <motion.circle
                cx="28"
                cy="28"
                r="22"
                fill="none"
                stroke={score === 100 ? C.mint : C.brand}
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={R}
                initial={false}
                animate={{ strokeDashoffset: R * (1 - score / 100) }}
                transition={{ duration: 0.45, ease: "easeOut" }}
              />
            </svg>
            <span className="relative font-display text-lg font-semibold tabular-nums">{score}</span>
          </div>
          <div className="text-[13px] text-slate">Performance</div>
        </div>
      </div>
    </Frame>
  );
}

/* Leads: visitors fall through a funnel, qualified ones reach the CRM ---- */

function LeadsVisual() {
  const { ref, t, live } = useTick(700, 12);
  const qualified = 24 + t;
  const particles = Array.from({ length: 9 });

  return (
    <Frame frameRef={ref}>
      <div className="flex h-full flex-col">
        <svg viewBox="0 0 280 120" className="min-h-0 w-full flex-1 overflow-visible">
          <path
            d="M 40 6 L 240 6 L 160 80 L 160 112 L 120 112 L 120 80 Z"
            fill={C.brand}
            fillOpacity="0.06"
            stroke={C.brand}
            strokeOpacity="0.45"
          />
          {live &&
            particles.map((_, i) => {
              const pass = i % 3 === 0;
              const x0 = 55 + i * 21;
              return (
                <motion.circle
                  key={i}
                  r="3.5"
                  fill={pass ? C.brand : C.slate}
                  initial={{ cx: x0, cy: 0, opacity: 0 }}
                  animate={
                    pass
                      ? { cx: [x0, 140, 140], cy: [0, 80, 118], opacity: [0, 1, 1, 0] }
                      : {
                          cx: [x0, x0 + (x0 < 140 ? 12 : -12), x0 + (x0 < 140 ? 30 : -30)],
                          cy: [0, 36, 56],
                          opacity: [0, 0.45, 0],
                        }
                  }
                  transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.27, ease: "easeIn" }}
                />
              );
            })}
        </svg>
        <div className={cn(card, "mt-2 flex items-center justify-between px-3 py-2 text-[13px]")}>
          <span className="text-slate">Qualified in CRM</span>
          <span className="relative h-5 overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={qualified}
                className="block font-display text-[15px] font-semibold text-brand tabular-nums"
                initial={{ y: "100%" }}
                animate={{ y: "0%" }}
                exit={{ y: "-100%" }}
                transition={{ duration: 0.4, ease: ease.out }}
              >
                {qualified}
              </motion.span>
            </AnimatePresence>
          </span>
        </div>
      </div>
    </Frame>
  );
}

const map: Record<ServiceKey, () => React.JSX.Element> = {
  seo: SeoVisual,
  ai: AiVisual,
  social: SocialVisual,
  performance: PerformanceVisual,
  email: EmailVisual,
  webdev: WebVisual,
  leads: LeadsVisual,
};

export function ServiceVisual({ service }: { service: ServiceKey; accent?: string }) {
  const V = map[service];
  return <V />;
}
