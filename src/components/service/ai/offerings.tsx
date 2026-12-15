"use client";

import { motion } from "motion/react";
import { ArrowDown } from "lucide-react";
import type { ServicePageProps } from "../pages/types";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { inViewMargin } from "@/lib/motion";
import { Heading, Rise, pad2 } from "../parts";
import { PhoneList } from "../phone-list";
import { Columns, Glow } from "@/components/ui/atmosphere";

/** What each capability covers, as short list items (condensed from the page's offering texts). */
const COVERS: Record<string, string[]> = {
  "Technical SEO and AI Crawlability": ["Technical audits", "Crawl and indexation review", "Internal linking", "Structured data"],
  "Answer-Focused Content": ["Question and intent research", "Answer-ready page structures", "Topic mapping", "Editorial direction"],
  "Entity and Knowledge Optimization": ["Brand and organization details", "Service information", "Schema recommendations", "Source review"],
  "Authority and Citation Readiness": ["Authority gap analysis", "Source-worthy content plans", "Digital PR opportunities", "Brand consistency"],
  "Local and Business Discovery": ["Local SEO", "Google Business Profile review", "Consistent business details", "Location and service content"],
  "AI Visibility Monitoring": ["AI query monitoring", "Brand and competitor reviews", "Citation checks", "Search trend reporting"],
  "Content Refresh": ["Content quality audits", "Outdated information review", "On-page optimization", "Internal linking updates"],
  "Strategy and Consulting": ["Opportunity assessment", "Competitive research", "Prioritized action plans", "Guidance for your team"],
};

/**
 * 02 AI offerings, after Darkroom's capability columns: a full-width
 * uppercase statement with a short note under its right edge, then the
 * capabilities as four columns of short lists. Items fade in down each
 * column; hovering an item marks it with a small brand square.
 */
export function AiOfferings({ page }: ServicePageProps) {
  const { offerings } = page;
  const reduce = useSafeReducedMotion();
  return (
    <section id="offerings" className="relative scroll-mt-24 overflow-clip bg-surface py-[clamp(4rem,11svh,7rem)] max-md:py-12 text-ink">
      <Columns count={4} />
      <Glow tone="ice" className="-top-[18vw] -right-[16vw] size-[52vw]" />
      <div className="relative container-x">
        <Heading
          lines={offerings.lines}
          className="text-[clamp(2.4rem,min(5.6vw,10svh),6.25rem)] leading-[0.9] font-semibold tracking-[-0.045em] uppercase"
        />
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <Rise delay={0.15} className="lg:col-span-4 lg:col-start-8">
            <p className="text-[16px] leading-relaxed text-slate">{offerings.body}</p>
            <a href="#process" className="group relative mt-4 inline-flex items-center gap-2 text-[15px] font-semibold text-ink after:absolute after:-inset-x-2 after:-inset-y-3">
              <span className="relative">
                See how we work
                <span
                  aria-hidden
                  className="absolute -bottom-0.5 left-0 h-px w-full origin-right bg-current transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:origin-left group-hover:scale-x-0 group-focus-visible:scale-x-0"
                />
              </span>
              <ArrowDown size={15} aria-hidden />
            </a>
          </Rise>
        </div>

        <PhoneList items={offerings.items.map((it) => ({ label: it.label, text: it.title, covers: COVERS[it.label] }))} className="mt-6" />
        <ul className="mt-[clamp(3rem,9svh,5.5rem)] grid gap-x-8 gap-y-[clamp(2.5rem,6svh,3.5rem)] max-md:hidden sm:grid-cols-2 lg:grid-cols-4">
          {offerings.items.map((it, i) => {
            const covers = COVERS[it.label] ?? [it.title];
            return (
              <li key={it.label}>
                <Rise delay={0.05 * (i % 4)}>
                  <h3 className="mono-label flex gap-2 text-[13px] text-brand">
                    <span className="tabular-nums">{pad2(i + 1)}</span>
                    <span>{it.label}</span>
                  </h3>
                  <p className="mt-2 text-[15px] leading-snug text-slate">{it.title}</p>
                </Rise>
                <ul className="mt-4 flex flex-col gap-1.5" aria-label={`${it.label} covers`}>
                  {covers.map((c, k) => (
                    <motion.li
                      key={c}
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: inViewMargin }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 + 0.05 * (i % 4) + 0.04 * k }}
                      className="group/c flex items-center gap-2 text-[15px] leading-[1.4] text-ink"
                    >
                      <span aria-hidden className="size-1.5 shrink-0 scale-0 bg-brand transition-transform duration-300 group-hover/c:scale-100" />
                      <span className="-ml-3.5 transition-transform duration-300 group-hover/c:translate-x-3.5">{c}</span>
                    </motion.li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
