"use client";

import { motion, useInView } from "motion/react";
import { MapPin, Search } from "lucide-react";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * "Before" side of the comparison split: a classic results page. The brand is
 * one blue link among many and the customer still has to choose. Fills its
 * stage (absolute inset-0 parent). Neutral, location-free example copy.
 */
const QUERY = "best freight forwarder near me";

const ROWS = [
  { site: "businessdirectory.com", title: "Top 20 freight forwarders (updated list)", snippet: "Compare logistics companies, read reviews and request quotes." },
  { site: "competitor-logistics.com", title: "Cargo and shipping services | Get a quote", snippet: "International shipping and customs clearance services." },
  { site: "yourbrand.com", title: "Your brand | International freight forwarding", snippet: "Air, sea and road freight with tracked delivery.", brand: true },
  { site: "marketplace.example", title: "Freight forwarding: find providers near you", snippet: "Browse verified providers and compare pricing." },
  { site: "forum.example", title: "Which freight company do you use?", snippet: "Community thread comparing providers and recommendations." },
  { site: "another-cargo.example", title: "Freight and cargo solutions for business", snippet: "Door to door delivery and warehousing." },
];

export function CompareSerp() {
  const ref = useRef<HTMLDivElement>(null);
  const live = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useSafeReducedMotion();

  return (
    <div ref={ref} className="keep-light absolute inset-0 flex flex-col bg-surface text-ink">
      {/* browser chrome */}
      <div className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-6">
        <span aria-hidden className="hidden gap-1.5 sm:flex">
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
        </span>
        <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-full border border-line bg-mist px-4 py-2 text-[14px] sm:max-w-[30rem]">
          <Search size={15} className="shrink-0 text-slate" aria-hidden />
          <span className="truncate">{QUERY}</span>
        </div>
      </div>
      <div className="flex gap-5 border-b border-line px-4 pt-2 pb-2 text-[13px] text-slate sm:px-6">
        <span className="border-b-2 border-brand pb-1.5 font-medium text-brand">All</span>
        <span>Maps</span>
        <span>News</span>
        <span>Images</span>
      </div>

      <div className="grid min-h-0 flex-1 gap-5 overflow-hidden px-4 py-4 sm:px-6 lg:grid-cols-[1.55fr_1fr]">
        <ol className="min-w-0 space-y-2 sm:space-y-3">
          {ROWS.map((r, i) => (
            <motion.li
              key={r.site}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={live || reduce ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.5, delay: 0.1 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className={cn("rounded-xl px-3 py-1.5", r.brand && "ring-1 ring-line")}
            >
              <p className="flex items-center gap-2 text-[13px] text-slate">
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full text-[13px]",
                    r.brand ? "bg-brand text-white" : "bg-mist",
                  )}
                >
                  {i + 1}
                </span>
                <span className="truncate">{r.site}</span>
              </p>
              <p className={cn("mt-0.5 truncate text-[15px] leading-snug", r.brand ? "font-semibold text-brand" : "text-[#1a0dab]")}>
                {r.title}
              </p>
              <p className="truncate text-[13px] text-slate">{r.snippet}</p>
            </motion.li>
          ))}
        </ol>

        {/* map pack */}
        <div className="hidden min-h-0 flex-col gap-3 lg:flex">
          <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl border border-line bg-[#EEF2F6]">
            <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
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
              { x: "22%", y: "32%" },
              { x: "68%", y: "26%" },
              { x: "48%", y: "56%" },
              { x: "80%", y: "66%" },
            ].map((p, i) => (
              <MapPin
                key={i}
                size={22}
                aria-hidden
                className="absolute -translate-x-1/2 -translate-y-full fill-slate/25 text-slate"
                style={{ left: p.x, top: p.y }}
              />
            ))}
          </div>
          <div className="rounded-2xl border border-line bg-surface p-3.5">
            <p className="text-[13px] text-slate">Local results</p>
            <p className="mt-1 text-[15px] leading-snug text-ink">Four similar pins. Which one gets the call?</p>
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        {/* in the split, kept inside the part left of the handle at rest (38%) */}
        <p className="flex items-baseline gap-3 px-4 py-3 text-[15px] leading-snug text-slate sm:max-w-[38%] sm:pr-2 sm:pl-6">
          <span className="mono-label shrink-0 text-ink">Before</span>
          <span>
            You are <span className="em-serif text-[1.15em] text-ink">one link among many.</span> The customer has to choose.
          </span>
        </p>
      </div>
    </div>
  );
}
