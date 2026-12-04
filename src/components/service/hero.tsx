"use client";

import { motion } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { Service } from "@/lib/content";
import type { ServicePage } from "@/lib/service-pages";
import { useAudit } from "@/components/providers/audit-modal";
import { useIntroReady } from "@/components/providers/intro";
import { Button } from "@/components/ui/button";
import { SmartLink } from "@/components/ui/smart-link";
import { ServiceVisual } from "@/components/visuals/service-visuals";
import { dur, ease } from "@/lib/motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Heading } from "./parts";

/**
 * Service hero: breadcrumb + discipline tags on a hairline, the promise in
 * large type (serif accent), the two actions, and this service's live product
 * screen in a light frame. Everything fits the first screen.
 */
export function ServiceHero({ service, page }: { service: Service; page: ServicePage }) {
  const ready = useIntroReady();
  const reduce = useSafeReducedMotion();
  const { open } = useAudit();
  const { hero } = page;
  const enter = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: dur.md, ease: ease.out, delay },
  });

  return (
    <section id="top" className="relative bg-mist pt-[clamp(6.5rem,15svh,9rem)] pb-[clamp(3rem,8svh,5rem)] text-ink">
      <div className="container-x">
        <motion.div
          {...enter(0)}
          className="mono-label flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-line pb-3 text-slate"
        >
          <nav aria-label="Breadcrumb">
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
          </nav>
          <p className="hidden md:block">{hero.tags.join("  ·  ")}</p>
        </motion.div>

        <div className="mt-[clamp(2rem,6svh,3.5rem)] grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <Heading
              as="h1"
              play={ready}
              lines={hero.lines}
              className="text-[clamp(2.6rem,min(5.8vw,9.5svh),6.5rem)] leading-[0.97] tracking-[-0.05em]"
            />
            <motion.p {...enter(0.35)} className="mt-[clamp(1.25rem,3.5svh,2rem)] max-w-[36rem] text-[clamp(1.05rem,1.25vw,1.2rem)] leading-relaxed text-slate">
              {hero.sub}
            </motion.p>
            <motion.div {...enter(0.45)} className="mt-[clamp(1.5rem,4svh,2.25rem)] flex flex-wrap items-center gap-3">
              <Button variant="primary" icon={<ArrowUpRight size={18} />} onClick={() => open(service.title)}>
                {hero.primary}
              </Button>
              <Button variant="outline" href="#process" icon={<ArrowDown size={16} />}>
                See the process
              </Button>
            </motion.div>
          </div>

          {/* the live product screen; stays light in night mode, like a screenshot */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 28, scale: 0.98 }}
            animate={ready ? { opacity: 1, y: 0, scale: 1 } : undefined}
            transition={{ duration: dur.lg, ease: ease.out, delay: 0.25 }}
            className="keep-light relative h-[clamp(17rem,44svh,29rem)] overflow-hidden rounded-[28px] border border-line bg-mist lg:col-span-5"
          >
            <ServiceVisual service={service.key} />
          </motion.div>
        </div>

        <motion.ul
          {...enter(0.55)}
          aria-label={`${service.title} covers`}
          className="mt-[clamp(2rem,6svh,3.5rem)] flex flex-wrap gap-x-7 gap-y-2 border-t border-line pt-4"
        >
          {hero.chips.map((c) => (
            <li key={c} className="mono-label flex items-center gap-2 text-ink">
              <span aria-hidden className="size-1.5 rounded-full bg-teal" />
              {c}
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
