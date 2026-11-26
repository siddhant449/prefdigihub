"use client";

import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowDown, ArrowUpRight, ChevronDown, MessageCircle, Star } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type Ref } from "react";
import { SignalField } from "@/components/gl/signal-field";
import { Peep } from "@/components/visuals/peep";
import { Button } from "@/components/ui/button";
import { Marquee } from "@/components/ui/marquee";
import { useAudit } from "@/components/providers/audit-modal";
import { useIntroReady } from "@/components/providers/intro";
import { services } from "@/lib/content";
import type { PeepId } from "@/lib/characters";
import { easeOutExpo } from "@/lib/utils";
import { industries, whatsapp, type IndustryKey } from "@/lib/hero-data";

const LINES = ["Get found.", "Get chosen.", "Get more customers."];

/** The street: people searching in the places your customers really are. */
const CAST: { id: PeepId; name: string; source: string; cls: string; flip?: boolean }[] = [
  { id: "09-walker-tee", name: "Rahul", source: "Google", cls: "block" },
  { id: "05-chooser-pointing", name: "Aisha", source: "ChatGPT", cls: "hidden md:block" },
  { id: "11-casual-hands-in-pockets", name: "Omar", source: "Google Maps", cls: "block" },
  { id: "10-walker-pants", name: "Priya", source: "Instagram", cls: "hidden sm:block", flip: true },
  { id: "07-happy-customer-dancing", name: "Daniel", source: "Gemini", cls: "block" },
  { id: "03-shop-owner", name: "Mei", source: "Perplexity", cls: "hidden md:block", flip: true },
];

const SOURCE_COLOR: Record<string, string> = {
  Google: "#4D4DFF",
  ChatGPT: "#1FB874",
  "Google Maps": "#FF6B5B",
  Instagram: "#FF9F1C",
  Gemini: "#8B7CFF",
  Perplexity: "#2F8FD8",
};

type Enquiry = { key: number; name: string; source: string };

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const bubbleRefs = useRef<(HTMLDivElement | null)[]>([]);
  const { open } = useAudit();
  const reduce = useReducedMotion();
  const inView = useInView(ref);
  const ready = useIntroReady();

  // Pointer, shared by every character so their heads follow it.
  const px = useMotionValue(1200);
  const py = useMotionValue(300);
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      px.set(e.clientX);
      py.set(e.clientY);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [px, py]);

  // Story loop: someone asks, the path flows to your business, the enquiry lands.
  const [active, setActive] = useState(0);
  const [phase, setPhase] = useState<"ask" | "travel" | "land">("ask");
  const [count, setCount] = useState(128);
  const [feed, setFeed] = useState<Enquiry[]>([
    { key: -2, name: "Fatima", source: "Google Maps" },
    { key: -1, name: "Arjun", source: "ChatGPT" },
  ]);
  const [hop, setHop] = useState(0);

  // What the visitor tells us about their business re-themes the whole hero.
  const [industry, setIndustry] = useState<IndustryKey>("logistics");
  const query = (i: number) => industries[industry].queries[i];

  useEffect(() => {
    if (reduce || !inView || !ready) return;
    const t = setTimeout(
      () => {
        if (phase === "ask") setPhase("travel");
        else if (phase === "travel") {
          const c = CAST[active];
          setPhase("land");
          setCount((n) => n + 1);
          setHop((h) => h + 1);
          setFeed((f) => [{ key: Date.now(), name: c.name, source: c.source }, ...f].slice(0, 3));
        } else {
          // skip people hidden at this breakpoint
          setActive((a) => {
            for (let k = 1; k <= CAST.length; k++) {
              const n = (a + k) % CAST.length;
              if (bubbleRefs.current[n]?.offsetParent) return n;
            }
            return (a + 1) % CAST.length;
          });
          setPhase("ask");
        }
      },
      phase === "ask" ? 1800 : phase === "travel" ? 1100 : 900,
    );
    return () => clearTimeout(t);
  }, [phase, active, reduce, inView, ready]);

  // Path from the active bubble to the business card, in section coordinates.
  const [path, setPath] = useState<string | null>(null);
  const measure = useCallback(() => {
    const sec = ref.current;
    const card = cardRef.current;
    const bubble = bubbleRefs.current[active];
    if (!sec || !card || !bubble || bubble.offsetParent === null || card.offsetParent === null) {
      setPath(null);
      return;
    }
    const s = sec.getBoundingClientRect();
    const b = bubble.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    const x1 = b.left + b.width / 2 - s.left;
    const y1 = b.top - 4 - s.top;
    const x2 = c.left + c.width * 0.62 - s.left;
    const y2 = c.bottom - s.top;
    // Travel low and flat under the hero copy and buttons, then rise into the card.
    setPath(`M ${x1} ${y1} C ${x1 + (x2 - x1) * 0.55} ${y1 + 6}, ${x2} ${y1 - 8}, ${x2} ${y2 + 4}`);
  }, [active]);
  useLayoutEffect(() => {
    if (phase === "travel") measure();
  }, [measure, phase]);
  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-18%"]);
  const fieldScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);

  return (
    <>
    <section id="top" ref={ref} className="relative isolate flex h-[100svh] min-h-[600px] flex-col overflow-clip pt-[76px]">
      <motion.div
        className="absolute inset-0 -z-10"
        style={{ scale: fieldScale }}
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : undefined}
        transition={{ duration: 2, ease: "easeOut" }}
      >
        <SignalField />
      </motion.div>

      {/* ---------- top: message + your business ---------- */}
      <motion.div style={{ y: contentY }} className="container-x relative z-10 pt-[clamp(1.25rem,4.5svh,3.5rem)]">
        <div className="grid items-start gap-10 lg:grid-cols-[1.35fr_1fr] xl:gap-20">
          <div>
            <h1 className="text-[clamp(2rem,min(4.6vw,6.6svh),5.4rem)] leading-[0.98] font-bold" aria-label={LINES.join(" ")}>
              {LINES.map((line, i) => (
                <span key={line} className="block overflow-hidden pb-[0.06em]" aria-hidden>
                  <motion.span
                    className="block origin-bottom-left"
                    initial={{ y: "105%", rotate: 3 }}
                    animate={ready ? { y: "0%", rotate: 0 } : undefined}
                    transition={{ delay: 0.2 + i * 0.12, duration: 1.1, ease: easeOutExpo }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>
            <motion.p
              className="mt-[clamp(0.9rem,2.6svh,1.75rem)] max-w-[38rem] text-[clamp(1rem,min(1.3vw,2.1svh),1.25rem)] leading-relaxed text-white/80"
              // visible from the first frame (it is the LCP element); only slides
              initial={{ y: 18 }}
              animate={ready ? { y: 0 } : undefined}
              transition={{ delay: 0.35, duration: 1, ease: easeOutExpo }}
            >
              Your customers are searching on Google, asking ChatGPT, scrolling Instagram and checking Maps. We make
              sure they find you there, choose you, and get in touch.
            </motion.p>
            <motion.div
              className="mt-[clamp(1.1rem,3.4svh,2.25rem)] flex flex-wrap items-center gap-3"
              initial={{ opacity: 0, y: 16 }}
              animate={ready ? { opacity: 1, y: 0 } : undefined}
              transition={{ delay: 0.85, duration: 0.9, ease: easeOutExpo }}
            >
              <Button variant="signal" onClick={() => open()} icon={<ArrowUpRight size={18} />}>
                Get a free growth audit
              </Button>
              {/* phones keep two actions so the hero still fits one screen */}
              <span className="hidden sm:contents">
                <Button variant="ghost" href="#services">
                  Explore our services
                </Button>
              </span>
              <a
                href={whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-full px-3 py-3 text-[15px] font-medium text-white/85 transition-colors hover:text-signal focus-visible:text-signal"
              >
                <MessageCircle size={18} className="text-[#25D366]" />
                <span className="border-b border-white/30 transition-colors group-hover:border-signal">Chat on WhatsApp</span>
              </a>
            </motion.div>
          </div>

          <BusinessCard
            cardRef={cardRef}
            count={count}
            feed={feed}
            landed={phase === "land"}
            ready={ready}
            industry={industry}
            onIndustry={setIndustry}
          />
        </div>
      </motion.div>

      {/* ---------- path flow overlay ---------- */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 z-[5] size-full overflow-visible">
        <AnimatePresence>
          {path && phase === "travel" && !reduce && (
            <motion.g key={`p-${active}`} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
              <motion.path
                d={path}
                fill="none"
                stroke="var(--color-signal)"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeDasharray="1 9"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8, ease: easeOutExpo }}
              />
              <motion.circle
                r={7}
                fill="var(--color-signal)"
                style={{ offsetPath: `path("${path}")`, offsetRotate: "0deg" } as CSSProperties}
                initial={{ offsetDistance: "0%" }}
                animate={{ offsetDistance: "100%" }}
                transition={{ duration: 1, ease: [0.65, 0, 0.35, 1] }}
              />
            </motion.g>
          )}
        </AnimatePresence>
      </svg>

      {/* ---------- bottom: the street ---------- */}
      <div className="container-x relative z-10 mt-auto pt-[clamp(4.25rem,10svh,6rem)] pb-[clamp(0.5rem,2.5svh,2rem)]">
        <div className="relative flex h-[clamp(96px,min(23svh,calc(100svh-610px)),290px)] items-end justify-around gap-2 lg:justify-between lg:px-[3%]">
          {CAST.map((c, i) => {
            const isActive = i === active;
            return (
              <div key={c.id} className={`relative h-full shrink-0 ${c.cls}`}>
                <div
                  ref={(el) => {
                    bubbleRefs.current[i] = el;
                  }}
                  className={`absolute bottom-[calc(100%+12px)] z-10 w-max max-w-[min(16rem,70vw)] ${
                    i === 0 ? "left-0" : i >= CAST.length - 2 ? "right-0" : "left-1/2 -translate-x-1/2"
                  }`}
                >
                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        className="relative rounded-2xl bg-paper px-4 py-3 text-ink shadow-[0_20px_40px_-15px_rgba(0,0,0,0.6)]"
                        initial={{ opacity: 0, y: 14, scale: 0.85 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.9 }}
                        transition={{ type: "spring", stiffness: 380, damping: 24 }}
                      >
                        <span className="flex items-center gap-1.5 text-[13px] font-semibold text-ink/75">
                          <span className="size-2 rounded-full" style={{ background: SOURCE_COLOR[c.source] }} />
                          {c.name} on {c.source}
                        </span>
                        <p className="mt-0.5 text-[15px] leading-snug font-semibold">{query(i)}</p>
                        <span
                          className={`absolute -bottom-1.5 size-3 rotate-45 bg-paper ${
                            i === 0 ? "left-8" : i >= CAST.length - 2 ? "right-8" : "left-1/2 -translate-x-1/2"
                          }`}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <Peep id={c.id} pointer={{ x: px, y: py }} flip={c.flip} delay={0.5 + i * 0.08} play={ready} className="h-full" />
              </div>
            );
          })}

          {/* you: the business owner */}
          <div className="relative hidden h-full shrink-0 lg:block">
            <span className="absolute -top-10 left-1/2 z-10 -translate-x-1/2 rounded-full bg-signal px-3 py-1 text-[14px] font-semibold text-ink">
              You
            </span>
            <Peep id="04-business-owner-blazer" pointer={{ x: px, y: py }} hop={hop} delay={1} play={ready} className="h-full" />
          </div>
        </div>
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/35 to-transparent" />
      </div>

    </section>
      {/* ---------- services strip ---------- */}
      <div className="border-y border-white/10 bg-ink">
      <div className="container-x flex items-center gap-6 py-5">
        <a
          href="#services"
          aria-label="Scroll to services"
          className="group hidden size-12 shrink-0 place-items-center rounded-full border border-white/20 transition hover:border-signal sm:grid"
        >
          <motion.span animate={{ y: [0, 5, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}>
            <ArrowDown size={18} className="text-white/80 group-hover:text-signal" />
          </motion.span>
        </a>
        <Marquee duration={40} className="flex-1">
          {services.map((s) => (
            <span
              key={s.key}
              className="flex items-center gap-6 pr-6 font-display text-[15px] font-medium whitespace-nowrap text-white/75"
            >
              {s.title}
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
                <path d="M5 0 6.2 3.8 10 5 6.2 6.2 5 10 3.8 6.2 0 5 3.8 3.8Z" fill={s.accent} />
              </svg>
            </span>
          ))}
        </Marquee>
      </div>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------------------------- */

function BusinessCard({
  cardRef,
  count,
  feed,
  landed,
  ready,
  industry,
  onIndustry,
}: {
  ready: boolean;
  cardRef: Ref<HTMLDivElement>;
  count: number;
  feed: Enquiry[];
  landed: boolean;
  industry: IndustryKey;
  onIndustry: (i: IndustryKey) => void;
}) {

  return (
    <motion.div
      ref={cardRef}
      className="relative hidden w-full max-w-[470px] justify-self-end rounded-[28px] bg-paper p-6 text-ink shadow-[0_40px_90px_-30px_rgba(0,0,0,0.7)] lg:block [@media(max-height:820px)]:p-5"
      initial={{ opacity: 0, y: 40, rotate: 2 }}
      animate={ready ? { opacity: 1, y: 0, rotate: 0, scale: landed ? [1, 1.02, 1] : 1 } : undefined}
      transition={{ duration: 0.9, ease: easeOutExpo, scale: { duration: 0.45 } }}
    >
      {/* who you are + live enquiries */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-cobalt font-display text-base font-bold text-white">
            YB
          </span>
          <div className="min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={industry}
                className="font-display text-base leading-tight font-semibold text-balance"
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -10, opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                {industries[industry].business}
              </motion.p>
            </AnimatePresence>
            <p className="mt-0.5 flex items-center gap-1 text-[14px] text-ink/70">
              <Star size={14} className="fill-[#FFB547] text-[#FFB547]" />
              4.9 rating, open now
            </p>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className="relative ml-auto h-[2.4rem] overflow-hidden font-display text-[2.3rem] leading-none font-bold tabular-nums">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={count}
                className="block"
                initial={{ y: "100%" }}
                animate={{ y: "0%" }}
                exit={{ y: "-100%" }}
                transition={{ duration: 0.5, ease: easeOutExpo }}
              >
                {count}
              </motion.span>
            </AnimatePresence>
          </div>
          <p className="mt-1 text-[13px] text-ink/70">
            enquiries this month <span className="font-semibold text-[#056b45]">+38%</span>
          </p>
        </div>
      </div>

      {/* tell us about your business */}
      <div className="mt-4">
        <label className="relative block">
          <span className="sr-only">Your industry</span>
          <select
            value={industry}
            onChange={(e) => onIndustry(e.target.value as IndustryKey)}
            className="h-11 w-full cursor-pointer appearance-none rounded-full border border-ink/15 bg-white pr-10 pl-4 text-[15px] font-medium text-ink transition hover:border-ink/40 focus-visible:border-cobalt focus-visible:outline-none"
          >
            {(Object.keys(industries) as IndustryKey[]).map((k) => (
              <option key={k} value={k}>
                {industries[k].label}
              </option>
            ))}
          </select>
          <ChevronDown size={16} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink/60" />
        </label>
      </div>

      <ul className="mt-4 space-y-2 border-t border-ink/10 pt-4 [@media(max-height:820px)]:[&>li:nth-child(n+3)]:hidden [@media(max-height:700px)]:[&>li:nth-child(n+2)]:hidden">
        <AnimatePresence initial={false}>
          {feed.map((f) => (
            <motion.li
              key={f.key}
              layout
              initial={{ opacity: 0, y: -14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-2.5"
            >
              <span className="text-[15px]">
                <span className="font-semibold">{f.name}</span> found you on {f.source}
              </span>
              <span className="shrink-0 text-[13px] text-ink/60">just now</span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <p className="mt-3 text-[13px] text-ink/60">Illustrative example</p>
    </motion.div>
  );
}
