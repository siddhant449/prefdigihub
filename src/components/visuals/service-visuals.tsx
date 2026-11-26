"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Heart, MessageCircle, Search, Sparkles, Mail, MousePointerClick, BadgeCheck } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ServiceKey } from "@/lib/content";
import { cn, easeOutExpo } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Shared loop clock: ticks only while the visual is in view.          */
/* Reduced motion → frozen on the "finished" frame.                    */
/* ------------------------------------------------------------------ */

function useTick(interval: number, finalTick: number) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -5% 0px" });
  const reduce = useReducedMotion();
  const [t, setT] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const id = window.setInterval(() => setT((v) => v + 1), interval);
    return () => window.clearInterval(id);
  }, [inView, reduce, interval]);

  return { ref, t: reduce ? finalTick : t, live: inView && !reduce };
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
      className={cn(
        "relative h-full w-full overflow-hidden rounded-2xl bg-ink-2 p-5 text-white ring-1 ring-white/10",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-40" />
      <div className="relative h-full">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* SEO — "Your brand" climbs the results to #1                         */
/* ------------------------------------------------------------------ */

const competitors = ["globalfreight.ae", "shipfast.com", "cargohub.co", "dxblogistics.net"];

function SeoVisual({ accent }: { accent: string }) {
  const CYCLE = 7;
  const { ref, t } = useTick(900, 4);
  const step = t % CYCLE;
  const pos = Math.max(0, 4 - Math.min(step, 4));
  const rows = [...competitors];
  rows.splice(pos, 0, "yourbrand.com");

  return (
    <Frame frameRef={ref}>
      <div className="flex items-center gap-2 rounded-full bg-white/[0.06] px-3 py-2 text-[13px] text-white/70 ring-1 ring-white/10">
        <Search size={13} />
        <span>freight forwarder dubai</span>
      </div>
      <ul className="mt-3 space-y-1.5">
        {rows.map((r, i) => {
          const brand = r === "yourbrand.com";
          return (
            <motion.li
              key={r}
              layout
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-1.5 text-[13px]",
                brand ? "text-ink" : "bg-white/[0.03] text-white/70",
              )}
              style={brand ? { backgroundColor: accent === "#4D4DFF" ? "#FFE94A" : accent } : undefined}
            >
              <span className="w-4 tabular-nums opacity-70">{i + 1}</span>
              <span className={cn("truncate", brand && "font-semibold")}>{r}</span>
              {brand && i === 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="ml-auto rounded-full bg-ink px-2 py-0.5 text-[13px] text-signal"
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

/* ------------------------------------------------------------------ */
/* AI Search — prompt types, answer streams, brand gets cited          */
/* ------------------------------------------------------------------ */

const prompt = "Who's the most reliable freight partner in Dubai?";

function AiVisual({ accent }: { accent: string }) {
  const L = prompt.length;
  const CYCLE = L + 40;
  const { ref, t } = useTick(55, L + 30);
  const step = t % CYCLE;
  const typed = prompt.slice(0, Math.min(step, L));
  const answer = step - L - 4;
  const bars = [0.95, 0.82, 0.9, 0.6];

  return (
    <Frame frameRef={ref}>
      <div className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-md bg-white/10 px-3 py-2 text-[13px] leading-snug">
        {typed}
        {step < L && <span className="ml-0.5 inline-block h-3 w-[2px] translate-y-0.5 animate-blink bg-white" />}
      </div>
      <div className="mt-3 flex gap-2.5">
        <div className="grid size-6 shrink-0 place-items-center rounded-full" style={{ backgroundColor: accent }}>
          <Sparkles size={12} className="text-ink" />
        </div>
        <div className="flex-1 space-y-1.5 pt-1">
          {bars.map((w, i) => (
            <motion.div
              key={i}
              className="h-2 rounded-full bg-white/15"
              initial={false}
              animate={{ width: answer > i * 3 ? `${w * 100}%` : "0%" }}
              transition={{ duration: 0.5, ease: easeOutExpo }}
            />
          ))}
          <AnimatePresence>
            {answer > 14 && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-signal px-2.5 py-1 text-[13px] font-semibold text-ink"
              >
                <BadgeCheck size={12} /> Your Brand, cited as source
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* Social — a post collecting likes, comments and floating hearts      */
/* ------------------------------------------------------------------ */

function SocialVisual({ accent }: { accent: string }) {
  const { ref, t, live } = useTick(120, 60);
  const likes = 1200 + ((t * 7) % 900);
  const comments = 48 + Math.floor(((t * 7) % 900) / 18);

  return (
    <Frame frameRef={ref}>
      <div className="flex items-center gap-2">
        <div className="size-7 rounded-full" style={{ background: `conic-gradient(${accent}, #FFE94A, ${accent})` }} />
        <div className="text-[13px] leading-tight">
          <div className="font-semibold">yourbrand</div>
          <div className="text-white/65">Sponsored</div>
        </div>
      </div>
      <div
        className="mt-3 h-[52%] rounded-xl"
        style={{
          background: `radial-gradient(circle at 30% 30%, ${accent}, transparent 60%), radial-gradient(circle at 80% 70%, #2B2BFF, transparent 55%), #1a1a3d`,
        }}
      />
      <div className="mt-3 flex items-center gap-4 text-[13px] text-white/80">
        <span className="flex items-center gap-1.5">
          <Heart size={14} fill={accent} stroke={accent} />
          <span className="tabular-nums">{likes.toLocaleString("en-US")}</span>
        </span>
        <span className="flex items-center gap-1.5">
          <MessageCircle size={14} />
          <span className="tabular-nums">{comments}</span>
        </span>
      </div>
      {live &&
        [0, 1, 2, 3].map((i) => (
          <motion.span
            key={i}
            className="absolute bottom-6"
            style={{ left: `${18 + i * 9}%` }}
            initial={{ y: 0, opacity: 0, scale: 0.6 }}
            animate={{ y: -120, opacity: [0, 1, 0], scale: [0.6, 1.1, 0.9], x: [0, i % 2 ? 10 : -10, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.55, ease: "easeOut" }}
          >
            <Heart size={16} fill={accent} stroke="none" />
          </motion.span>
        ))}
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* Performance — live line chart + ROAS ticking                        */
/* ------------------------------------------------------------------ */

const chartPath = "M0 90 C 30 85, 45 70, 70 72 S 110 50, 135 55 S 175 30, 200 34 S 245 12, 280 8";

function PerformanceVisual({ accent }: { accent: string }) {
  const { ref, t, live } = useTick(140, 40);
  const roas = 3.1 + ((t % 40) / 40) * 1.7;
  const spend = 12_400 + (t % 40) * 37;

  return (
    <Frame frameRef={ref}>
      <div className="flex items-end justify-between">
        <div>
          <div className="text-[13px] text-white/65">Return on ad spend</div>
          <div className="font-display text-2xl tabular-nums" style={{ color: accent }}>
            {roas.toFixed(2)}x
          </div>
        </div>
        <div className="text-right text-[13px] text-white/65">
          Spend
          <div className="text-[13px] text-white/80 tabular-nums">AED {spend.toLocaleString("en-US")}</div>
        </div>
      </div>
      <svg viewBox="0 0 280 100" className="mt-3 h-[58%] w-full overflow-visible" preserveAspectRatio="none">
        <defs>
          <linearGradient id="perf-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.35" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[25, 50, 75].map((y) => (
          <line key={y} x1="0" x2="280" y1={y} y2={y} stroke="white" strokeOpacity="0.06" />
        ))}
        <motion.path
          d={`${chartPath} L 280 100 L 0 100 Z`}
          fill="url(#perf-fill)"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: 4, repeat: live ? Infinity : 0, times: [0, 0.5, 0.85, 1] }}
        />
        <motion.path
          d={chartPath}
          fill="none"
          stroke={accent}
          strokeWidth="2.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: live ? [0, 1, 1, 1] : 1, opacity: live ? [1, 1, 1, 0] : 1 }}
          transition={{ duration: 4, repeat: live ? Infinity : 0, times: [0, 0.5, 0.85, 1], ease: "easeInOut" }}
        />
      </svg>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* Email — a lead travels open → click → sale                          */
/* ------------------------------------------------------------------ */

const emailPath = "M 30 70 C 80 10, 120 10, 140 60 S 210 120, 250 50";

function EmailVisual({ accent }: { accent: string }) {
  const { ref, live } = useTick(1000, 0);
  const nodes = [
    { x: 30, y: 70, label: "Opened", Icon: Mail },
    { x: 140, y: 60, label: "Clicked", Icon: MousePointerClick },
    { x: 250, y: 50, label: "Sale", Icon: BadgeCheck },
  ];
  return (
    <Frame frameRef={ref}>
      <div className="text-[13px] text-white/65">Nurture workflow</div>
      <svg viewBox="0 0 280 130" className="mt-2 h-[78%] w-full overflow-visible">
        <path d={emailPath} fill="none" stroke="white" strokeOpacity="0.15" strokeWidth="2" strokeDasharray="4 6" />
        <motion.path
          d={emailPath}
          fill="none"
          stroke={accent}
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: live ? [0, 1, 1] : 1 }}
          transition={{ duration: 3, repeat: live ? Infinity : 0, times: [0, 0.8, 1], ease: "easeInOut" }}
        />
        {live && (
          <circle r="5" fill="#FFE94A">
            <animateMotion dur="3s" repeatCount="indefinite" path={emailPath} keyPoints="0;1;1" keyTimes="0;0.8;1" calcMode="linear" />
          </circle>
        )}
        {nodes.map(({ x, y, label, Icon }, i) => (
          <g key={label} transform={`translate(${x} ${y})`}>
            <motion.circle
              r="15"
              fill="#1a1a3d"
              stroke={accent}
              strokeWidth="1.5"
              animate={live ? { scale: [1, 1.18, 1] } : { scale: 1 }}
              transition={{ duration: 3, repeat: Infinity, delay: i * 1.2, times: [0, 0.1, 0.25] }}
            />
            <foreignObject x="-8" y="-8" width="16" height="16">
              <Icon size={16} color={accent} />
            </foreignObject>
            <text y="33" textAnchor="middle" fontSize="12" fill="white" fillOpacity="0.85">
              {label}
            </text>
          </g>
        ))}
      </svg>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* Web dev — browser assembles, performance score fills to 100         */
/* ------------------------------------------------------------------ */

function WebVisual({ accent }: { accent: string }) {
  const CYCLE = 12;
  const { ref, t } = useTick(450, 8);
  const step = t % CYCLE;
  const score = Math.min(100, Math.round((Math.min(step, 8) / 8) * 100));
  const C = 2 * Math.PI * 22;

  const blocks = [
    "col-span-6 h-3",
    "col-span-4 h-12",
    "col-span-2 h-12",
    "col-span-2 h-8",
    "col-span-2 h-8",
    "col-span-2 h-8",
  ];

  return (
    <Frame frameRef={ref} className="p-4">
      <div className="flex h-full gap-3">
        <div className="flex-1 overflow-hidden rounded-lg bg-ink ring-1 ring-white/10">
          <div className="flex gap-1 border-b border-white/10 px-2 py-1.5">
            {["#FF6B5B", "#FFE94A", "#3EE6A8"].map((c) => (
              <span key={c} className="size-1.5 rounded-full" style={{ backgroundColor: c }} />
            ))}
          </div>
          <div className="grid grid-cols-6 gap-1.5 p-2">
            {blocks.map((b, i) => (
              <motion.div
                key={i}
                className={cn("rounded", b)}
                style={{ backgroundColor: i === 1 ? accent : "rgba(255,255,255,0.12)" }}
                initial={false}
                animate={{ opacity: step > i ? 1 : 0, y: step > i ? 0 : 8, scale: step > i ? 1 : 0.92 }}
                transition={{ duration: 0.5, ease: easeOutExpo }}
              />
            ))}
          </div>
        </div>
        <div className="flex w-[34%] flex-col items-center justify-center">
          <svg viewBox="0 0 56 56" className="size-20 -rotate-90">
            <circle cx="28" cy="28" r="22" fill="none" stroke="white" strokeOpacity="0.1" strokeWidth="5" />
            <motion.circle
              cx="28"
              cy="28"
              r="22"
              fill="none"
              stroke={score === 100 ? "#3EE6A8" : accent}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={C}
              animate={{ strokeDashoffset: C * (1 - score / 100) }}
              transition={{ duration: 0.45, ease: "easeOut" }}
            />
          </svg>
          <div className="-mt-[3.3rem] mb-8 font-display text-lg tabular-nums">{score}</div>
          <div className="text-[13px] text-white/70">Performance</div>
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* Leads — visitors fall through a funnel; qualified ones reach CRM    */
/* ------------------------------------------------------------------ */

function LeadsVisual({ accent }: { accent: string }) {
  const { ref, t, live } = useTick(700, 12);
  const qualified = 24 + t;
  const particles = Array.from({ length: 9 });

  return (
    <Frame frameRef={ref}>
      <svg viewBox="0 0 280 120" className="h-[70%] w-full overflow-visible">
        <path d="M 40 6 L 240 6 L 160 80 L 160 112 L 120 112 L 120 80 Z" fill={accent} fillOpacity="0.08" stroke={accent} strokeOpacity="0.5" />
        {live &&
          particles.map((_, i) => {
            const pass = i % 3 === 0;
            const x0 = 55 + i * 21;
            return (
              <motion.circle
                key={i}
                r="3.2"
                fill={pass ? "#FFE94A" : "white"}
                initial={{ cx: x0, cy: 0, opacity: 0 }}
                animate={
                  pass
                    ? { cx: [x0, 140, 140], cy: [0, 80, 118], opacity: [0, 1, 1, 0] }
                    : { cx: [x0, x0 + (x0 < 140 ? 12 : -12), x0 + (x0 < 140 ? 30 : -30)], cy: [0, 36, 56], opacity: [0, 0.7, 0] }
                }
                transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.27, ease: "easeIn" }}
              />
            );
          })}
      </svg>
      <div className="mt-1 flex items-center justify-between rounded-lg bg-white/[0.06] px-3 py-2 text-[13px] ring-1 ring-white/10">
        <span className="text-white/70">Qualified in CRM</span>
        <motion.span
          key={qualified}
          initial={{ y: -8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="font-display tabular-nums"
          style={{ color: accent }}
        >
          {qualified}
        </motion.span>
      </div>
    </Frame>
  );
}

const map: Record<ServiceKey, (p: { accent: string }) => React.JSX.Element> = {
  seo: SeoVisual,
  ai: AiVisual,
  social: SocialVisual,
  performance: PerformanceVisual,
  email: EmailVisual,
  webdev: WebVisual,
  leads: LeadsVisual,
};

export function ServiceVisual({ service, accent }: { service: ServiceKey; accent: string }) {
  const V = map[service];
  return <V accent={accent} />;
}
