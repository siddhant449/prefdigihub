"use client";

import { motion } from "motion/react";
import { Plus } from "lucide-react";
import { useId, useState } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { accent } from "@/components/ui/text/accent";
import { cn } from "@/lib/utils";
import { pad2 } from "../parts";
import { Mask, draw, expo } from "../email/kit";
import { Glow } from "@/components/ui/atmosphere";

/**
 * Web offerings as disclosure rows (Stripe's product rows): no section label,
 * the heading runs across the page at display size, then one full-width row
 * per build type. A row's "+" opens its detail (grid rows 0fr to 1fr, 0.5s)
 * and the other names step back while it is open. Each row's hairline draws
 * in from 38% to full width (Rejouice's split line).
 */
export function WebOfferings({ page }: { page: ServicePage }) {
  const { offerings } = page;
  const [open, setOpen] = useState<number | null>(null);
  const reduce = useSafeReducedMotion();

  return (
    <section className="relative overflow-clip bg-mist py-[clamp(4.5rem,13svh,8.5rem)] max-md:py-12 text-ink">
      <Glow tone="brand" className="top-[15%] -right-[22vw] size-[52vw]" />
      <div className="relative container-x">
        <h2 className="max-w-[78rem] font-display text-[clamp(2.4rem,5.6vw,6rem)] leading-[1] font-medium tracking-[-0.05em]">
          <Mask duration={1}>{accent(offerings.lines.join(" "), "em-serif text-brand")}</Mask>
        </h2>
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: expo, delay: 0.15 }}
          className="mt-6 max-w-[34rem] text-[17px] leading-relaxed max-md:text-[16px] text-slate lg:ml-[calc(100%/3)]"
        >
          {offerings.body}
        </motion.p>

        <ul className="mt-[clamp(2.5rem,8svh,5rem)] max-md:mt-7 border-b border-line">
          {offerings.items.map((it, i) => (
            <Row
              key={it.label}
              i={i}
              label={it.label}
              title={it.title}
              text={it.text}
              open={open === i}
              dim={open !== null && open !== i}
              onToggle={() => setOpen((o) => (o === i ? null : i))}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}

function Row({
  i,
  label,
  title,
  text,
  open,
  dim,
  onToggle,
}: {
  i: number;
  label: string;
  title: string;
  text: string;
  open: boolean;
  dim: boolean;
  onToggle: () => void;
}) {
  const id = useId();
  const reduce = useSafeReducedMotion();
  return (
    <motion.li
      className="relative"
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -6% 0px" }}
      transition={{ duration: 0.8, ease: expo, delay: 0.04 * i }}
    >
      <motion.span
        aria-hidden
        className="absolute inset-x-0 top-0 block h-px origin-left bg-line"
        initial={reduce ? false : { scaleX: 0.38 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: draw }}
      />
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
          className="group grid w-full grid-cols-[2.25rem_1fr_auto] items-center gap-x-4 py-[clamp(1rem,2.6svh,1.5rem)] max-md:min-h-[3.25rem] max-md:gap-x-2 max-md:py-2 text-left md:grid-cols-[3rem_minmax(0,1fr)_minmax(0,22rem)_auto] md:gap-x-8"
        >
          <span className="mono-label text-slate">{pad2(i + 1)}</span>
          <span
            className={cn(
              "font-display text-[clamp(1.6rem,3vw,2.9rem)] max-md:text-[1.25rem] leading-[1.05] font-medium tracking-[-0.04em] transition-[color,transform] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:translate-x-2 group-hover:text-brand group-focus-visible:translate-x-2 group-focus-visible:text-brand",
              open ? "text-brand" : dim ? "text-ink/55" : "text-ink",
            )}
          >
            {label}
          </span>
          <span className="hidden text-[16px] leading-snug text-slate md:block">{title}</span>
          <span
            aria-hidden
            className={cn(
              "grid size-10 max-md:size-8 place-items-center rounded-full border transition-[transform,background-color,border-color,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
              open ? "rotate-45 border-ink bg-ink text-on-ink" : "border-line text-ink group-hover:border-ink group-focus-visible:border-ink",
            )}
          >
            <Plus size={17} />
          </span>
        </button>
      </h3>
      <div
        id={id}
        role="region"
        aria-label={label}
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="grid gap-2 pb-7 pl-[calc(2.25rem+1rem)] max-md:pb-4 max-md:pl-[2.75rem] md:pl-[calc(3rem+2rem)]">
            <p className="font-display text-[clamp(1.1rem,1.4vw,1.3rem)] font-medium tracking-[-0.02em] text-ink md:hidden">{title}</p>
            <p className="max-w-[40rem] text-[17px] leading-relaxed max-md:text-[16px] text-slate">{text}</p>
          </div>
        </div>
      </div>
    </motion.li>
  );
}
