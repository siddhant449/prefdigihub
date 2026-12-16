"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { emailText, office } from "@/lib/contact-page";
import { contact } from "@/lib/content";
import { useDarkZone } from "@/lib/page-theme";
import { OfficeTime } from "./office-time";

const link =
  "underline decoration-white/35 decoration-1 underline-offset-[0.28em] transition-colors hover:text-ice hover:decoration-ice focus-visible:text-ice focus-visible:decoration-ice";

/**
 * Direct contact: the email address as the artwork, set across the whole
 * screen (Basement's contact page), with a copy button beside it (Ragged
 * Edge), then phone, office and the local time there (Pentagram).
 */
export function ContactDirect() {
  const ref = useRef<HTMLElement>(null);
  useDarkZone(ref);

  return (
    <section
      ref={ref}
      data-surface="dark"
      className="relative overflow-x-clip bg-navy py-[clamp(4.5rem,13svh,9rem)] text-white max-md:py-14"
    >
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 className="text-[clamp(1.6rem,2.6vw,2.75rem)] leading-[1.08] tracking-[-0.035em]">
            Choose the way that works for you.
          </h2>
          <p className="text-[17px] leading-relaxed text-white/75">
            Have a quick question? We&apos;d be happy to hear from you.
          </p>
        </div>

        <a
          href={contact.emailHref}
          className="group mt-[clamp(1.75rem,6svh,4.5rem)] block w-fit max-w-full rounded-lg outline-offset-8 transition-colors duration-500 hover:text-ice focus-visible:text-ice"
        >
          <LineReveal
            as="p"
            label={emailText}
            className="text-[min(9.5vw,10.6rem)] leading-[1.12] font-medium tracking-[-0.055em] whitespace-nowrap"
            lines={[emailText]}
          />
        </a>
        <CopyEmail />

        <div className="mt-[clamp(2.5rem,9svh,6.5rem)] grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-[1.25fr_1.25fr_1fr]">
          <Detail label="Call or WhatsApp">
            <a href={contact.phoneHref} className={link}>
              {contact.phone}
            </a>
            <More>
              <a href={contact.whatsapp.href} target="_blank" rel="noopener noreferrer" className={link}>
                Chat on WhatsApp
              </a>
            </More>
          </Detail>
          <Detail label="Visit us">
            {office.lines.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
            <More>
              <a href={office.directions} target="_blank" rel="noopener noreferrer" className={link}>
                Get directions
              </a>
            </More>
          </Detail>
          <Detail label="Our time right now">
            <OfficeTime />
            <More>
              <span className="text-white/75">in {office.city}</span>
            </More>
          </Detail>
        </div>
      </div>
    </section>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="font-sans text-[17px] leading-normal font-normal tracking-normal text-white/75">{label}</h3>
      <div className="mt-2 font-display text-[clamp(1.4rem,1.9vw,2rem)] leading-[1.25] font-medium tracking-[-0.025em]">
        {children}
      </div>
    </div>
  );
}

const More = ({ children }: { children: ReactNode }) => (
  <p className="mt-3 font-sans text-[17px] leading-normal font-normal tracking-normal">{children}</p>
);

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2400);
    return () => clearTimeout(t);
  }, [copied]);
  const copy = () => navigator.clipboard?.writeText(emailText).then(() => setCopied(true), () => {});

  return (
    <button
      type="button"
      onClick={copy}
      className="mt-5 inline-flex min-h-12 items-center gap-2.5 rounded-full border border-white/35 px-5 text-[16px] font-medium text-white transition-colors hover:border-ice hover:bg-ice hover:text-navy focus-visible:border-ice focus-visible:bg-ice focus-visible:text-navy"
    >
      {copied ? <Check size={18} aria-hidden /> : <Copy size={17} aria-hidden />}
      <span aria-live="polite">{copied ? "Copied" : "Copy email address"}</span>
    </button>
  );
}
