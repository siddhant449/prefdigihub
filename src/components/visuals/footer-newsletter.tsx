"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { ease } from "@/lib/motion";
import { track } from "@/lib/track";

export function FooterNewsletter() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const id = useId();

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setSending(true);
    setFailed(false);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) throw new Error(String(res.status));
      track("newsletter_signup");
      setSent(true);
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid gap-8 max-md:gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-end">
      <div>
        <p className="mono-label text-white/75">Monthly newsletter, no spam</p>
        <h3 className="mt-4 max-w-[20ch] text-[clamp(1.75rem,3vw,2.75rem)] max-md:mt-3 max-md:max-w-none max-md:text-[1.5rem] leading-[1.05] tracking-[-0.035em] text-white">
          Get <span className="em-serif text-ice">growth insights</span>
          <span className="block text-white/75">and the occasional audit offer, straight to your inbox.</span>
        </h3>
      </div>

      <div className="relative">
        <div className="relative h-[64px] max-md:h-14">
          <AnimatePresence mode="wait" initial={false}>
            {!sent ? (
              <motion.form
                key="form"
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.4, ease: ease.out }}
                onSubmit={submit}
                className="absolute inset-0 flex items-center rounded-full border border-white/15 bg-white/[0.06] p-1.5 pl-6 transition-colors focus-within:border-ice hover:border-white/35"
              >
                <label htmlFor={`${id}-email`} className="sr-only">
                  Email address
                </label>
                <input
                  id={`${id}-email`}
                  name="email"
                  type="email"
                  aria-describedby={failed ? `${id}-error` : undefined}
                  required
                  autoComplete="email"
                  placeholder="you@company.com"
                  className="min-w-0 flex-1 self-stretch bg-transparent text-[16px] text-white outline-none placeholder:text-white/75"
                />
                {/* people never see this one; bots fill it in */}
                <input name="website_url" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                <button
                  type="submit"
                  aria-disabled={sending}
                  className="flex h-full items-center gap-2 rounded-full bg-ice px-5 text-[15px] font-medium text-navy transition-colors hover:bg-surface focus-visible:bg-surface sm:px-6 aria-disabled:cursor-progress [&:hover>svg]:translate-x-0.5"
                >
                  Subscribe
                  {sending ? (
                    <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  ) : (
                    <ArrowRight size={16} aria-hidden className="transition-transform" />
                  )}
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
        {/* wide screens: hangs under the field without moving it; phones: takes its own line */}
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-2 pl-6 text-[15px] leading-snug text-white empty:hidden max-md:pl-4 md:absolute md:inset-x-0 md:top-full"
        >
          {failed && "We couldn't sign you up just now. Please try again in a moment."}
        </p>
      </div>
    </div>
  );
}
