"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { clients, services } from "@/lib/content";
import { Marquee } from "@/components/ui/marquee";

export function Clients() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // Two scroll-driven rails of service names drift in opposite directions.
  const xA = useTransform(scrollYProgress, [0, 1], ["0%", "-28%"]);
  const xB = useTransform(scrollYProgress, [0, 1], ["-28%", "0%"]);
  const names = [...services, ...services].map((s) => s.title);

  return (
    <section ref={ref} className="relative overflow-hidden bg-paper pt-10 pb-8 text-ink sm:pt-12">
      {/* one compact row: label + logo marquee */}
      <div className="container-x flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-10">
        <p className="shrink-0 text-[16px] font-medium text-ink/75 lg:max-w-[13rem]">Trusted by growing businesses</p>
        <Marquee duration={32} className="min-w-0 flex-1">
          {[...clients, ...clients].map((c, i) => (
            <div key={`${c.name}-${i}`} className="isolate mx-8 flex h-12 w-36 items-center justify-center bg-paper sm:mx-12">
              <Image
                src={c.src}
                alt={`${c.name} logo`}
                width={c.w}
                height={c.h}
                sizes="144px"
                className="max-h-11 w-auto object-contain opacity-70 mix-blend-multiply grayscale contrast-125 transition duration-500 hover:opacity-100 hover:grayscale-0 hover:contrast-100"
              />
            </div>
          ))}
        </Marquee>
      </div>

      <div aria-hidden className="mt-8 select-none space-y-1 overflow-hidden border-t border-ink/10 pt-6">
        <motion.div style={{ x: xA }} className="flex w-max gap-[0.6em] whitespace-nowrap text-[clamp(1.6rem,3.6vw,4rem)]">
          {names.map((n, i) => (
            <span
              key={`a-${i}`}
              className="font-display text-[clamp(1.6rem,3.6vw,4rem)] leading-none font-extrabold text-transparent [-webkit-text-stroke:1.5px_rgba(8,8,28,0.22)] transition-colors duration-500 hover:text-cobalt hover:[-webkit-text-stroke:1.5px_transparent]"
            >
              {n}
            </span>
          ))}
        </motion.div>
        <motion.div style={{ x: xB }} className="flex w-max gap-[0.6em] whitespace-nowrap text-[clamp(1.6rem,3.6vw,4rem)]">
          {names
            .slice()
            .reverse()
            .map((n, i) => (
              <span
                key={`b-${i}`}
                className="font-display text-[clamp(1.6rem,3.6vw,4rem)] leading-none font-extrabold text-transparent [-webkit-text-stroke:1.5px_rgba(8,8,28,0.22)] transition-colors duration-500 hover:text-signal hover:[-webkit-text-stroke:1.5px_#08081C]"
              >
                {n}
              </span>
            ))}
        </motion.div>
      </div>
    </section>
  );
}
