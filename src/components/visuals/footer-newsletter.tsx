"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { useId, useState } from "react";
import { easeOutExpo } from "@/lib/utils";

export function FooterNewsletter() {
  const [sent, setSent] = useState(false);
  const id = useId();

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-end">
      <h3 className="max-w-[22ch] text-[clamp(1.5rem,2.6vw,2.35rem)] font-semibold leading-[1.1]">
        Get growth insights
        <span className="block text-white/65">and the occasional audit offer, straight to your inbox.</span>
      </h3>

      <div className="relative h-[64px]">
        <AnimatePresence mode="wait" initial={false}>
          {!sent ? (
            <motion.form
              key="form"
              exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
              transition={{ duration: 0.4, ease: easeOutExpo }}
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="group absolute inset-0 flex items-center rounded-full border border-white/15 bg-white/[0.03] p-1.5 pl-6 transition-colors focus-within:border-signal/70 hover:border-white/30"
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
                className="min-w-0 flex-1 bg-transparent text-[16px] text-white outline-none placeholder:text-white/55"
              />
              <button
                type="submit"
                className="flex h-full items-center gap-2 rounded-full bg-signal px-5 text-[15px] font-medium text-ink transition-colors hover:bg-white sm:px-6"
              >
                Subscribe
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </button>
            </motion.form>
          ) : (
            <motion.p
              key="done"
              role="status"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: easeOutExpo }}
              className="absolute inset-0 flex items-center gap-3 text-white/80"
            >
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.1 }}
                className="grid size-9 place-items-center rounded-full bg-signal text-ink"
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
