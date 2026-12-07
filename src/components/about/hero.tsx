"use client";

import { motion } from "motion/react";
import { about } from "@/lib/about";
import { useIntroReady } from "@/components/providers/intro";
import { SmartLink } from "@/components/ui/smart-link";
import { dur, ease } from "@/lib/motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Heading } from "@/components/service/parts";
import { Columns, Glow } from "@/components/ui/atmosphere";

/**
 * About hero: the title in very large type and, beside it, a short ledger of
 * who we are (each row slides out from behind its own hairline). Pure type:
 * the liquid, the logo animation and the product visuals stay the home page's.
 */
const facts = [
  ["Disciplines", "Seven, one system"],
  ["Working", "Globally"],
  ["Measured by", "Growth, not noise"],
  ["Our goal", "A minimum of 3x ROI"],
] as const;

export function AboutHero() {
  const ready = useIntroReady();
  const reduce = useSafeReducedMotion();
  const { hero } = about;
  const enter = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: dur.md, ease: ease.out, delay },
  });

  return (
    <section id="top" className="relative overflow-hidden bg-mist pt-[clamp(6.5rem,15svh,9rem)] pb-[clamp(2.5rem,7svh,4.5rem)] text-ink">
      <Glow tone="ice" className="-top-[22vw] -right-[14vw] size-[64vw]" />
      <Glow tone="brand" className="-bottom-[26vw] -left-[18vw] size-[50vw]" drift={60} />
      <Columns />
      <div className="relative container-x">
        <motion.div {...enter(0)} className="mono-label flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-slate">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-baseline gap-2">
              <li>
                <SmartLink href="/" className="transition-colors hover:text-ink focus-visible:text-ink">
                  Home
                </SmartLink>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-ink">
                About
              </li>
            </ol>
          </nav>
          <p className="hidden sm:block">Digital growth partner · Working globally</p>
        </motion.div>

        <div className="mt-[clamp(2.5rem,8svh,5rem)] grid items-end gap-10 md:grid-cols-12">
          <div className="md:col-span-8">
            <motion.p {...enter(0.05)} className="mono-label text-brand">
              ({hero.label})
            </motion.p>
            <Heading
              as="h1"
              play={ready}
              lines={hero.lines}
              className="mt-4 text-[clamp(3.5rem,min(11vw,19svh),12.5rem)] leading-[0.9] tracking-[-0.055em]"
            />
          </div>
          <dl className="md:col-span-4">
            {facts.map(([k, v], i) => (
              <div key={k} className="flex items-baseline justify-between gap-6 border-t border-line py-3 last:border-b">
                <dt className="mono-label text-slate">{k}</dt>
                <dd className="overflow-hidden pb-[0.15em] -mb-[0.15em]">
                  <motion.span
                    className="block text-right font-display text-[clamp(1.05rem,1.35vw,1.3rem)] font-medium tracking-[-0.02em]"
                    initial={reduce ? false : { y: "110%" }}
                    animate={ready ? { y: "0%" } : undefined}
                    transition={{ duration: 0.9, ease: [0.165, 0.84, 0.44, 1], delay: 0.55 + i * 0.09 }}
                  >
                    {v}
                  </motion.span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-[clamp(2rem,6svh,3.5rem)] grid gap-6 border-t border-line pt-5 md:grid-cols-12">
          <motion.p {...enter(0.4)} className="max-w-[34rem] text-[clamp(1.05rem,1.3vw,1.25rem)] leading-relaxed text-slate md:col-span-6">
            {hero.sub}
          </motion.p>
        </div>
      </div>
    </section>
  );
}
