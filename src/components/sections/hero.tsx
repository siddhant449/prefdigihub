"use client";

import { AnimatePresence, motion, useInView, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, ChevronDown, MessageCircle, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { useAudit } from "@/components/providers/audit-modal";
import { useIntroReady } from "@/components/providers/intro";
import { industries, whatsapp, type IndustryKey } from "@/lib/hero-data";
import { dur, ease } from "@/lib/motion";
import { Tilt } from "@/components/motion/scroll-fx";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

// WebGL is decoration: load it after the page is interactive.
const ParticleMark = dynamic(() => import("@/components/gl/particle-mark").then((m) => m.ParticleMark), {
  ssr: false,
});
const LiquidField = dynamic(() => import("@/components/gl/liquid-field").then((m) => m.LiquidField), {
  ssr: false,
});

const PEOPLE = [
  { name: "Rahul", source: "Google" },
  { name: "Aisha", source: "ChatGPT" },
  { name: "Omar", source: "Google Maps" },
  { name: "Priya", source: "Instagram" },
  { name: "Daniel", source: "Gemini" },
  { name: "Mei", source: "Perplexity" },
];

const SOURCE_DOT: Record<string, string> = {
  Google: "#1F5FA6",
  ChatGPT: "#1FA97A",
  "Google Maps": "#E5484D",
  Instagram: "#D6409F",
  Gemini: "#3B9CBB",
  Perplexity: "#0B1220",
};

type Enquiry = { key: number; name: string; source: string; query: string };

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { open } = useAudit();
  const ready = useIntroReady();
  const reduce = useSafeReducedMotion();

  // scroll out: the frame settles back, the headline lines slide apart and the
  // card rises faster than the page
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const frameScale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const copyY = useTransform(scrollYProgress, [0, 1], ["0%", "-10%"]);
  const l1 = useTransform(scrollYProgress, [0, 1], ["0vw", "-16vw"]);
  const l2 = useTransform(scrollYProgress, [0, 1], ["0vw", "11vw"]);
  const l3 = useTransform(scrollYProgress, [0, 1], ["0vw", "-7vw"]);
  const cardY = useTransform(scrollYProgress, [0, 1], ["0%", "-38%"]);
  const cardRotate = useTransform(scrollYProgress, [0, 1], [0, -3]);
  const fade = useTransform(scrollYProgress, [0.35, 0.9], [1, 0]);

  return (
    <section id="top" ref={ref} className="relative flex h-[100svh] min-h-[600px] flex-col pt-[76px]">
      {/* the whole frame (backdrop and copy) opens out of a small window as the intro lifts */}
      <motion.div
        style={reduce ? undefined : { scale: frameScale }}
        className="hero-frame relative mx-[clamp(0.5rem,1vw,1rem)] mb-[clamp(0.5rem,1vw,1rem)] flex-1 origin-top overflow-hidden rounded-[clamp(1.25rem,2.4vw,2rem)]"
        initial={false}
        animate={{
          clipPath: ready || reduce ? "inset(0% 0% 0% 0% round 0px)" : "inset(4% 4% 4% 4% round 40px)",
        }}
        transition={{ duration: reduce ? 0 : 1.5, ease: ease.inOut }}
      >
        <motion.div data-surface="dark" className="absolute inset-0 overflow-hidden bg-navy">
          <motion.div
            className="absolute inset-0"
            initial={false}
            animate={{ scale: ready || reduce ? 1 : 1.25 }}
            transition={{ duration: reduce ? 0 : 2.2, ease: ease.out }}
          >
            <LiquidField />
          </motion.div>
          {/* the mark, made of dots: assembles on arrival, parts around the pointer, bursts on scroll */}
          <ParticleMark play={ready} scatter={scrollYProgress} />
        </motion.div>

        <motion.div
          data-surface="dark"
          style={reduce ? undefined : { y: copyY }}
          className="container-x relative z-10 flex h-full flex-col justify-between py-[clamp(1.25rem,4svh,3rem)]"
        >
          {/* top row: section numeral + scroll cue */}
          <div className="flex items-start justify-between">
            <motion.span
              className="mono-label flex items-baseline gap-3 text-ice"
              initial={{ opacity: 0, y: 12 }}
              animate={ready ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: dur.md, ease: ease.out, delay: 0.9 }}
            >
              <span className="text-white">(01)</span> Digital growth agency
            </motion.span>
            <motion.div
              aria-hidden
              className="mono-label hidden items-center gap-3 text-white/75 sm:flex"
              initial={{ opacity: 0 }}
              animate={ready ? { opacity: 1 } : undefined}
              transition={{ duration: dur.md, delay: 1.4 }}
            >
              Scroll to explore
              <span className="relative h-10 w-px overflow-hidden bg-white/20">
                <span className="absolute inset-x-0 top-0 h-1/2 animate-[scroll-cue_1.8s_cubic-bezier(0.65,0,0.35,1)_infinite] bg-ice" />
              </span>
            </motion.div>
          </div>

          {/* bottom: message + product card */}
          <div className="grid items-end gap-8 lg:grid-cols-[1.35fr_1fr] xl:gap-16">
            <div>
              <LineReveal
                as="h1"
                play={ready}
                delay={0.55}
                className="text-[clamp(2.6rem,min(7vw,11svh),8rem)] leading-[0.96] tracking-[-0.045em] text-white"
                lines={[
                  "Get found.",
                  <>
                    Get <span className="em-serif pr-[0.06em]">chosen.</span>
                  </>,
                  <span key="3" className="text-ice">
                    Get more customers.
                  </span>,
                ]}
                lineStyles={reduce ? undefined : [{ x: l1 }, { x: l2 }, { x: l3 }]}
              />
              <motion.div style={reduce ? undefined : { opacity: fade }}>
                <motion.p
                  className="mt-[clamp(1rem,3svh,1.75rem)] max-w-[40rem] text-[clamp(1rem,min(1.3vw,2.1svh),1.2rem)] leading-relaxed text-white/85"
                  // visible from the first frame (LCP); only slides
                  initial={{ y: 16 }}
                  animate={ready ? { y: 0 } : undefined}
                  transition={{ duration: dur.md, ease: ease.out, delay: 1 }}
                >
                  Your customers are searching on Google, asking ChatGPT, scrolling Instagram and checking Maps. We make
                  sure they find you there, choose you, and get in touch.
                </motion.p>
                <motion.div
                  className="mt-[clamp(1.25rem,3.5svh,2.25rem)] flex flex-wrap items-center gap-3"
                  initial={{ opacity: 0, y: 16 }}
                  animate={ready ? { opacity: 1, y: 0 } : undefined}
                  transition={{ duration: dur.md, ease: ease.out, delay: 1.15 }}
                >
                  <Button variant="light" onClick={() => open()} icon={<ArrowUpRight size={18} />}>
                    Get a free growth audit
                  </Button>
                  <span className="hidden sm:contents">
                    <Button variant="outline-light" href="#services">
                      Explore our services
                    </Button>
                  </span>
                  <a
                    href={whatsapp.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full px-3 py-3 text-[15px] font-medium text-white/90 underline decoration-white/35 underline-offset-[6px] transition-colors hover:text-ice hover:decoration-ice focus-visible:text-ice"
                  >
                    <MessageCircle size={18} className="text-[#4ADE80]" />
                    Chat on WhatsApp
                  </a>
                </motion.div>
              </motion.div>
            </div>

            <motion.div
              className="hidden lg:block"
              style={reduce ? undefined : { y: cardY, rotate: cardRotate }}
            >
              <Tilt max={7}>
                <BusinessCard ready={ready} />
              </Tilt>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function BusinessCard({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduce = useSafeReducedMotion();
  const [industry, setIndustry] = useState<IndustryKey>("logistics");
  const [count, setCount] = useState(128);
  const [tick, setTick] = useState(0);
  const [feed, setFeed] = useState<Enquiry[]>(() =>
    [0, 1, 2].map((i) => ({ key: -i - 1, ...PEOPLE[i], query: industries.logistics.queries[i] })),
  );

  // a new enquiry lands every few seconds while the card is on screen
  useEffect(() => {
    if (!ready || !inView || reduce) return;
    const t = setTimeout(() => {
      const i = (tick + 3) % PEOPLE.length;
      const p = PEOPLE[i];
      setFeed((f) => [{ key: Date.now(), ...p, query: industries[industry].queries[i] }, ...f].slice(0, 3));
      setCount((n) => n + 1);
      setTick((n) => n + 1);
    }, 3200);
    return () => clearTimeout(t);
  }, [ready, inView, reduce, tick, industry]);

  const pickIndustry = (k: IndustryKey) => {
    setIndustry(k);
    setFeed((f) => f.map((e, i) => ({ ...e, query: industries[k].queries[(tick + i) % 6] })));
  };

  return (
    <motion.div
      ref={ref}
      className="relative ml-auto w-full max-w-[440px] rounded-[24px] bg-surface p-5 text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,0.55)] [@media(max-height:780px)]:p-4"
      initial={{ opacity: 0, y: 60, rotate: 2 }}
      animate={ready ? { opacity: 1, y: 0, rotate: 0 } : undefined}
      transition={{ duration: dur.lg, ease: ease.out, delay: 1.05 }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={industry}
              className="font-display text-[17px] leading-tight font-semibold"
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -8, opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              {industries[industry].business}
            </motion.p>
          </AnimatePresence>
          <p className="mt-1 flex items-center gap-1 text-[14px] text-slate">
            <Star size={14} className="fill-[#F5B83D] text-[#F5B83D]" />
            4.9 rating, open now
          </p>
        </div>
        <div className="shrink-0 text-right">
          <div className="relative ml-auto h-[2.4rem] overflow-hidden font-display text-[2.25rem] leading-none font-semibold tracking-[-0.03em] tabular-nums">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={count}
                className="block"
                initial={{ y: "100%" }}
                animate={{ y: "0%" }}
                exit={{ y: "-100%" }}
                transition={{ duration: 0.5, ease: ease.out }}
              >
                {count}
              </motion.span>
            </AnimatePresence>
          </div>
          <p className="mt-1 text-[14px] text-slate">
            enquiries this month <span className="font-semibold text-[#15835E]">+38%</span>
          </p>
        </div>
      </div>

      <label className="relative mt-4 block">
        <span className="sr-only">Your industry</span>
        <select
          value={industry}
          onChange={(e) => pickIndustry(e.target.value as IndustryKey)}
          className="h-11 w-full cursor-pointer appearance-none rounded-full border border-line bg-mist pr-10 pl-4 text-[15px] font-medium text-ink transition-colors hover:border-ink/30 focus-visible:border-brand focus-visible:outline-none"
        >
          {(Object.keys(industries) as IndustryKey[]).map((k) => (
            <option key={k} value={k}>
              {industries[k].label}
            </option>
          ))}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-slate" />
      </label>

      <ul className="mt-4 space-y-2 [@media(max-height:820px)]:[&>li:nth-child(n+3)]:hidden [@media(max-height:700px)]:[&>li:nth-child(n+2)]:hidden">
        <AnimatePresence initial={false}>
          {feed.map((f) => (
            <motion.li
              key={f.key}
              layout
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="rounded-2xl border border-line bg-surface px-4 py-3"
            >
              <div className="flex items-center justify-between gap-3 text-[14px] text-slate">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full" style={{ background: SOURCE_DOT[f.source] }} />
                  <span className="font-semibold text-ink">{f.name}</span> on {f.source}
                </span>
                <span>just now</span>
              </div>
              <p className="mt-1 text-[15px] leading-snug font-medium">{f.query}</p>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <p className="mt-3 text-[14px] text-slate">Illustrative example</p>
    </motion.div>
  );
}
