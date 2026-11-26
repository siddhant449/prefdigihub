"use client";

import { VelocityMarquee } from "@/components/motion/velocity-marquee";

/**
 * Footer wordmark marquee (Signal-A): the name repeated in three voices,
 * General Sans caps, Instrument Serif italic and Geist Mono, with the logo mark
 * between them, drifting and reacting to scroll speed. Revealed by the footer
 * curtain. The box height is set in em of a fixed font size (not taken from
 * font metrics), so the footer never changes height when the fonts arrive.
 */
export function FooterWordmark() {
  return (
    <div role="img" aria-label="Pref Digi Hub" className="text-[clamp(3.5rem,12vw,13rem)] text-white select-none">
      <div aria-hidden className="h-[1.12em] overflow-hidden">
        <VelocityMarquee speed={1.6} className="h-full">
          <span className="flex h-[1.12em] items-center">
            <span className="px-[0.18em] font-display leading-none font-semibold tracking-[-0.05em] uppercase">
              Pref Digi Hub
            </span>
            <Mark />
            <span className="em-serif px-[0.18em] leading-none text-ice">Pref Digi Hub</span>
            <Mark />
            <span className="px-[0.18em] font-mono text-[0.78em] leading-none tracking-[-0.06em] uppercase">
              Pref·Digi·Hub
            </span>
            <Mark />
          </span>
        </VelocityMarquee>
      </div>
    </div>
  );
}

function Mark() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/brand/logo-mark-white.svg" alt="" width={64} height={64} className="mx-[0.12em] size-[0.42em] shrink-0" />
  );
}
