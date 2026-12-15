"use client";

import { motion } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { ServicePageProps } from "../pages/types";
import { useAudit } from "@/components/providers/audit-modal";
import { useIntroReady } from "@/components/providers/intro";
import { Button } from "@/components/ui/button";
import { SmartLink } from "@/components/ui/smart-link";
import { plain } from "@/components/ui/text/accent";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { LoopVideo } from "@/components/ui/media";
import { WordRise, tokens } from "./words";
import { Glow } from "@/components/ui/atmosphere";

/**
 * Lead Generation hero, after Rejouice's indented statement: the promise is
 * one large paragraph whose first line is indented by about two columns, and
 * the indent holds the discipline tags. Words rise out of their own masks in
 * a quick ripple. Under a hairline: the action on the left, the explanation
 * and what it covers on the right. After "flow" the line holds a pill of
 * video (a crowd crossing, from above) that opens from its centre.
 */
export function LeadsHero({ service, page }: ServicePageProps) {
  const ready = useIntroReady();
  const reduce = useSafeReducedMotion();
  const { open } = useAudit();
  const { hero } = page;
  const statement = hero.lines.join(" ");
  // the video pill sits after "flow" (or after the second line if the copy changes)
  const cut = /\bflow\b/.test(statement) ? statement.search(/\bflow\b/) + 4 : hero.lines.slice(0, 2).join(" ").length;
  const head = statement.slice(0, cut);
  const tail = statement.slice(cut).trim();
  const headCount = tokens(head).length;
  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 14 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.7, ease: [0.52, 0, 0, 1] as const, delay },
  });

  return (
    <section id="top" className="relative overflow-clip bg-mist pt-[clamp(6.5rem,15svh,9rem)] max-md:pt-24 pb-[clamp(3rem,9svh,5.5rem)] max-md:pb-9 text-ink">
      <Glow tone="ice" className="-top-[20vw] -right-[8vw] size-[58vw]" />
      <Glow tone="brand" className="top-[35%] -left-[24vw] size-[48vw]" drift={60} />
      <div className="relative container-x">
        <motion.nav {...fade(0)} aria-label="Breadcrumb" className="mono-label text-slate">
          <ol className="flex flex-wrap items-baseline gap-2">
            <li>
              <SmartLink href="/" className="transition-colors hover:text-ink focus-visible:text-ink">
                Home
              </SmartLink>
            </li>
            <li aria-hidden>/</li>
            <li>
              <SmartLink href="/services" className="transition-colors hover:text-ink focus-visible:text-ink">
                Services
              </SmartLink>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-ink">
              {service.title}
            </li>
          </ol>
        </motion.nav>

        <div className="relative mt-[clamp(2rem,7svh,4.5rem)] max-md:mt-7">
          {/* the indent: tags stacked where the first line would start */}
          <motion.ul
            {...fade(0.15)}
            aria-label={`${service.title} focus`}
            className="mono-label absolute top-[0.3em] left-0 hidden w-[clamp(9rem,16vw,15.5rem)] flex-col gap-1 text-brand md:flex"
          >
            {/* three tags fit inside the first line's height; a fourth would touch line two */}
            {hero.tags.slice(0, 3).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </motion.ul>
          <h1 className="font-display text-[clamp(2.6rem,min(6.2vw,10.5svh),7.25rem)] leading-[1.02] font-medium tracking-[-0.045em]">
            <span className="sr-only">{plain(statement)}</span>
            <span aria-hidden>
              <span className="hidden w-[clamp(9rem,16vw,15.5rem)] md:inline-block" />
              <WordRise text={head} show={ready} still={reduce} delay={0.1} />{" "}
              {/* the flow itself: a crowd crossing, seen from above, in a pill set into the line */}
              <motion.span
                className="relative inline-block h-[0.8em] w-[2.15em] overflow-hidden rounded-full bg-ink align-[-0.04em]"
                initial={reduce ? false : { clipPath: "inset(0% 50% 0% 50% round 999px)" }}
                animate={ready ? { clipPath: "inset(0% 0% 0% 0% round 999px)" } : undefined}
                transition={{ duration: 1.1, ease: [0.52, 0, 0, 1], delay: 0.1 + headCount * 0.03 }}
              >
                <LoopVideo src="/media/leads-crowd.mp4" poster="/media/leads-crowd-poster.webp" className="object-[50%_45%]" />
              </motion.span>{" "}
              <WordRise text={tail} show={ready} still={reduce} delay={0.1 + (headCount + 2) * 0.03} />
            </span>
          </h1>
        </div>

        <motion.div
          {...fade(0.55)}
          className="mt-[clamp(2rem,6.5svh,4rem)] max-md:mt-7 grid gap-7 border-t border-line pt-6 lg:grid-cols-12 lg:gap-12"
        >
          <div className="flex flex-wrap items-start gap-3 lg:col-span-5">
            <Button variant="primary" icon={<ArrowUpRight size={18} />} onClick={() => open(service.title)}>
              {hero.primary}
            </Button>
            <Button variant="outline" href="#process" icon={<ArrowDown size={16} />}>
              How it works
            </Button>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className="max-w-[36rem] text-[clamp(1.05rem,1.25vw,1.2rem)] leading-relaxed text-ink">{hero.sub}</p>
            <ul aria-label={`${service.title} covers`} className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[15px] text-slate">
              {hero.chips.map((c) => (
                <li key={c} className="flex items-center gap-2.5">
                  <span aria-hidden className="size-1 rounded-full bg-teal" />
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
