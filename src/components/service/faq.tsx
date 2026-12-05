"use client";

import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { useId, useState } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { contact } from "@/lib/content";
import { ChapterHead } from "@/components/ui/chapter-head";
import { RollLink } from "@/components/ui/text/roll-link";
import { cn } from "@/lib/utils";
import { ease } from "@/lib/motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Heading, Rise } from "./parts";

/** 07 FAQ: a pinned heading with a human contact, the answers open in place one at a time. */
export function ServiceFaq({ page, title }: { page: ServicePage; title: string }) {
  const [open, setOpen] = useState(0);
  return (
    <section className="relative bg-surface py-[clamp(4rem,12svh,8rem)] text-ink">
      <div className="container-x">
        <ChapterHead index="07" label="FAQ" note={`${title} questions`} />
        <div className="mt-[clamp(2rem,6svh,4rem)] grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-[clamp(6rem,16svh,9rem)]">
              <Heading lines={["Clear answers", "before you *start*"]} className="text-[clamp(2rem,min(3.4vw,6.5svh),3.75rem)]" />
              <Rise delay={0.15}>
                <p className="mt-5 max-w-[22rem] text-[16px] leading-relaxed text-slate">
                  Something else on your mind? Talk to a person, not a form.
                </p>
                <p className="mt-4 flex flex-col items-start gap-1 text-[16px] font-medium">
                  <RollLink href={contact.phoneHref} className="text-ink">
                    {contact.phone}
                  </RollLink>
                  <RollLink href={contact.emailHref} className="text-ink">
                    {contact.email}
                  </RollLink>
                </p>
              </Rise>
            </div>
          </div>

          <ul className="border-b border-line lg:col-span-8">
            {page.faqs.map((f, i) => (
              <FaqItem key={f.q} q={f.q} a={f.a} open={open === i} onToggle={() => setOpen((o) => (o === i ? -1 : i))} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function FaqItem({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  const id = useId();
  const reduce = useSafeReducedMotion();
  return (
    <li className="border-t border-line">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
          className="grid w-full grid-cols-[1fr_auto] items-center gap-6 py-[clamp(1.1rem,2.6svh,1.5rem)] text-left transition-colors hover:text-brand focus-visible:text-brand"
        >
          <span className="font-display text-[clamp(1.15rem,1.6vw,1.45rem)] leading-snug font-medium tracking-[-0.02em]">{q}</span>
          <span
            aria-hidden
            className={cn(
              "grid size-10 place-items-center rounded-full border transition-[transform,background-color,border-color,color] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]",
              open ? "rotate-45 border-ink bg-ink text-on-ink" : "border-line text-ink",
            )}
          >
            <Plus size={17} />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            role="region"
            aria-label={q}
            className="overflow-hidden"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: ease.out }}
          >
            <p className="max-w-[46rem] pr-14 pb-6 text-[16px] leading-relaxed text-slate">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
