"use client";

import { motion } from "motion/react";
import { ArrowUpRight, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { Globe } from "@/components/gl/globe";
import { useAudit } from "@/components/providers/audit-modal";
import { Button } from "@/components/ui/button";
import { SplitReveal } from "@/components/ui/split-reveal";
import { contact } from "@/lib/content";
import { easeOutExpo } from "@/lib/utils";

const CLOCKS = [
  { city: "Ahmedabad", country: "India", tz: "Asia/Kolkata" },
  { city: "Dubai", country: "UAE", tz: "Asia/Dubai" },
];

/** Live local time for each office — rendered client-side only to avoid hydration drift. */
function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 15_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  return now;
}

function formatTime(d: Date | null, tz: string) {
  if (!d) return "00:00";
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz });
}

export function FinalCta() {
  const { open } = useAudit();
  const now = useClock();

  return (
    <section id="contact" className="relative isolate overflow-hidden bg-ink py-28 sm:py-36 lg:flex lg:h-[100svh] lg:min-h-[640px] lg:items-center lg:py-[clamp(2.5rem,8svh,7rem)]">
      {/* atmosphere */}
      <div aria-hidden className="absolute inset-0 -z-10 dot-grid opacity-40 mask-fade-y" />
      <div
        aria-hidden
        className="absolute -bottom-1/3 left-1/2 -z-10 h-[70vh] w-[120vw] -translate-x-1/2 rounded-[50%] bg-cobalt/25 blur-[120px]"
      />

      <div className="container-x grid items-center gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
        <div className="relative z-10">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: easeOutExpo }}
            className="flex items-center gap-3 text-[15px] text-haze"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-signal opacity-70" />
              <span className="relative inline-flex size-2 rounded-full bg-signal" />
            </span>
            Free search visibility check
          </motion.p>

          <SplitReveal
            as="h2"
            text="Is your brand showing up where your customers search?"
            className="mt-[clamp(1rem,2.5svh,1.5rem)] max-w-[14ch] text-[clamp(2.1rem,min(4.6vw,7svh),4.4rem)] font-bold leading-[1.02]"
            stagger={0.05}
          />

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: easeOutExpo, delay: 0.35 }}
            className="mt-[clamp(1rem,2.8svh,1.75rem)] max-w-[46ch] text-lg text-white/65"
          >
            Find out how visible your business really is across Google, AI search, and the platforms
            influencing your next customer.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: easeOutExpo, delay: 0.5 }}
            className="mt-[clamp(1.25rem,4svh,2.5rem)] flex flex-wrap items-center gap-3"
          >
            <Button variant="signal" onClick={() => open()} icon={<ArrowUpRight size={18} />}>
              Check my search visibility
            </Button>
            <Button variant="ghost" href={contact.phoneHref} icon={<Phone size={16} />}>
              Talk to a search expert
            </Button>
          </motion.div>

          {/* Office clocks — the two signal-yellow markers on the globe */}
          <motion.dl
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.7 }}
            className="mt-[clamp(1.5rem,5svh,3.5rem)] grid max-w-md grid-cols-2 border-t border-white/10"
          >
            {CLOCKS.map((c, i) => (
              <div
                key={c.city}
                className={
                  i === 0
                    ? "pt-5 pr-6 [@media(max-height:820px)]:pt-3"
                    : "border-l border-white/10 pt-5 pl-6 [@media(max-height:820px)]:pt-3"
                }
              >
                <dt className="flex items-center gap-2 text-[15px] text-white/75">
                  <span className="size-1.5 rounded-full bg-signal" />
                  {c.city}, {c.country}
                </dt>
                <dd className="mt-2 font-display text-2xl font-semibold tabular-nums [@media(max-height:820px)]:mt-1 [@media(max-height:820px)]:text-xl">
                  {formatTime(now, c.tz)}
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[640px] lg:-mr-10 lg:w-[min(46vw,70svh)] lg:max-w-none">
          <Globe className="absolute inset-0" />
          <p className="pointer-events-none absolute right-2 bottom-4 max-w-[22ch] text-right text-[14px] leading-relaxed text-white/70 sm:right-6">
            Working with businesses across the USA, UK, Europe, Middle East and Asia-Pacific
          </p>
        </div>
      </div>
    </section>
  );
}
