"use client";

import { motion, useReducedMotion, useInView } from "motion/react";
import { MapPin, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Row = { id: string; site: string; title: string; snippet: string };

const ROWS: Record<string, Row> = {
  brand: {
    id: "brand",
    site: "yourbrand.com",
    title: "Your brand | Freight forwarding across the GCC",
    snippet: "Air, sea and road freight out of Dubai with tracked delivery and same-day quotes.",
  },
  dir: {
    id: "dir",
    site: "businessdirectory.ae",
    title: "Top 20 freight forwarders in Dubai (updated list)",
    snippet: "Compare logistics companies, read reviews and request quotes…",
  },
  comp: {
    id: "comp",
    site: "competitor-logistics.com",
    title: "Cargo services in the UAE | Get a quote",
    snippet: "International shipping and customs clearance services…",
  },
  market: {
    id: "market",
    site: "marketplace.example",
    title: "Freight forwarding: find providers near you",
    snippet: "Browse verified providers and compare pricing…",
  },
  forum: {
    id: "forum",
    site: "forum.example",
    title: "Which freight company do you use for GCC shipments?",
    snippet: "Community thread comparing providers and recommendations…",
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
  const [step, setStep] = useState(reduce ? ORDERS.length - 1 : 0);

  useEffect(() => {
    if (reduce || !live || step >= ORDERS.length - 1) return;
    const t = setTimeout(() => setStep((s) => s + 1), step === 0 ? 1200 : 950);
    return () => clearTimeout(t);
  }, [step, reduce, live]);

  const settled = step === ORDERS.length - 1;

  return (
    <div ref={ref} className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
      {/* SERP */}
      <div className="rounded-2xl border border-ink/10 bg-white p-4 shadow-[0_30px_80px_-40px_rgba(8,8,28,0.35)] sm:p-6">
        <div className="flex items-center gap-3 rounded-full border border-ink/10 bg-paper px-4 py-2.5 text-[15px] text-ink/80">
          <Search size={16} className="text-ink/70" />
          <span>best freight forwarder in Dubai</span>
        </div>
        <div className="mt-2 flex gap-5 border-b border-ink/10 px-2 pt-2 pb-2 text-[13px] text-ink/70">
          <span className="border-b-2 border-cobalt pb-1.5 text-cobalt">All</span>
          <span>Maps</span>
          <span>News</span>
          <span>Images</span>
        </div>
        <ol className="mt-3 space-y-1">
          {ORDERS[step].map((id, i) => {
            const r = ROWS[id];
            const isBrand = id === "brand";
            return (
              <motion.li
                key={id}
                layout
                transition={{ type: "spring", stiffness: 260, damping: 30 }}
                className={cn(
                  "relative rounded-xl px-3 py-2.5",
                  isBrand && settled && "bg-signal/25",
                )}
              >
                {isBrand && settled && (
                  <motion.span
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 18 }}
                    className="absolute top-2.5 right-3 rounded-full bg-ink px-2.5 py-0.5 text-[13px] font-medium text-signal"
                  >
                    Ranking #1
                  </motion.span>
                )}
                <div className="flex items-center gap-2 text-[13px] text-ink/70">
                  <span
                    className={cn(
                      "grid size-5 place-items-center rounded-full text-[13px] font-semibold",
                      isBrand ? "bg-cobalt text-white" : "bg-ink/10 text-ink/70",
                    )}
                  >
                    {i + 1}
                  </span>
                  {r.site}
                </div>
                <p className={cn("mt-1 text-[15px] leading-snug", isBrand ? "font-semibold text-cobalt" : "text-[#1a0dab]/80")}>
                  {r.title}
                </p>
                <p className="mt-0.5 line-clamp-1 text-[13px] text-ink/70">{r.snippet}</p>
              </motion.li>
            );
          })}
        </ol>
      </div>

      {/* Map pack */}
      <div className="flex flex-col gap-4">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-ink/10 bg-[#e8ecf2]">
          <svg viewBox="0 0 400 300" className="absolute inset-0 size-full" aria-hidden>
            <rect width="400" height="300" fill="#e8ecf2" />
            <path d="M-10 210 C 90 180, 160 240, 260 190 S 380 140, 420 160" stroke="#bcd3f2" strokeWidth="26" fill="none" />
            {[40, 110, 190, 270, 340].map((x) => (
              <line key={x} x1={x} y1="0" x2={x + 30} y2="300" stroke="#fff" strokeWidth="6" />
            ))}
            {[50, 120, 250].map((y) => (
              <line key={y} x1="0" y1={y} x2="400" y2={y - 20} stroke="#fff" strokeWidth="5" />
            ))}
            <rect x="140" y="60" width="60" height="40" rx="6" fill="#d6e8d1" />
            <rect x="290" y="210" width="70" height="50" rx="6" fill="#d6e8d1" />
          </svg>
          {[
            { x: "22%", y: "30%" },
            { x: "70%", y: "24%" },
            { x: "80%", y: "62%" },
          ].map((p, i) => (
            <MapPin
              key={i}
              size={22}
              className="absolute -translate-x-1/2 -translate-y-full fill-ink/30 text-ink/70"
              style={{ left: p.x, top: p.y }}
            />
          ))}
          <div className="absolute" style={{ left: "47%", top: "52%" }}>
            <motion.span
              aria-hidden
              className="absolute -top-1 left-0 size-3 -translate-x-1/2 rounded-full bg-cobalt/40"
              initial={{ scale: 0, opacity: 0 }}
              animate={reduce || !live ? { scale: 3, opacity: 0.3 } : { scale: [0, 5], opacity: [0.7, 0] }}
              transition={reduce || !live ? { duration: 0.3 } : { duration: 1.8, repeat: Infinity, delay: 1.2 }}
            />
            <motion.div
              initial={reduce ? false : { y: -120, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.6 }}
              className="-translate-x-1/2 -translate-y-full"
            >
              <MapPin size={38} className="fill-cobalt text-white drop-shadow-lg" strokeWidth={1.5} />
            </motion.div>
          </div>
        </div>
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.6 }}
          className="rounded-2xl border border-ink/10 bg-white p-4"
        >
          <p className="text-[13px] text-ink/70">Google Maps visibility</p>
          <p className="mt-1 font-display text-base font-semibold text-ink">Your brand</p>
          <p className="mt-1 text-sm text-ink/70">First in the local pack for nearby searches</p>
        </motion.div>
      </div>
    </div>
  );
}
