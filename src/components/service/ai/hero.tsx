"use client";

import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import type { ServicePageProps } from "../pages/types";
import { useAudit } from "@/components/providers/audit-modal";
import { useIntroReady } from "@/components/providers/intro";
import { Button } from "@/components/ui/button";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { plain } from "@/components/ui/text/accent";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { useDarkZone } from "@/lib/page-theme";
import { dur, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Crumbs } from "../seo/crumbs";

/** the promise split into Lusion's two statements: upright left, serif italic right */
const LEFT = ["Get discovered,", "cited and"];
const RIGHT = ["chosen in", "AI search."];

/**
 * AI Search hero, after Lusion's held split statement: a navy first screen
 * that stays put for a second screen of scroll. While it holds, the upright
 * half drifts left and the serif half drifts right (4vw each), the serif
 * half warms to ice, and the answer surfaces light up one by one along the
 * bottom. Phones and reduced motion: a normal screen, nothing held.
 */
export function AiHero({ service, page }: ServicePageProps) {
  const ready = useIntroReady();
  const reduce = useSafeReducedMotion();
  const calm = useCalmMotion();
  const { open } = useAudit();
  const { hero } = page;
  const ref = useRef<HTMLElement>(null);
  useDarkZone(ref);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const leftX = useTransform(p, [0, 1], ["0vw", "-4vw"]);
  const rightX = useTransform(p, [0, 1], ["0vw", "4vw"]);
  const serif = useTransform(p, [0.2, 0.6], ["#ffffff", "#a7e3f2"]);

  const enter = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: dur.md, ease: ease.out, delay },
  });
  const held = !calm;

  return (
    <section ref={ref} id="top" data-surface="dark" className={cn("relative bg-navy text-white", held && "h-[200svh]")}>
      <div className={cn("relative overflow-hidden", held ? "sticky top-0 h-svh" : "min-h-svh")}>
        {/* a quiet dotted field, brightest behind the statement */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, rgba(167,227,242,0.14) 1px, transparent 0)",
            backgroundSize: "30px 30px",
            maskImage: "radial-gradient(70% 60% at 50% 55%, #000 20%, transparent 75%)",
          }}
        />
        <div className="container-x relative flex min-h-svh flex-col pt-[clamp(6.5rem,15svh,9rem)] pb-[clamp(1.5rem,5svh,3rem)] lg:h-svh lg:min-h-0">
          <motion.div {...enter(0)}>
            <Crumbs title={service.title} tags={hero.tags} dark />
          </motion.div>

          <div className="flex flex-1 flex-col justify-center gap-[clamp(0.75rem,2.5svh,1.75rem)] py-[clamp(2rem,6svh,3rem)]">
            <motion.div style={held ? { x: leftX } : undefined}>
              <LineReveal
                as="h1"
                play={ready}
                label={plain(hero.lines.join(" "))}
                lines={LEFT}
                className="font-display text-[clamp(1.9rem,min(6.2vw,10.5svh),7rem)] leading-[0.95] font-medium tracking-[-0.045em] uppercase"
              />
            </motion.div>
            <motion.div aria-hidden style={held ? { x: rightX, color: serif } : undefined} className="self-end text-right">
              <LineReveal
                as="p"
                play={ready}
                delay={0.18}
                lines={RIGHT}
                className="em-serif text-[clamp(2.2rem,min(7vw,11.5svh),7.75rem)] leading-[0.95]"
              />
            </motion.div>
          </div>

          <div className="grid items-end gap-6 lg:grid-cols-12">
            <motion.p {...enter(0.35)} className="max-w-[30rem] text-[16px] leading-relaxed text-white/75 lg:col-span-5">
              {hero.sub}
            </motion.p>
            <motion.div {...enter(0.45)} className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:col-start-6">
              <Button variant="light" icon={<ArrowUpRight size={18} />} onClick={() => open(service.title)}>
                {hero.primary}
              </Button>
              <Button variant="outline-light" href="#process" icon={<ArrowDown size={16} />}>
                See the framework
              </Button>
            </motion.div>
            <motion.ul {...enter(0.55)} aria-label="Where you can show up" className="flex flex-wrap gap-x-5 gap-y-2 lg:col-span-3 lg:justify-end">
              {hero.chips.map((c, i) => (
                <Surface key={c} label={c} i={i} n={hero.chips.length} p={p} lit={!held} />
              ))}
            </motion.ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/** one answer surface; lights as the held scroll passes its share of the way */
function Surface({ label, i, n, p, lit }: { label: string; i: number; n: number; p: MotionValue<number>; lit: boolean }) {
  const start = 0.1 + (i / n) * 0.7;
  const opacity = useTransform(p, [start, start + 0.12], [0.5, 1]);
  return (
    <motion.li style={lit ? undefined : { opacity }} className="mono-label flex items-center gap-2 text-white">
      <span aria-hidden className="size-1.5 rounded-full bg-ice" />
      {label}
    </motion.li>
  );
}
