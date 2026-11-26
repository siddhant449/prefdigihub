"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { clients, serviceHref, services } from "@/lib/content";
import { Marquee } from "@/components/ui/marquee";
import { RollLink } from "@/components/ui/text/roll-link";
import { dur, ease, inViewMargin } from "@/lib/motion";

/**
 * v2 trust strip, right under the hero frame: label + client logo marquee,
 * then a slim index of the seven services. Logos sit in an isolated mist box
 * with multiply (some files have white backgrounds). The mono version is a
 * baked grayscale file, so nothing here uses a CSS filter.
 */
export function Clients() {
  const reduce = useReducedMotion();
  const rise = (delay = 0) => ({
    initial: reduce ? false : ({ opacity: 0, y: 18 } as const),
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: inViewMargin },
    transition: { duration: dur.md, ease: ease.out, delay },
  });

  return (
    <section aria-label="Clients and services" className="relative bg-mist pt-[clamp(2rem,6svh,4rem)] text-ink">
      <motion.div {...rise()} className="container-x flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-12">
        <p className="flex shrink-0 items-center gap-3 text-[15px] font-medium text-slate">
          <span aria-hidden className="h-px w-8 bg-brand" />
          Trusted by growing businesses
        </p>
        <Marquee duration={36} className="min-w-0 flex-1">
          {clients.map((c) => (
            <div
              key={c.name}
              className="relative isolate mx-6 flex h-14 w-40 items-center justify-center bg-mist sm:mx-10 [&:hover>img:last-child]:opacity-100 [&:hover>img:first-child]:opacity-0"
            >
              <Image
                src={c.src.replace("/clients/", "/clients/gray/")}
                alt={`${c.name} logo`}
                width={c.w}
                height={c.h}
                sizes="160px"
                className="max-h-12 w-auto object-contain opacity-85 mix-blend-multiply transition-opacity duration-500"
              />
              {/* colour version fades in over the mono one on hover */}
              <Image
                src={c.src}
                alt=""
                aria-hidden
                width={c.w}
                height={c.h}
                sizes="160px"
                className="absolute inset-0 m-auto max-h-12 w-auto object-contain opacity-0 mix-blend-multiply transition-opacity duration-500"
              />
            </div>
          ))}
        </Marquee>
      </motion.div>

      {/* slim service index: static links on large screens, a ticker below */}
      <motion.div {...rise(0.1)} className="container-x mt-[clamp(1.75rem,4svh,2.75rem)]">
        <div className="border-y border-line py-4">
          <ul className="hidden items-center justify-between gap-4 xl:flex">
            {services.map((s, i) => (
              <li key={s.key} className="flex items-center gap-4">
                {i > 0 && <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-teal" />}
                <RollLink
                  href={serviceHref[s.key]}
                  className="text-[15px] font-medium whitespace-nowrap text-ink transition-colors hover:text-brand focus-visible:text-brand"
                >
                  {s.title}
                </RollLink>
              </li>
            ))}
          </ul>
          <Marquee duration={30} className="xl:hidden" pauseOnHover={false}>
            {services.map((s) => (
              <span key={s.key} className="flex items-center gap-4 pr-4 text-[15px] font-medium whitespace-nowrap">
                <span aria-hidden className="size-1.5 rounded-full bg-teal" />
                {s.title}
              </span>
            ))}
          </Marquee>
        </div>
      </motion.div>
    </section>
  );
}
