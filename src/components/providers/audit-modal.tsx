"use client";

import { AnimatePresence, motion } from "motion/react";
import { useLenis } from "lenis/react";
import { X, Check } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useState,
  type ReactNode,
} from "react";
import { services } from "@/lib/content";
import { easeOutExpo } from "@/lib/utils";

type Ctx = { open: (service?: string) => void };
const AuditCtx = createContext<Ctx>({ open: () => {} });
export const useAudit = () => useContext(AuditCtx);

export function AuditModalProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; service?: string }>({ open: false });
  const lenis = useLenis();

  const open = useCallback((service?: string) => setState({ open: true, service }), []);
  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);

  useEffect(() => {
    if (state.open) lenis?.stop();
    else lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.open, lenis, close]);

  return (
    <AuditCtx.Provider value={{ open }}>
      {children}
      <AnimatePresence>
        {state.open && <AuditDialog service={state.service} onClose={close} />}
      </AnimatePresence>
    </AuditCtx.Provider>
  );
}

function AuditDialog({ service, onClose }: { service?: string; onClose: () => void }) {
  const [sent, setSent] = useState(false);
  const id = useId();
  const field =
    "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[15px] text-white placeholder:text-white/55 outline-none transition focus:border-signal/70 focus:bg-white/[0.07]";

  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-end justify-center p-3 sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${id}-title`}
    >
      <motion.button
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-ink/70 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.div
        data-lenis-prevent
        className="relative max-h-[92svh] w-full max-w-xl overflow-y-auto rounded-[28px] border border-white/10 bg-ink-2 p-7 shadow-[0_40px_120px_-20px_rgba(43,43,255,0.45)] sm:p-10"
        initial={{ y: 60, scale: 0.96, opacity: 0, filter: "blur(8px)" }}
        animate={{ y: 0, scale: 1, opacity: 1, filter: "blur(0px)" }}
        exit={{ y: 40, scale: 0.97, opacity: 0, filter: "blur(6px)" }}
        transition={{ duration: 0.6, ease: easeOutExpo }}
      >
        <div className="pointer-events-none absolute -top-32 -right-24 size-72 rounded-full bg-cobalt/40 blur-[90px]" />
        <button
          onClick={onClose}
          className="absolute top-5 right-5 grid size-10 place-items-center rounded-full border border-white/10 text-white/70 transition hover:rotate-90 hover:border-white/30 hover:text-white"
          aria-label="Close dialog"
        >
          <X size={18} />
        </button>

        <AnimatePresence mode="wait">
          {!sent ? (
            <motion.form
              key="form"
              exit={{ opacity: 0, y: -10 }}
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="relative"
            >
              <p className="text-sm text-signal">Free growth audit</p>
              <h3 id={`${id}-title`} className="mt-3 text-2xl sm:text-3xl">
                Let&apos;s find your quickest wins
              </h3>
              <p className="mt-3 max-w-md text-[15px] text-white/70">
                Tell us a bit about your business and we&apos;ll send over a free, no-obligation growth audit.
              </p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <input required name="name" placeholder="Full name" className={field} autoComplete="name" />
                <input required type="email" name="email" placeholder="Email" className={field} autoComplete="email" />
                <input name="phone" placeholder="Phone" className={field} autoComplete="tel" />
                <input name="company" placeholder="Company / website" className={field} />
                <select
                  name="service"
                  defaultValue={service ?? ""}
                  className={`${field} sm:col-span-2 appearance-none`}
                  required
                >
                  <option value="" disabled>
                    What are you looking for?
                  </option>
                  {services.map((s) => (
                    <option key={s.key} value={s.title} className="bg-ink-2">
                      {s.title}
                    </option>
                  ))}
                </select>
                <textarea
                  name="notes"
                  rows={3}
                  placeholder="Anything else we should know? (optional)"
                  className={`${field} sm:col-span-2 resize-none`}
                />
              </div>
              <button
                type="submit"
                className="mt-6 w-full rounded-full bg-signal px-6 py-4 font-display text-sm font-semibold text-ink transition hover:bg-white"
              >
                Get my free growth audit
              </button>
            </motion.form>
          ) : (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative py-10 text-center"
            >
              <motion.div
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 16 }}
                className="mx-auto grid size-20 place-items-center rounded-full bg-signal text-ink"
              >
                <Check size={36} strokeWidth={2.5} />
              </motion.div>
              <h3 className="mt-8 text-2xl">You&apos;re all set</h3>
              <p className="mx-auto mt-3 max-w-sm text-white/70">
                We&apos;ve received your details and will send your free growth audit shortly.
              </p>
              <button
                onClick={onClose}
                className="mt-8 rounded-full border border-white/15 px-6 py-3 text-sm transition hover:border-white/40"
              >
                Back to the site
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
