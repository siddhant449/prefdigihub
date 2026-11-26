"use client";

import { VelocityMarquee } from "@/components/motion/velocity-marquee";
import { services } from "@/lib/content";

/**
 * Kinetic type band between the services and the AI section: the promise in
 * giant type on one row, the services in outline on the other, running in
 * opposite directions and reacting to scroll speed (Locomotive / Exo Ape).
 * Decorative: the same words are on the page as real headings.
 */
export function KineticBand() {
  return (
    <section aria-hidden className="relative overflow-hidden bg-mist py-[clamp(2rem,7svh,5rem)] select-none">
      <VelocityMarquee speed={2.4} className="font-display text-[clamp(3.5rem,11vw,11.5rem)] leading-[1.02] font-medium tracking-[-0.05em]">
        <Phrase>Get found</Phrase>
        <Mark />
        <Phrase className="numeral !tracking-[-0.05em] [-webkit-text-stroke-width:1.5px] [-webkit-text-stroke-color:var(--color-ink)]">Get chosen</Phrase>
        <Mark />
        <Phrase className="text-brand">Get more customers</Phrase>
        <Mark />
      </VelocityMarquee>
      <VelocityMarquee
        speed={1.8}
        direction={-1}
        className="mt-[clamp(0.25rem,1svh,0.75rem)] font-display text-[clamp(1.75rem,4.2vw,4.5rem)] leading-[1.1] font-medium tracking-[-0.04em] text-slate"
      >
        {services.map((s) => (
          <span key={s.key} className="flex items-center">
            <span className="px-[0.45em]">{s.title}</span>
            <span className="size-[0.22em] rounded-full bg-teal" />
          </span>
        ))}
      </VelocityMarquee>
    </section>
  );
}

function Phrase({ children, className }: { children: string; className?: string }) {
  return <span className={`px-[0.28em] ${className ?? ""}`}>{children}</span>;
}

/** The logo's mark as the separator, so the band reads as Pref Digi Hub's. */
function Mark() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/brand/logo-mark-color.svg" alt="" width={64} height={64} className="mx-[0.1em] size-[0.62em] shrink-0" />
  );
}
