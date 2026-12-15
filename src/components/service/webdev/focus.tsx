"use client";

import { motion } from "motion/react";
import type { ServicePage } from "@/lib/service-pages";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { accent } from "@/components/ui/text/accent";
import { Mask, expo } from "../email/kit";
import { Glow } from "@/components/ui/atmosphere";

/**
 * Web "choose your build", after Darkroom's capability columns: a centered
 * heading with a small label, then four ruled columns of short lists under
 * their own labels. Items rise in column by column; pointing at one shifts it
 * and turns it brand blue. Every list is drawn from this page's own content.
 */
const platforms = ["WordPress", "WooCommerce", "Shopify", "Custom Development"];
// the launch-ready pieces the "why" points promise (analytics, tracking, forms, structure, speed)
const launchReady = ["Analytics", "Conversion tracking", "Lead forms", "Clean URLs", "Structured data", "Core Web Vitals"];

export function WebFocus({ page }: { page: ServicePage }) {
  const f = page.focus;
  const reduce = useSafeReducedMotion();
  if (!f) return null;

  const offered = page.offerings.items.map((o) => o.label);
  const columns: { label: string; items: { title: string; note?: string }[] }[] = [
    { label: "Website types", items: f.items.map((it) => ({ title: it.title, note: it.text })) },
    { label: "Platforms", items: platforms.filter((p) => offered.includes(p)).map((title) => ({ title })) },
    { label: "Every build is", items: page.intro.points.map((p) => ({ title: p.title })) },
    { label: "Ready at launch", items: launchReady.map((title) => ({ title })) },
  ];

  return (
    <section className="relative overflow-clip bg-surface py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-ink">
      <Glow tone="ice" className="-top-[16vw] left-1/2 size-[60vw] -translate-x-1/2" drift={60} />
      <div className="relative container-x">
        <div className="mx-auto max-w-[52rem] text-center">
          <p className="mono-label text-slate">{f.label}</p>
          <h2 className="mt-5 font-display text-[clamp(2.25rem,min(4.6vw,8svh),4.75rem)] leading-[1.02] font-medium tracking-[-0.045em]">
            {f.lines.map((l, i) => (
              <Mask key={l} delay={0.08 * i} duration={1}>
                {accent(l, "em-serif text-brand")}
              </Mask>
            ))}
          </h2>
          {f.body && <p className="mx-auto mt-5 max-w-[32rem] text-[16px] leading-relaxed text-slate">{f.body}</p>}
        </div>

        <div className="mt-[clamp(2.5rem,7svh,4.5rem)] max-md:mt-7 grid gap-x-8 gap-y-12 max-sm:grid-cols-2 max-sm:gap-x-4 max-sm:gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
          {columns.map((col, c) => (
            <div key={col.label}>
              <motion.p
                initial={reduce ? false : { opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 * c }}
                className="font-mono text-[13px] tracking-[0.05em] text-brand uppercase"
              >
                {col.label}
              </motion.p>
              <ul className="mt-5 border-b border-line max-sm:mt-3">
                {col.items.map((it, i) => (
                  <motion.li
                    key={it.title}
                    initial={reduce ? false : { opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "0px 0px -5% 0px" }}
                    transition={{ duration: 0.7, ease: expo, delay: 0.12 * c + 0.04 * i }}
                    className="border-t border-line py-3 max-sm:py-2 max-sm:text-[15px] font-display text-[clamp(1.05rem,1.35vw,1.25rem)] leading-[1.25] font-medium tracking-[-0.02em] text-ink transition-[color,transform] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] hover:translate-x-1 hover:text-brand"
                  >
                    {it.title}
                    {it.note && <span className="mt-1 max-sm:mt-0.5 max-sm:text-[13px] block font-sans text-[14px] leading-snug font-normal tracking-normal text-slate">{it.note}</span>}
                  </motion.li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
