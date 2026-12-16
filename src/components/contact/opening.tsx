"use client";

import { motion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { useIntroReady } from "@/components/providers/intro";
import { Button } from "@/components/ui/button";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { WhatsAppIcon } from "@/components/ui/whatsapp-button";
import { greetings, office } from "@/lib/contact-page";
import { contact } from "@/lib/content";
import { dur, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Clip } from "./clip";
import { OfficeTime } from "./office-time";

/**
 * Contact opening, after Exo Ape's contact page: a greeting in six languages,
 * very large, glides across the whole screen and straight through a portrait
 * film of someone mid-call. It is two copies of one line, in step: ink on the
 * page, white inside the film. The words sit in the four corners around it.
 */
export function ContactOpening() {
  const ready = useIntroReady();
  const reduce = useSafeReducedMotion();
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 18 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: reduce ? 0 : dur.md, ease: ease.out, delay: reduce ? 0 : delay },
  });

  return (
    <section
      id="top"
      className="relative flex h-[100svh] min-h-[600px] flex-col overflow-x-clip pt-[76px] max-h-[1500px] stage:max-h-none"
    >
      <div className="container-x relative grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)_auto] gap-y-[clamp(1rem,2.6svh,2rem)] pt-[clamp(0.75rem,2.4svh,2rem)] pb-[clamp(1rem,3.2svh,2.25rem)] stage:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] stage:grid-rows-[auto_minmax(0,1fr)] stage:gap-x-[clamp(1.5rem,2.4vw,3rem)]">
        <LineReveal
          as="h1"
          play={ready}
          delay={0.25}
          className="relative z-20 text-[clamp(2.15rem,min(9.6vw,6svh),5rem)] leading-[1.02] tracking-[-0.04em] text-ink stage:col-start-1 stage:row-start-1 stage:text-[clamp(1.9rem,min(3.2vw,6.4svh),4rem)]"
          lines={[
            "Let's make your",
            "next stage of",
            <span key="3" className="em-serif pr-[0.06em] text-brand">
              growth happen.
            </span>,
          ]}
        />

        {/* the film and the greeting */}
        <div className="relative mx-auto aspect-[4/5] h-full max-w-full min-w-0 stage:col-start-2 stage:row-span-2 stage:row-start-1 stage:aspect-auto stage:w-[min(34vw,66svh)]">
          <motion.div
            className="absolute inset-y-0 left-1/2 w-screen -translate-x-1/2"
            initial={{ opacity: 0 }}
            animate={ready ? { opacity: 1 } : undefined}
            transition={{ duration: reduce ? 0 : 1.2, delay: reduce ? 0 : 0.5 }}
          >
            <Greeting still={reduce} className="text-ink" />
          </motion.div>
          <motion.div
            data-surface="dark"
            className="absolute inset-0 z-10 overflow-hidden rounded-[clamp(1.25rem,2vw,2rem)] bg-navy"
            initial={{ clipPath: "inset(100% 0% 0% 0% round 28px)" }}
            animate={ready ? { clipPath: "inset(0% 0% 0% 0% round 28px)" } : undefined}
            transition={{ duration: reduce ? 0 : 1.3, ease: ease.inOut }}
          >
            <motion.div
              className="absolute inset-0"
              initial={{ scale: 1.2 }}
              animate={ready ? { scale: 1 } : undefined}
              transition={{ duration: reduce ? 0 : 2, ease: ease.out }}
            >
              <Clip name="caller" eager className="object-[50%_20%]" />
            </motion.div>
            <div className="absolute inset-0 rounded-[inherit] bg-[linear-gradient(to_bottom,transparent_38%,rgba(6,22,63,0.62)_66%,rgba(6,22,63,0.5))]" />
            <div className="absolute inset-y-0 left-1/2 w-screen -translate-x-1/2">
              <Greeting still={reduce} className="text-white" />
            </div>
          </motion.div>
        </div>

        {/* right column: the promise at the top, the office at the bottom */}
        <motion.p
          {...rise(0.75)}
          className="relative z-20 ml-auto hidden max-w-[30ch] text-[clamp(1.0625rem,min(1.25vw,2.2svh),1.25rem)] leading-relaxed text-slate stage:block stage:col-start-3 stage:row-start-1"
        >
          Tell us what you&apos;re working towards. Whether you need more leads, stronger visibility or better-performing
          campaigns, we&apos;ll help you figure out the right next move.
        </motion.p>
        <motion.p
          {...rise(0.95)}
          // leaves the corner to the floating WhatsApp button until the side margin is wide enough
          className="relative z-20 mr-[76px] hidden self-end text-right text-[17px] leading-snug text-slate stage:block stage:col-start-3 stage:row-start-2 min-[1820px]:mr-0"
        >
          <span className="block font-display text-[clamp(1.5rem,2vw,2.1rem)] leading-tight font-medium tracking-[-0.02em] text-ink">
            <OfficeTime />
          </span>
          right now in {office.city}
        </motion.p>

        <motion.div
          {...rise(0.85)}
          className="relative z-20 flex flex-wrap items-center gap-x-3 gap-y-1 stage:col-start-1 stage:row-start-2 stage:self-end"
        >
          <div className="mb-3 w-full stage:hidden [@media(max-height:760px)]:hidden">
            <p className="max-w-[46ch] text-[clamp(1rem,2.1vw,1.25rem)] leading-relaxed text-slate">
              Tell us what you&apos;re working towards and we&apos;ll help you figure out the right next move.
            </p>
          </div>
          <Button variant="primary" href="#enquiry" icon={<ArrowDown size={18} />}>
            Tell us about your goals
          </Button>
          <a
            href={contact.whatsapp.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full px-3 py-3 text-[16px] font-medium text-ink underline decoration-ink/30 underline-offset-[6px] transition-colors hover:text-brand hover:decoration-brand focus-visible:text-brand"
          >
            <WhatsAppIcon className="size-[18px] text-[#1FA855]" />
            Chat on WhatsApp
          </a>
        </motion.div>
      </div>
    </section>
  );
}

/** One copy of the gliding line. Both copies start in the same frame, so they stay in step. */
function Greeting({ still, className }: { still: boolean; className?: string }) {
  return (
    <div aria-hidden className={cn("absolute inset-x-0 top-[65%] -translate-y-1/2 overflow-hidden", className)}>
      <div
        className="flex w-max text-[clamp(5rem,min(13vw,22.5svh),16rem)] leading-[1.18] whitespace-nowrap will-change-transform"
        style={still ? undefined : { animation: "marquee 46s linear infinite" }}
      >
        {[0, 1].map((half) => (
          <div key={half} className="flex">
            {greetings.map((g, i) => (
              <span
                key={g}
                className={cn(
                  "pr-[0.5em]",
                  i % 2 ? "em-serif" : "font-display font-medium tracking-[-0.05em]",
                )}
              >
                {g}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
