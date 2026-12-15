"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { cn } from "@/lib/utils";
import { Heading, Rise } from "../parts";
import { PhoneList } from "../phone-list";
import { expo } from "./kit";
import { Glow } from "@/components/ui/atmosphere";

/**
 * Email offerings, after 14islands' values list: the label column holds on
 * the left while the list reads down the right half. Each offering is two
 * tones at one size: its name muted, what it does in ink. The entry passing
 * the middle of the screen lights its name in brand blue.
 */
export function EmailOfferings({ page }: { page: ServicePage }) {
  const { offerings } = page;
  return (
    <section className="relative overflow-clip bg-mist py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-ink">
      <Glow tone="ice" className="top-[8%] -left-[22vw] size-[56vw]" />
      <Glow tone="brand" className="bottom-[4vw] -right-[16vw] size-[44vw]" drift={60} />
      <div className="relative container-x grid gap-12 max-md:gap-6 lg:grid-cols-12 lg:gap-x-8">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[clamp(6rem,16svh,9rem)]">
            <p className="mono-label text-slate">{offerings.label}</p>
            <Heading lines={offerings.lines} className="mt-5 text-[clamp(2rem,min(3.4vw,6.5svh),3.6rem)] leading-[1.02]" />
            <Rise delay={0.15}>
              <p className="mt-5 max-w-[24rem] text-[16px] leading-relaxed text-slate">{offerings.body}</p>
            </Rise>
          </div>
        </div>

        <PhoneList items={offerings.items.map(({ label, text }) => ({ label, text }))} />
        <ul className="flex flex-col gap-[clamp(2rem,6svh,3.25rem)] max-md:hidden lg:col-span-7 lg:col-start-6">
          {offerings.items.map((it) => (
            <Entry key={it.label} label={it.label} text={it.text} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function Entry({ label, text }: { label: string; text: string }) {
  const ref = useRef<HTMLLIElement>(null);
  const reduce = useSafeReducedMotion();
  const lit = useInView(ref, { margin: "-42% 0px -42% 0px" });
  return (
    <motion.li
      ref={ref}
      initial={reduce ? false : { opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 1, ease: expo }}
      className="font-display text-[clamp(1.3rem,1.85vw,1.75rem)] leading-[1.3] font-medium tracking-[-0.03em]"
    >
      <h3 className={cn("transition-colors duration-500", lit ? "text-brand" : "text-ink/60")}>{label}</h3>
      <p className="text-ink">{text}</p>
    </motion.li>
  );
}
