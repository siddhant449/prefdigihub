"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, Phone } from "lucide-react";
import { useRef } from "react";
import type { Service } from "@/lib/content";
import type { ServicePage } from "@/lib/service-pages";
import { contact } from "@/lib/content";
import { useAudit } from "@/components/providers/audit-modal";
import { Button } from "@/components/ui/button";
import { SmartLink } from "@/components/ui/smart-link";
import { accent, plain } from "@/components/ui/text/accent";
import { cn } from "@/lib/utils";
import { useCalmMotion, useCalmValue } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Glow } from "@/components/ui/atmosphere";
import { Rise } from "./parts";

/** Service page close: the page's own question. */
export function ServiceCta({ service, page }: { service: Service; page: ServicePage }) {
  return <PageCta {...page.cta} topic={service.title} />;
}

/**
 * Inner-page closing call (About, Services, each service), after the giant
 * sign-offs of 14islands and Rejouice: the page's question set huge, each line
 * sized from the longest so it nearly fills the width, the two lines drifting
 * toward each other as the section scrolls by. The body and the two actions
 * sit small beneath. Separate from the home page's closing section on purpose.
 */
export function PageCta({
  lines,
  body,
  primary,
  secondary,
  topic,
}: {
  lines: string[];
  body: string;
  primary: string;
  secondary: string;
  /** preselects the audit form's service; omit for a general enquiry */
  topic?: string;
}) {
  const { open } = useAudit();
  const ref = useRef<HTMLElement>(null);
  const calm = useCalmMotion();
  const reduce = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // line one drifts in from the right, line two from the left; both stay inside the container padding
  const xA = useCalmValue(useTransform(scrollYProgress, [0, 1], ["5vw", "-1.5vw"]), "0vw", calm);
  const xB = useCalmValue(useTransform(scrollYProgress, [0, 1], ["-5vw", "1.5vw"]), "0vw", calm);

  const longest = Math.max(...lines.map((l) => plain(l).length));
  // ~0.54em per character for General Sans at this tracking; aim for ~86vw
  const size = `clamp(2.5rem, min(${(86 / (longest * 0.54)).toFixed(2)}vw, 16svh), 10.5rem)`;

  return (
    <section
      id="contact"
      ref={ref}
      className="relative overflow-hidden bg-mist pt-[clamp(3.5rem,10svh,6.5rem)] max-md:pt-12 pb-[clamp(4.5rem,13svh,8.5rem)] max-md:pb-12 text-ink"
    >
      {/* the close glows: a pale field behind the second line, the logo blue under the actions */}
      <Glow tone="ice" className="top-[8%] -right-[16vw] size-[64vw]" drift={110} />
      <Glow tone="brand" className="-bottom-[22vw] -left-[12vw] size-[50vw]" drift={70} />
      <div className="relative container-x">
        <Rise>
          <p className="mono-label flex items-center justify-between gap-6 text-slate">
            <span className="flex items-center gap-2 text-brand">
              <span aria-hidden className="size-1.5 rounded-full bg-teal" />
              Next step
            </span>
            <span className="hidden sm:block">Working with businesses globally</span>
          </p>
        </Rise>

        <h2 className="mt-[clamp(2rem,6svh,3.5rem)] max-md:mt-7 font-display leading-[0.98] font-medium tracking-[-0.05em]" style={{ fontSize: size }}>
          {lines.map((l, i) => (
            <span key={l} className={cn("block", i % 2 === 1 && "text-right")}>
              <motion.span className="inline-block" style={{ x: i % 2 === 0 ? xA : xB }}>
                {/* in view is read on the mask: a wrapped line pushed fully below it never intersects */}
                <motion.span
                  className="-mx-[0.2em] -mb-[0.28em] inline-block overflow-hidden px-[0.2em] pb-[0.28em] align-top"
                  initial={reduce ? false : "hidden"}
                  whileInView="shown"
                  viewport={{ once: true, margin: "0px 0px -4% 0px" }}
                >
                  <motion.span
                    className="inline-block"
                    variants={{ hidden: { y: "110%" }, shown: { y: "0%" } }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: i * 0.08 }}
                  >
                    {accent(l)}
                  </motion.span>
                </motion.span>
              </motion.span>
            </span>
          ))}
        </h2>

        <div className="mt-[clamp(2.5rem,7svh,4.5rem)] max-md:mt-7 grid gap-8 max-md:gap-6 lg:grid-cols-12 lg:items-end">
          <Rise delay={0.15} className="lg:col-span-5">
            <p className="max-w-[32rem] text-[17px] leading-relaxed max-md:text-[16px] text-slate">{body}</p>
          </Rise>
          <Rise delay={0.25} className="flex flex-wrap items-center gap-x-7 gap-y-4 lg:col-span-7 lg:justify-end">
            <Button variant="dark" icon={<ArrowUpRight size={18} />} onClick={() => open(topic)}>
              {primary}
            </Button>
            <SmartLink href={contact.phoneHref} className="group relative inline-flex items-center gap-2.5 text-[16px] font-medium text-ink after:absolute after:-inset-x-2 after:-inset-y-2.5">
              <Phone size={16} aria-hidden />
              <span className="relative">
                {secondary}
                <span
                  aria-hidden
                  className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
                />
              </span>
            </SmartLink>
          </Rise>
        </div>
      </div>
    </section>
  );
}
