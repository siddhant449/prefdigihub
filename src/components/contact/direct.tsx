"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { emailText, worldwide } from "@/lib/contact-page";
import { contact } from "@/lib/content";
import { useDarkZone } from "@/lib/page-theme";

const link =
  "underline decoration-white/35 decoration-1 underline-offset-[0.28em] transition-colors hover:text-ice hover:decoration-ice focus-visible:text-ice focus-visible:decoration-ice";

/**
 * Direct contact: the email address as the artwork, set across the whole
 * screen (Basement's contact page), with a copy button beside it (Ragged
 * Edge), then phone, WhatsApp and who we work with. No city or address on
 * purpose: the agency works worldwide.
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

        <div className="mt-[clamp(2.5rem,9svh,6.5rem)] grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.3fr]">
          <Detail label="Call us">
            <a href={contact.phoneHref} className={link}>
              {contact.phone}
            </a>
          </Detail>
          <Detail label="Send a message">
            <a href={contact.whatsapp.href} target="_blank" rel="noopener noreferrer" className={link}>
              Chat on WhatsApp
            </a>
          </Detail>
          <Detail label="Worldwide" className="sm:max-lg:col-span-2">
            <p className="max-w-[30ch]">{worldwide}</p>
          </Detail>
        </div>
      </div>
    </section>
  );
}

function Detail({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <h3 className="font-sans text-[17px] leading-normal font-normal tracking-normal text-white/75">{label}</h3>
      <div className="mt-2 font-display text-[clamp(1.4rem,1.9vw,2rem)] leading-[1.25] font-medium tracking-[-0.025em]">
        {children}
      </div>
    </div>
  );
}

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
