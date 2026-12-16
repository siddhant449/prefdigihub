"use client";

import { AnimatePresence, motion } from "motion/react";
import { useLenis } from "lenis/react";
import { ArrowUpRight, Check } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { WhatsAppIcon } from "@/components/ui/whatsapp-button";
import { budgets, topics } from "@/lib/contact-page";
import { contact } from "@/lib/content";
import { ease } from "@/lib/motion";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

const EMPTY = { name: "", email: "", phone: "", company: "", location: "", challenge: "" };
type Values = typeof EMPTY;

/** ["SEO", "Meta Ads", "Social Media"] -> "SEO, Meta Ads and Social Media" */
const sentence = (list: string[]) =>
  list.length < 2 ? (list[0] ?? "") : `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;

/** The same details as a WhatsApp message, so a failed send never costs anyone their typing. */
const asWhatsApp = (v: Values, wanted: string[], budget: string) =>
  `https://wa.me/${contact.whatsapp.number}?text=${encodeURIComponent(
    [
      `Hi Pref Digi Hub, I'm ${v.name}.`,
      "",
      `Email: ${v.email}`,
      `Phone: ${v.phone}`,
      ...(v.company ? [`Company or website: ${v.company}`] : []),
      ...(v.location ? [`Based in: ${v.location}`] : []),
      ...(wanted.length ? [`I'd like help with: ${wanted.join(", ")}`] : []),
      ...(budget ? [`Monthly budget: ${budget}`] : []),
      ...(v.challenge ? ["", v.challenge] : []),
    ].join("\n"),
  )}`;

/** The thank you takes the focus as it appears, so keyboards and screen readers land on it. */
const focusOnArrival = (el: HTMLElement | null) => el?.focus({ preventScroll: true });

/**
 * The enquiry form, after Basement's contact page (fields at display size on
 * one sheet) and Cuberto's (topics as pills). Beside it, on computers, the
 * visitor's message to us writes itself as the fields are filled in.
 */
export function ContactEnquiry() {
  const [values, setValues] = useState(EMPTY);
  const [wanted, setWanted] = useState<string[]>([]);
  const [budget, setBudget] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);
  const reduce = useSafeReducedMotion();
  const lenis = useLenis();
  const section = useRef<HTMLElement>(null);

  const set = (key: keyof Values) => (v: string) => setValues((s) => ({ ...s, [key]: v }));
  const toggle = (t: string) => setWanted((w) => (w.includes(t) ? w.filter((x) => x !== t) : [...w, t]));
  // written in the order of the list, whatever order they were picked in
  const picked = topics.filter((t) => wanted.includes(t));

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const trap = new FormData(e.currentTarget).get("website_url");
    setSending(true);
    setFailed(false);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, topics: picked.join("|"), budget, website_url: trap ?? "" }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) throw new Error(String(res.status));
      track("contact_enquiry", { topics: picked.join(", ") });
      setSent(true);
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  // the form is much taller than the thank you: bring the reader to it
  useEffect(() => {
    if (!sent || !section.current) return;
    if (lenis) lenis.scrollTo(section.current, { offset: window.innerWidth < 1024 ? -36 : 16, immediate: reduce });
    else section.current.scrollIntoView();
  }, [sent, lenis, reduce]);

  return (
    <section
      id="enquiry"
      ref={section}
      data-quiet-contact
      className="relative scroll-mt-0 bg-surface py-[clamp(4.5rem,13svh,9rem)] max-md:py-14"
    >
      <div className="container-x grid gap-x-[clamp(2.5rem,6vw,7rem)] gap-y-8 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
        <div className={cn("lg:sticky lg:top-[104px] lg:self-start", sent && "max-lg:hidden")}>
          <LineReveal
            className="text-[clamp(2.1rem,min(4vw,8.4svh),4.25rem)] leading-[1.02] tracking-[-0.04em] text-ink"
            lines={["Tell us a little about", "your business."]}
          />
          <p className={cn("mt-4 max-w-[44ch] text-[17px] leading-relaxed text-slate", sent && "hidden")}>
            A few details will help us make the first conversation useful. Fields marked{" "}
            <span className="font-semibold text-brand">*</span> are required.
          </p>
          <Letter values={values} wanted={picked} budget={budget} sent={sent} />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {sent ? (
            <motion.div
              key="thanks"
              className="lg:pt-2"
              initial={reduce ? false : { opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: ease.out }}
              role="status"
            >
              <span className="grid size-16 place-items-center rounded-full bg-mint text-white">
                <Check size={30} strokeWidth={2.4} aria-hidden />
              </span>
              <h3
                ref={focusOnArrival}
                tabIndex={-1}
                className="mt-7 text-[clamp(2.2rem,4.4vw,4rem)] leading-[1.02] tracking-[-0.04em] text-ink outline-none [overflow-wrap:anywhere]"
              >
                Thank you, {values.name.split(/\s+/)[0]}.
              </h3>
              <p className="mt-5 max-w-[46ch] text-[clamp(1.0625rem,1.4vw,1.3rem)] leading-relaxed text-slate [overflow-wrap:anywhere]">
                Your enquiry is with our team. We&apos;ll read it and get back to you at {values.email} or {values.phone}.
                No pressure to commit, just a useful first conversation.
              </p>
            </motion.div>
          ) : (
            <motion.form key="form" onSubmit={submit} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.3 }}>
              <Row label="Your name" required>
                <Line name="name" value={values.name} onChange={set("name")} placeholder="How should we address you?" autoComplete="name" required pattern=".*\S.*" title="Enter your name" />
              </Row>
              <Row label="Work email" required>
                <Line name="email" type="email" value={values.email} onChange={set("email")} placeholder="you@company.com" autoComplete="email" required />
              </Row>
              <Row label="Phone or WhatsApp" required>
                <Line
                  name="phone"
                  type="tel"
                  value={values.phone}
                  onChange={set("phone")}
                  placeholder="With your country code"
                  autoComplete="tel"
                  required
                  // a real number: 7 to 15 digits, with any spaces, brackets, dots or dashes
                  pattern="\+?(?:[\s\(\).\-]*[0-9]){7,15}[\s\(\).\-]*"
                  title="Enter a phone number with 7 to 15 digits"
                />
              </Row>
              <Row label="Company or website">
                <Line name="company" value={values.company} onChange={set("company")} placeholder="Your business name or link" autoComplete="organization" />
              </Row>
              <Row label="Where you're based">
                <Line name="location" value={values.location} onChange={set("location")} placeholder="City and country" autoComplete="address-level2" />
              </Row>

              <Choice legend="What would you like help with?" hint="Pick as many as you like.">
                {topics.map((t) => (
                  <Pill key={t} type="checkbox" name="topics" label={t} checked={wanted.includes(t)} onToggle={() => toggle(t)} />
                ))}
              </Choice>
              <Choice legend="Monthly marketing budget" hint="A rough idea is fine, in US dollars.">
                {budgets.map((b) => (
                  <Pill key={b} type="radio" name="budget" label={b} checked={budget === b} onToggle={() => setBudget((v) => (v === b ? "" : b))} />
                ))}
              </Choice>

              <div className="border-b border-ink/15 py-[clamp(1.25rem,2.8svh,1.9rem)] transition-colors focus-within:border-brand">
                <label htmlFor="challenge" className="text-[17px] font-medium text-ink">
                  What&apos;s the main challenge you&apos;re trying to solve?
                </label>
                <textarea
                  id="challenge"
                  name="challenge"
                  rows={2}
                  maxLength={4000}
                  data-lenis-prevent
                  value={values.challenge}
                  onChange={(e) => set("challenge")(e.target.value)}
                  placeholder="A little context is enough."
                  className="mt-2 block scroll-mt-44 scroll-mb-28 field-sizing-content max-h-[42svh] min-h-[2.6em] w-full resize-none bg-transparent font-display text-[clamp(1.35rem,2vw,1.8rem)] leading-[1.3] tracking-[-0.015em] text-ink outline-none placeholder:text-slate/70"
                />
              </div>

              {/* people never see this one; bots fill it in */}
              <input name="website_url" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

              <button
                type="submit"
                aria-disabled={sending}
                className="group relative isolate mt-9 flex w-full items-center justify-between gap-4 overflow-hidden rounded-[clamp(1.25rem,2vw,1.75rem)] bg-brand px-[clamp(1.4rem,2.6vw,2.4rem)] py-[clamp(1.3rem,3svh,2rem)] text-left font-display text-[clamp(1.5rem,2.6vw,2.35rem)] leading-none font-medium tracking-[-0.03em] text-white outline-offset-4 transition-colors duration-500 hover:text-on-ink focus-visible:text-on-ink"
              >
                <span
                  aria-hidden
                  className="absolute inset-0 -z-10 translate-y-[101%] bg-ink transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0"
                />
                {sending ? "Sending your enquiry" : "Send your enquiry"}
                {sending ? (
                  <span aria-hidden className="size-8 shrink-0 animate-spin rounded-full border-[3px] border-current border-t-transparent" />
                ) : (
                  <ArrowUpRight
                    aria-hidden
                    className="size-[1.15em] shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                )}
              </button>
              <div role="alert">
                {failed && (
                  <div className="mt-4 rounded-2xl border border-line bg-mist p-5 text-[16px] leading-relaxed text-ink">
                    <p>We couldn&apos;t send that just now. Nothing is lost: send the same details on WhatsApp instead.</p>
                    <a
                      href={asWhatsApp(values, picked, budget)}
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
              <p className="mt-4 text-[15px] leading-relaxed text-slate">
                No commitment. We only use your details to answer your enquiry. Read our{" "}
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
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- fields */

/** One question per line: what we ask on the left, the answer at display size on the right. */
function Row({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="grid cursor-text gap-x-6 gap-y-1 border-b border-ink/15 py-[clamp(1rem,2.5svh,1.6rem)] transition-colors focus-within:border-brand hover:border-ink/40 sm:grid-cols-[11.5rem_minmax(0,1fr)] sm:items-baseline">
      <span className="text-[17px] font-medium text-ink">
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

function Line({ onChange, ...props }: Omit<React.ComponentProps<"input">, "onChange"> & { onChange: (v: string) => void }) {
  return (
    <input
      maxLength={200}
      {...props}
      onChange={(e) => onChange(e.target.value)}
      className="w-full min-w-0 scroll-mt-44 scroll-mb-28 bg-transparent font-display text-[clamp(1.35rem,2vw,1.8rem)] leading-[1.3] tracking-[-0.015em] text-ink outline-none placeholder:text-slate/70"
    />
  );
}

function Choice({ legend, hint, children }: { legend: string; hint: string; children: ReactNode }) {
  return (
    <fieldset className="border-b border-ink/15 py-[clamp(1.25rem,2.8svh,1.9rem)]">
      <legend className="float-left w-full text-[17px] font-medium text-ink">
        {legend} <span className="font-normal text-slate">{hint}</span>
      </legend>
      <div className="clear-both flex flex-wrap gap-2.5 pt-4 max-md:gap-2">{children}</div>
    </fieldset>
  );
}

function Pill({
  type,
  name,
  label,
  checked,
  onToggle,
}: {
  type: "checkbox" | "radio";
  name: string;
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label className="relative cursor-pointer">
      <input
        type={type}
        name={name}
        value={label}
        checked={checked}
        onChange={onToggle}
        // a chosen budget can be taken back by choosing it again
        onClick={type === "radio" && checked ? onToggle : undefined}
        className="peer absolute inset-0 size-full cursor-pointer appearance-none rounded-full outline-none"
      />
      <span
        className={cn(
          "pointer-events-none relative flex min-h-12 items-center rounded-full border px-5 text-[clamp(1rem,1.2vw,1.125rem)] font-medium transition-colors duration-300 peer-focus-visible:ring-4 peer-focus-visible:ring-brand/30 max-md:px-4",
          checked
            ? "border-ink bg-ink text-on-ink"
            : "border-ink/25 text-ink peer-hover:border-ink peer-hover:bg-ink/[0.06]",
        )}
      >
        {label}
      </span>
    </label>
  );
}

/* ---------------------------------------------------------------- letter */

/** A word the visitor gives us: quiet until it is filled in, then it lights up. */
function Word({ value, hint }: { value: string; hint: string }) {
  const filled = value.trim() !== "";
  return (
    <span
      className={cn(
        "transition-colors duration-500 [overflow-wrap:anywhere]",
        filled ? "text-ice" : "text-white/55",
      )}
    >
      {filled ? value.trim() : hint}
    </span>
  );
}

/** The visitor's message, in their own words (computers only; the fields say the same thing). */
function Letter({ values, wanted, budget, sent }: { values: Values; wanted: string[]; budget: string; sent: boolean }) {
  const id = useId();
  const reduce = useSafeReducedMotion();
  return (
    <div
      aria-hidden
      id={id}
      data-surface="dark"
      className="relative mt-[clamp(1.25rem,3.4svh,2.25rem)] hidden overflow-hidden rounded-[28px] bg-navy p-[clamp(1.5rem,2.2vw,2.5rem)] text-white lg:block"
    >
      <div className="pointer-events-none absolute -right-1/4 -bottom-1/2 aspect-square w-[90%] rounded-full bg-[radial-gradient(closest-side,rgba(59,156,187,0.38),transparent)]" />
      <div className="relative flex max-h-[calc(100svh-25rem)] min-h-[15.5rem] flex-col gap-[0.7em] overflow-hidden font-display text-[clamp(1.2rem,min(1.65vw,3svh),1.75rem)] leading-[1.34] tracking-[-0.02em]">
        <p>
          Hi Pref Digi Hub, I&apos;m <Word value={values.name} hint="your name" /> from{" "}
          <Word value={values.company} hint="your business" /> in <Word value={values.location} hint="your city" />.
        </p>
        <p>
          I&apos;d like help with <Word value={sentence(wanted)} hint="the things you pick" />
          {budget === "Need guidance" ? (
            <>
              {" "}
              and some <Word value="guidance on the budget" hint="" />.
            </>
          ) : (
            <>
              , with <Word value={budget && budget.replace(/^U/, "u")} hint="a budget that suits you" /> a month.
            </>
          )}
        </p>
        {values.challenge.trim() && (
          <p className="line-clamp-3">
            <Word value={values.challenge} hint="" />
          </p>
        )}
        <p>
          You can reach me at <Word value={values.email} hint="your email" /> or{" "}
          <Word value={values.phone} hint="your phone" />.
        </p>
      </div>
      <AnimatePresence>
        {sent && (
          <motion.p
            className="relative mt-5 inline-flex items-center gap-2 rounded-full bg-ice px-4 py-2 text-[16px] font-semibold text-navy"
            initial={reduce ? false : { opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 20, delay: 0.35 }}
          >
            <Check size={17} strokeWidth={2.6} />
            Sent to our team
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
