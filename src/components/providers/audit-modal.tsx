"use client";

import { AnimatePresence, motion } from "motion/react";
import { useLenis } from "lenis/react";
import { X, Check, ChevronDown, ArrowUpRight } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { contact, services } from "@/lib/content";
import { ease } from "@/lib/motion";
import { track } from "@/lib/track";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { WhatsAppIcon } from "@/components/ui/whatsapp-button";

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

const field =
  "w-full rounded-2xl border border-line bg-surface px-4 py-3 text-[17px] text-ink placeholder:text-slate/80 outline-none transition-colors hover:border-ink/30 focus:border-brand focus:ring-4 focus:ring-brand/10";

function Field({
  label,
  children,
  wide,
  required,
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
  /** shows the mark; the input itself carries the `required` attribute */
  required?: boolean;
}) {
  return (
    <label className={wide ? "block sm:col-span-2" : "block"}>
      <span className="mb-1.5 block text-[15px] font-medium text-ink">
        {label}
        {required && (
          <span aria-hidden className="ml-0.5 text-brand">
            *
          </span>
        )}
      </span>
      {children}
    </label>
  );
}

/** The form as a WhatsApp message, so a failed send never costs anyone their typing. */
const asWhatsApp = (d: Record<string, string>) =>
  `https://wa.me/${contact.whatsapp.number}?text=${encodeURIComponent(
    [
      "Hi Pref Digi Hub, I'd like a free growth audit.",
      "",
      `Name: ${d.name}`,
      `Email: ${d.email}`,
      `Phone: ${d.phone}`,
      `Company or website: ${d.company}`,
      `Looking for: ${d.service}`,
      ...(d.notes ? [`Notes: ${d.notes}`] : []),
    ].join("\n"),
  )}`;

/** The message sits under the button, which can be past the bottom of the box on small screens. */
const reveal = (el: HTMLElement | null) => {
  el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
};

function AuditDialog({ service, onClose }: { service?: string; onClose: () => void }) {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  /** set when a send fails: the WhatsApp link carrying the same details */
  const [fallback, setFallback] = useState<string | null>(null);
  const id = useId();
  const reduce = useSafeReducedMotion();

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const data = Object.fromEntries(
      [...new FormData(e.currentTarget)].map(([k, v]) => [k, typeof v === "string" ? v.trim() : ""]),
    );
    setSending(true);
    setFallback(null);
    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) throw new Error(String(res.status));
      track("audit_request", { service: data.service });
      setSent(true);
    } catch {
      setFallback(asWhatsApp(data));
    } finally {
      setSending(false);
    }
  };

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
        className="absolute inset-0 cursor-default bg-ink/45"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.div
        data-lenis-prevent
        className="relative max-h-[92svh] w-full max-w-xl overflow-y-auto rounded-[28px] bg-surface p-6 text-ink shadow-[0_40px_100px_-30px_rgba(6,22,63,0.45)] sm:p-10"
        initial={reduce ? { opacity: 0 } : { y: 48, scale: 0.97, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={reduce ? { opacity: 0 } : { y: 32, scale: 0.98, opacity: 0 }}
        transition={{ duration: 0.6, ease: ease.out }}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 grid size-10 place-items-center rounded-full border border-line text-slate transition hover:rotate-90 hover:border-ink hover:bg-ink hover:text-on-ink focus-visible:border-ink focus-visible:bg-ink focus-visible:text-on-ink"
          aria-label="Close dialog"
        >
          <X size={18} />
        </button>

        <AnimatePresence mode="wait" initial={false}>
          {!sent ? (
            <motion.form
              key="form"
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: ease.out }}
              onSubmit={submit}
            >
              <p className="flex items-center gap-2 text-[15px] font-medium text-brand">
                <span aria-hidden className="size-1.5 rounded-full bg-brand" />
                Free growth audit
              </p>
              <h3 id={`${id}-title`} className="mt-3 pr-12 text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.05] tracking-[-0.03em]">
                Let&apos;s find your quickest wins
              </h3>
              <p className="mt-3 max-w-md text-[17px] leading-relaxed text-slate">
                Tell us a bit about your business and we&apos;ll send over a free, no obligation growth audit.
              </p>
              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                <Field label="Full name" required>
                  <input required name="name" placeholder="Your name" className={field} autoComplete="name" />
                </Field>
                <Field label="Email" required>
                  <input required type="email" name="email" placeholder="you@company.com" className={field} autoComplete="email" />
                </Field>
                <Field label="Phone" required>
                  <input
                    required
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    // a real number: 7 to 15 digits, with any spaces, brackets, dots or dashes
                    pattern="\+?(?:[\s\(\).\-]*[0-9]){7,15}[\s\(\).\-]*"
                    title="Enter a phone number with 7 to 15 digits"
                    placeholder="Phone with country code"
                    className={field}
                    autoComplete="tel"
                  />
                </Field>
                <Field label="Company or website" required>
                  <input
                    required
                    name="company"
                    // at least one real character, so a lone space does not count
                    pattern=".*\S.*"
                    title="Enter your company name or website"
                    placeholder="yourbusiness.com"
                    className={field}
                    autoComplete="organization"
                  />
                </Field>
                <Field label="What are you looking for?" wide required>
                  <span className="relative block">
                    <select name="service" defaultValue={service ?? ""} className={`${field} appearance-none pr-11`} required>
                      <option value="" disabled>
                        Choose a service
                      </option>
                      {services.map((s) => (
                        <option key={s.key} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={18} aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-slate" />
                  </span>
                </Field>
                <Field label="Anything else we should know? (optional)" wide>
                  <textarea name="notes" rows={3} className={`${field} resize-none`} />
                </Field>
              </div>
              {/* people never see this one; bots fill it in */}
              <input name="website_url" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <button
                type="submit"
                aria-disabled={sending}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-4 text-[17px] font-medium text-white transition-colors hover:bg-ink hover:text-on-ink focus-visible:bg-ink focus-visible:text-on-ink aria-disabled:cursor-progress"
              >
                {sending ? "Sending your details" : "Get my free growth audit"}
                {sending ? (
                  <span aria-hidden className="size-[18px] animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : (
                  <ArrowUpRight size={18} aria-hidden />
                )}
              </button>
              <p className="mt-3 text-center text-[15px] leading-snug text-slate">
                We only use your details to prepare your audit and reply. Read our{" "}
                {/* a new tab, so nothing typed here is lost */}
                <a
                  href="/privacy-policy"
                  target="_blank"
                  rel="noopener"
                  className="font-medium text-ink underline decoration-slate/50 underline-offset-4 transition-colors hover:text-brand focus-visible:text-brand"
                >
                  Privacy Policy
                </a>
                .
              </p>
              <div role="alert">
                {fallback && (
                  <div ref={reveal} className="mt-4 scroll-mb-6 rounded-2xl border border-line bg-mist p-4 text-[16px] leading-relaxed text-ink">
                    <p>We couldn&apos;t send that just now. Nothing is lost: send the same details on WhatsApp instead.</p>
                    <a
                      href={fallback}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-2 rounded-full border border-ink/25 bg-surface px-5 py-2.5 font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-on-ink focus-visible:border-ink focus-visible:bg-ink focus-visible:text-on-ink"
                    >
                      <WhatsAppIcon className="size-[18px]" />
                      Send on WhatsApp
                    </a>
                  </div>
                )}
              </div>
            </motion.form>
          ) : (
            <motion.div
              key="done"
              role="status"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: ease.out }}
              className="py-10 text-center"
            >
              <motion.div
                initial={reduce ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
                className="mx-auto grid size-20 place-items-center rounded-full bg-brand text-white"
              >
                <Check size={36} strokeWidth={2.5} />
              </motion.div>
              <h3 className="mt-8 text-[clamp(1.75rem,3vw,2.25rem)] tracking-[-0.03em]">You&apos;re all set</h3>
              <p className="mx-auto mt-3 max-w-sm text-[17px] leading-relaxed text-slate">
                We&apos;ve received your details and will send your free growth audit shortly.
              </p>
              <button
                onClick={onClose}
                className="mt-8 rounded-full border border-ink/20 px-6 py-3 text-[16px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-on-ink focus-visible:border-ink focus-visible:bg-ink focus-visible:text-on-ink"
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
