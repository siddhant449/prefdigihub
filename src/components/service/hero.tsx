"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { Service } from "@/lib/content";
import type { ServicePage } from "@/lib/service-pages";
import { useAudit } from "@/components/providers/audit-modal";
import { useIntroReady } from "@/components/providers/intro";
import { Button } from "@/components/ui/button";
import { SmartLink } from "@/components/ui/smart-link";
import { dur, ease } from "@/lib/motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { Heading } from "./parts";

/**
 * Service hero: breadcrumb + discipline tags on a hairline, the promise in
 * very large full-width type (serif accent), a rotating "See the process"
 * badge, the audit action and what the service covers. Pure type: the product
 * visuals belong to the home page. Everything fits the first screen.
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
          className="mono-label flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-slate"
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

        <div className="mt-[clamp(2rem,6svh,3.5rem)] grid items-end gap-8 lg:grid-cols-12">
          <Heading
            as="h1"
            play={ready}
            lines={hero.lines}
            className="text-[clamp(2.6rem,min(6.6vw,11svh),7.75rem)] leading-[0.95] tracking-[-0.05em] lg:col-span-10"
          />
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.85, rotate: -40 }}
            animate={ready ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
            transition={{ duration: dur.lg, ease: ease.out, delay: 0.5 }}
            className="hidden justify-end lg:col-span-2 lg:flex"
          >
            <ProcessBadge />
          </motion.div>
        </div>

        <div className="mt-[clamp(1.5rem,4.5svh,2.75rem)] grid items-end gap-6 lg:grid-cols-12">
          <motion.p {...enter(0.35)} className="max-w-[38rem] text-[clamp(1.05rem,1.25vw,1.2rem)] leading-relaxed text-slate lg:col-span-7">
            {hero.sub}
          </motion.p>
          <motion.div {...enter(0.45)} className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
            <Button variant="primary" icon={<ArrowUpRight size={18} />} onClick={() => open(service.title)}>
              {hero.primary}
            </Button>
            <Button variant="outline" href="#process" icon={<ArrowDown size={16} />} className="lg:hidden">
              See the process
            </Button>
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

/** A ring of type that turns slowly around an arrow; jumps to the process. */
function ProcessBadge() {
  const id = useId();
  const calm = useCalmMotion();
  const ring = "See the process  ·  See the process  ·  ";
  return (
    <a
      href="#process"
      aria-label="See the process"
      className="group relative grid size-[clamp(8.5rem,10vw,10rem)] place-items-center rounded-full border border-line text-ink transition-colors duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] hover:border-ink hover:bg-ink hover:text-on-ink focus-visible:bg-ink focus-visible:text-on-ink"
    >
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        className={calm ? "absolute inset-0 size-full" : "absolute inset-0 size-full animate-[spin_22s_linear_infinite]"}
      >
        <defs>
          <path id={id} d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text className="fill-current font-mono text-[9.6px] tracking-[0.1em] uppercase">
          <textPath href={`#${id}`} textLength={2 * Math.PI * 38 - 2}>
            {ring}
          </textPath>
        </text>
      </svg>
      <ArrowDown aria-hidden size={22} className="transition-transform duration-300 group-hover:translate-y-1" />
    </a>
  );
}
