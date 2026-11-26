"use client";

import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, Phone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Globe } from "@/components/gl/globe";
import { useAudit } from "@/components/providers/audit-modal";
import { Button } from "@/components/ui/button";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { contact } from "@/lib/content";
import { dur, ease, inViewMargin } from "@/lib/motion";
import { Scramble } from "@/components/motion/scramble";
import { useDarkZone } from "@/lib/page-theme";

const CLOCKS = [
  { city: "Ahmedabad", country: "India", tz: "Asia/Kolkata" },
  { city: "Dubai", country: "UAE", tz: "Asia/Dubai" },
];

/** Live local time for each office. Client-side only (no hydration drift) and only ticks while on screen. */
function useClock(active: boolean) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    if (!active) return;
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 15_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [active]);
  return now;
}

function formatTime(d: Date | null, tz: string) {
  if (!d) return "00:00";
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz });
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: inViewMargin },
  transition: { duration: dur.md, ease: ease.out, delay },
});

export function FinalCta() {
  const ref = useRef<HTMLElement>(null);
  const { open } = useAudit();
  const reduce = useReducedMotion();
  const inView = useInView(ref);
  const now = useClock(inView);

  // the frame settles into place as it arrives (mirror of the hero frame)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const frameScale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);
  useDarkZone(ref);

  return (
    <section
      id="contact"
      ref={ref}
      className="relative p-[clamp(0.5rem,1vw,1rem)] lg:h-[100svh] lg:min-h-[620px]"
    >
      <motion.div
        data-surface="dark"
        style={reduce ? undefined : { scale: frameScale }}
        className="relative isolate h-full overflow-hidden rounded-[clamp(1.25rem,2.4vw,2rem)] bg-navy text-white"
      >
        {/* atmosphere: plain gradients only (no blur next to the animating globe) */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(55% 65% at 82% 38%, rgba(59,156,187,0.28), transparent 70%), radial-gradient(60% 55% at 70% 100%, rgba(31,95,166,0.45), transparent 72%), radial-gradient(45% 50% at 0% 0%, rgba(11,37,87,0.9), transparent 70%)",
          }}
        />

        <div className="container-x grid h-full items-center gap-10 py-[clamp(3rem,10svh,5rem)] lg:grid-cols-[1.1fr_1fr] lg:gap-6 lg:py-[clamp(1.25rem,4svh,3rem)]">
          {/* message */}
          <div className="relative z-10 flex h-full flex-col justify-between gap-10">
            <motion.span {...rise(0)} className="numeral numeral-light text-[clamp(1.75rem,3vw,3rem)] leading-none">
              <Scramble text="07" trigger="view" duration={700} />
            </motion.span>

            <div>
              <motion.p {...rise(0.05)} className="flex items-center gap-2.5 text-[15px] font-medium text-ice">
                <span aria-hidden className="size-1.5 rounded-full bg-ice" />
                Free search visibility check
              </motion.p>

              <LineReveal
                as="h2"
                delay={0.1}
                className="mt-[clamp(0.75rem,2.2svh,1.25rem)] text-[clamp(2.25rem,min(4.6vw,8svh),5rem)] leading-[0.98] tracking-[-0.04em] text-white"
                lines={["Is your brand", "showing up where", <span key="3" className="text-ice">your customers search?</span>]}
              />

              <motion.p
                {...rise(0.3)}
                className="mt-[clamp(1rem,2.6svh,1.5rem)] max-w-[44ch] text-[clamp(1rem,min(1.3vw,2.1svh),1.15rem)] leading-relaxed text-white/80"
              >
                Find out how visible your business really is across Google, AI search, and the platforms influencing
                your next customer.
              </motion.p>

              <motion.div {...rise(0.4)} className="mt-[clamp(1.25rem,3.5svh,2.25rem)] flex flex-wrap items-center gap-3">
                <Button variant="light" onClick={() => open()} icon={<ArrowUpRight size={18} />}>
                  Check my search visibility
                </Button>
                <Button variant="outline-light" href={contact.phoneHref} icon={<Phone size={16} />}>
                  Talk to a search expert
                </Button>
              </motion.div>

              {/* office clocks: the two ice markers on the globe */}
              <motion.dl
                {...rise(0.5)}
                className="mt-[clamp(1.5rem,5svh,3rem)] grid max-w-md grid-cols-2 border-t border-white/15"
              >
                {CLOCKS.map((c, i) => (
                  <div
                    key={c.city}
                    className={
                      i === 0
                        ? "pt-4 pr-6 [@media(max-height:760px)]:pt-3"
                        : "border-l border-white/15 pt-4 pl-6 [@media(max-height:760px)]:pt-3"
                    }
                  >
                    <dt className="flex items-center gap-2 text-[14px] text-white/75">
                      <span aria-hidden className="size-1.5 rounded-full bg-ice" />
                      {c.city}, {c.country}
                    </dt>
                    <dd
                      className={`mt-1.5 font-display text-[clamp(1.375rem,2vw,1.75rem)] leading-none font-medium tracking-[-0.02em] tabular-nums transition-opacity duration-500 ${now ? "opacity-100" : "opacity-0"}`}
                    >
                      {formatTime(now, c.tz)}
                    </dd>
                  </div>
                ))}
              </motion.dl>
            </div>
          </div>

          {/* globe */}
          <div className="relative mx-auto aspect-square w-full max-w-[560px] lg:mr-[-2vw] lg:w-[min(44vw,74svh)] lg:max-w-none">
            <Globe className="absolute inset-0" />
            <p className="pointer-events-none absolute right-2 bottom-2 max-w-[24ch] text-right text-[14px] leading-relaxed text-white/75 sm:right-4 sm:bottom-4">
              Working with businesses across the USA, UK, Europe, Middle East and Asia-Pacific
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
