"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { MapPin, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/lib/use-hydrated";

/**
 * Traditional search mock (v2): the brand climbs the results to #1 and drops
 * into the map pack. Neutral, location-free example copy.
 */
type Row = { id: string; site: string; title: string; snippet: string };

const ROWS: Record<string, Row> = {
  brand: {
    id: "brand",
    site: "yourbrand.com",
    title: "Your brand | International freight forwarding",
    snippet: "Air, sea and road freight with tracked delivery and same-day quotes.",
  },
  dir: {
    id: "dir",
    site: "businessdirectory.com",
    title: "Top 20 freight forwarders (updated list)",
    snippet: "Compare logistics companies, read reviews and request quotes.",
  },
  comp: {
    id: "comp",
    site: "competitor-logistics.com",
    title: "Cargo and shipping services | Get a quote",
    snippet: "International shipping and customs clearance services.",
  },
  market: {
    id: "market",
    site: "marketplace.example",
    title: "Freight forwarding: find providers near you",
    snippet: "Browse verified providers and compare pricing.",
  },
  forum: {
    id: "forum",
    site: "forum.example",
    title: "Which freight company do you use for regular shipments?",
    snippet: "Community thread comparing providers and recommendations.",
  },
};

const ORDERS = [
  ["dir", "comp", "market", "brand", "forum"],
  ["dir", "comp", "brand", "market", "forum"],
  ["dir", "brand", "comp", "market", "forum"],
  ["brand", "dir", "comp", "market", "forum"],
];

export function CompareSerp() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const live = useInView(ref, { margin: "100px" });
  const hydrated = useHydrated();
  const [played, setStep] = useState(0);
  // reduced motion jumps to the final order, after hydration so SSR matches
  const step = hydrated && reduce ? ORDERS.length - 1 : played;

  useEffect(() => {
    if (reduce || !live || step >= ORDERS.length - 1) return;
    const t = setTimeout(() => setStep((s) => s + 1), step === 0 ? 1200 : 950);
    return () => clearTimeout(t);
  }, [step, reduce, live]);

  const settled = step === ORDERS.length - 1;

  return (
    <div ref={ref} className="grid gap-2 sm:gap-3 lg:grid-cols-[1.5fr_1fr]">
      {/* results page */}
      <div className="rounded-[20px] border border-line bg-white p-4 shadow-[var(--shadow-card)] sm:p-6">
        <div className="flex items-center gap-3 rounded-full border border-line bg-mist px-4 py-2.5 text-[15px] text-ink">
          <Search size={16} className="shrink-0 text-slate" aria-hidden />
          <span className="truncate">best freight forwarder near me</span>
        </div>
        <div className="mt-2 flex gap-5 border-b border-line px-2 pt-2 pb-2 text-[13px] text-slate">
          <span className="border-b-2 border-brand pb-1.5 font-medium text-brand">All</span>
          <span>Maps</span>
          <span>News</span>
          <span>Images</span>
        </div>
        <ol className="mt-3 space-y-1">
          {ORDERS[step].map((id, i) => {
            const r = ROWS[id];
            const isBrand = id === "brand";
            const top = isBrand && settled;
            return (
              <motion.li
                key={id}
                layout={!reduce}
                transition={{ type: "spring", stiffness: 260, damping: 30 }}
                className={cn(
                  "relative rounded-xl px-3 py-2.5 transition-colors duration-500",
                  top ? "bg-ice/35 ring-1 ring-brand/25" : "bg-white",
                )}
              >
                {top && (
                  <motion.span
                    initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 20 }}
                    className="absolute top-2.5 right-3 rounded-full bg-brand px-2.5 py-0.5 text-[13px] font-medium text-white"
                  >
                    Ranking #1
                  </motion.span>
                )}
                <div className="flex items-center gap-2 text-[13px] text-slate">
                  <span
                    className={cn(
                      "grid size-5 place-items-center rounded-full text-[13px] font-semibold",
                      isBrand ? "bg-brand text-white" : "bg-mist text-slate",
                    )}
                  >
                    {i + 1}
                  </span>
                  {r.site}
                </div>
                <p className={cn("mt-1 text-[15px] leading-snug", isBrand ? "pr-24 font-semibold text-brand" : "text-[#1a0dab]")}>
                  {r.title}
                </p>
                <p className="mt-0.5 line-clamp-1 text-[13px] text-slate">{r.snippet}</p>
              </motion.li>
            );
          })}
        </ol>
      </div>

      {/* map pack */}
      <div className="flex flex-col gap-2 sm:gap-3">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] border border-line bg-[#EEF2F6]">
          <svg viewBox="0 0 400 300" className="absolute inset-0 size-full" aria-hidden>
            <rect width="400" height="300" fill="#EEF2F6" />
            <path d="M-10 210 C 90 180, 160 240, 260 190 S 380 140, 420 160" stroke="#CDEFF8" strokeWidth="26" fill="none" />
            {[40, 110, 190, 270, 340].map((x) => (
              <line key={x} x1={x} y1="0" x2={x + 30} y2="300" stroke="#fff" strokeWidth="6" />
            ))}
            {[50, 120, 250].map((y) => (
              <line key={y} x1="0" y1={y} x2="400" y2={y - 20} stroke="#fff" strokeWidth="5" />
            ))}
            <rect x="140" y="60" width="60" height="40" rx="6" fill="#DCEFE6" />
            <rect x="290" y="210" width="70" height="50" rx="6" fill="#DCEFE6" />
          </svg>
          {[
            { x: "22%", y: "30%" },
            { x: "70%", y: "24%" },
            { x: "80%", y: "62%" },
          ].map((p, i) => (
            <MapPin
              key={i}
              size={22}
              aria-hidden
              className="absolute -translate-x-1/2 -translate-y-full fill-slate/25 text-slate"
              style={{ left: p.x, top: p.y }}
            />
          ))}
          <div className="absolute" style={{ left: "47%", top: "52%" }}>
            <motion.span
              aria-hidden
              className="absolute -top-1 left-0 size-3 -translate-x-1/2 rounded-full bg-brand/40"
              initial={{ scale: 0, opacity: 0 }}
              animate={reduce || !live ? { scale: 3, opacity: 0.3 } : { scale: [0, 5], opacity: [0.7, 0] }}
              transition={reduce || !live ? { duration: 0.3 } : { duration: 1.8, repeat: Infinity, delay: 1.2 }}
            />
            {/* soft contact shadow as a gradient (no drop-shadow filter on an animated element) */}
            <span
              aria-hidden
              className="absolute -top-1 left-0 h-2 w-6 -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(6,22,63,0.35),transparent)]"
            />
            <motion.div
              initial={reduce ? false : { y: -120, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.6 }}
              className="-translate-x-1/2 -translate-y-full"
            >
              <MapPin size={38} aria-hidden className="fill-brand text-white" strokeWidth={1.5} />
            </motion.div>
          </div>
        </div>
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-[20px] border border-line bg-white p-4 shadow-[var(--shadow-card)]"
        >
          <p className="text-[13px] text-slate">Google Maps visibility</p>
          <p className="mt-1 font-display text-[17px] font-semibold text-ink">Your brand</p>
          <p className="mt-1 text-[15px] leading-snug text-slate">First in the local pack for nearby searches</p>
        </motion.div>
      </div>
    </div>
  );
}
