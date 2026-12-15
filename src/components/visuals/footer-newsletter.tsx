"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { useId, useState } from "react";
import { ease } from "@/lib/motion";

export function FooterNewsletter() {
  const [sent, setSent] = useState(false);
  const id = useId();

  return (
    <div className="grid gap-8 max-md:gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-end">
      <div>
        <p className="mono-label text-white/60">(Newsletter) Monthly, no spam</p>
        <h3 className="mt-4 max-w-[20ch] text-[clamp(1.75rem,3vw,2.75rem)] max-md:mt-3 max-md:max-w-none max-md:text-[1.5rem] leading-[1.05] tracking-[-0.035em] text-white">
          Get <span className="em-serif text-ice">growth insights</span>
          <span className="block text-white/60">and the occasional audit offer, straight to your inbox.</span>
        </h3>
      </div>

      <div className="relative h-[64px] max-md:h-14">
        <AnimatePresence mode="wait" initial={false}>
          {!sent ? (
            <motion.form
              key="form"
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: ease.out }}
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="absolute inset-0 flex items-center rounded-full border border-white/15 bg-white/[0.06] p-1.5 pl-6 transition-colors focus-within:border-ice hover:border-white/35"
            >
              <label htmlFor={`${id}-email`} className="sr-only">
                Email address
              </label>
              <input
                id={`${id}-email`}
                type="email"
                required
                autoComplete="email"
                placeholder="you@company.com"
                className="min-w-0 flex-1 self-stretch bg-transparent text-[16px] text-white outline-none placeholder:text-white/60"
              />
              <button
                type="submit"
                className="flex h-full items-center gap-2 rounded-full bg-ice px-5 text-[15px] font-medium text-navy transition-colors hover:bg-surface focus-visible:bg-surface sm:px-6 [&:hover>svg]:translate-x-0.5"
              >
                Subscribe
                <ArrowRight size={16} aria-hidden className="transition-transform" />
              </button>
            </motion.form>
          ) : (
            <motion.p
              key="done"
              role="status"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: ease.out }}
              className="absolute inset-0 flex items-center gap-3 text-[16px] text-white"
            >
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.1 }}
                className="grid size-9 shrink-0 place-items-center rounded-full bg-ice text-navy"
              >
                <Check size={18} strokeWidth={2.5} />
              </motion.span>
              Subscribed. The first issue lands in your inbox soon.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
