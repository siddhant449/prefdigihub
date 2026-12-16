"use client";

import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { SmartLink } from "@/components/ui/smart-link";
import { useIntroReady } from "@/components/providers/intro";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { closeConsent, returnFocus, saveConsent, useConsent, type Choice } from "@/lib/consent";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

const OPTIONS: { key: keyof Choice; name: string; text: string }[] = [
  { key: "analytics", name: "Analytics", text: "Which pages people visit and how they found us." },
  { key: "ads", name: "Advertising", text: "Whether our ads lead to enquiries." },
];

/**
 * Cookie consent: a small card in the corner (full width on phones) that waits
 * for the intro to finish. Yes and no look the same on purpose, nothing is
 * switched on beforehand, and the page stays usable while it is up. The footer's
 * "Cookie settings" opens it again.
 */
export function CookieConsent() {
  const { view, choice } = useConsent();
  const ready = useIntroReady();
  return (
    <AnimatePresence>{ready && view !== "closed" && <Panel key={view} again={view === "settings"} saved={choice} />}</AnimatePresence>
  );
}

function Panel({ again, saved }: { again: boolean; saved: Choice | null }) {
  const reduce = useSafeReducedMotion();
  const id = useId();
  const title = useRef<HTMLHeadingElement>(null);
  const [detail, setDetail] = useState(again);
  const [draft, setDraft] = useState<Choice>(saved ?? { analytics: false, ads: false });

  // opened on request: take the keyboard there. On a first visit, leave focus alone.
  useEffect(() => {
    if (again) title.current?.focus({ preventScroll: true });
  }, [again]);

  const back = () => {
    if (again) returnFocus();
  };
  const save = (c: Choice) => {
    saveConsent(c);
    back();
  };

  const solid =
    "flex min-h-12 items-center justify-center rounded-full bg-ink px-5 text-[16px] font-medium text-on-ink transition-colors hover:bg-brand hover:text-white focus-visible:bg-brand focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

  return (
    <motion.section
      aria-labelledby={`${id}-title`}
      data-lenis-prevent
      className="fixed right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 z-[54] max-h-[calc(100svh-6rem)] overflow-y-auto rounded-[22px] border border-line bg-surface p-5 text-ink shadow-[0_30px_80px_-24px_rgba(6,22,63,0.5)] sm:left-auto sm:w-[25rem] sm:p-6 lg:right-7 lg:bottom-7"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: ease.out, delay: again ? 0 : 1 } }}
      exit={{ opacity: 0, y: reduce ? 0 : 16, transition: { duration: 0.25, ease: ease.out } }}
    >
      <h2 ref={title} id={`${id}-title`} tabIndex={-1} className={cn("text-[1.375rem] leading-tight font-medium tracking-[-0.02em] outline-none", again && "pr-12")}>
        {again ? "Cookie settings" : "Can we use cookies?"}
      </h2>
      {again && (
        <button
          type="button"
          aria-label="Close cookie settings"
          onClick={() => {
            closeConsent();
            back();
          }}
          className="absolute top-4 right-4 grid size-10 place-items-center rounded-full border border-line text-slate transition-colors hover:border-ink hover:bg-ink hover:text-on-ink focus-visible:border-ink focus-visible:bg-ink focus-visible:text-on-ink"
        >
          <X size={18} aria-hidden />
        </button>
      )}
      <p className="mt-2 text-[16px] leading-relaxed text-slate">
        They show us which pages and ads bring people here. The site works the same either way. Read our{" "}
        <SmartLink href="/cookie-policy" className="font-medium text-ink underline decoration-slate/50 underline-offset-4 transition-colors hover:text-brand focus-visible:text-brand">
          Cookie Policy
        </SmartLink>
        .
      </p>

      {detail ? (
        <>
          <ul className="mt-4">
            {OPTIONS.map((o) => (
              <li key={o.key} className="border-t border-line">
                <button
                  type="button"
                  role="switch"
                  aria-checked={draft[o.key]}
                  onClick={() => setDraft((d) => ({ ...d, [o.key]: !d[o.key] }))}
                  className="group flex w-full items-center justify-between gap-4 rounded-md py-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <span>
                    <span className="block text-[16px] font-medium">{o.name}</span>
                    <span className="block text-[15px] leading-snug text-slate">{o.text}</span>
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "flex h-7 w-12 shrink-0 items-center rounded-full border p-[3px] transition-colors duration-200",
                      draft[o.key] ? "border-brand bg-brand" : "border-slate bg-transparent",
                    )}
                  >
                    <span
                      className={cn(
                        "size-5 rounded-full transition-[translate,background-color] duration-200",
                        draft[o.key] ? "translate-x-5 bg-white" : "bg-slate",
                      )}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="border-t border-line pt-3.5 text-[15px] leading-snug text-slate">
            Your light or dark mode and this choice are always saved on your device.
          </p>
          <button type="button" onClick={() => save(draft)} className={cn(solid, "mt-4 w-full")}>
            Save my choice
          </button>
        </>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button type="button" onClick={() => save({ analytics: false, ads: false })} className={solid}>
              Reject all
            </button>
            <button type="button" onClick={() => save({ analytics: true, ads: true })} className={solid}>
              Accept all
            </button>
          </div>
          <button
            type="button"
            onClick={() => setDetail(true)}
            className="mx-auto mt-2 -mb-2 flex min-h-11 items-center px-3 text-[16px] text-slate underline decoration-slate/50 underline-offset-4 transition-colors hover:text-ink focus-visible:text-ink"
          >
            Let me choose
          </button>
        </>
      )}
    </motion.section>
  );
}
