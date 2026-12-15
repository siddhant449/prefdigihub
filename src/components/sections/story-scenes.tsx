"use client";

import Image from "next/image";
import { AnimatePresence, animate, motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { BellRing, CornerUpRight, Moon, Navigation, Phone, Search, Soup, Store } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The six scenes of the home story ("how digital ads connect people with
 * businesses"). Each scene is a short self-playing timeline (about six
 * seconds) drawn inside the dial's round stage. The stage is a size
 * container, so everything is laid out in stage percent and cqw and scales
 * with it. `still` (reduced motion) renders every scene in its final state.
 */
export type SceneProps = { still: boolean };

const EASE = [0.16, 1, 0.3, 1] as const;
const IN_OUT = [0.65, 0, 0.35, 1] as const;
const BRAND = "#1F5FA6";
const LANTERN = "#B4232A";
const STAR = "#F5A524";

// type scale in stage units, never below a readable floor
const t12 = "text-[max(12px,2.9cqw)]";
const t13 = "text-[max(12.5px,3.2cqw)]";
const t20 = "text-[max(17px,5.2cqw)]";
const mono = "font-mono uppercase tracking-[0.08em] font-medium";

type From = { opacity?: number; x?: number | string; y?: number | string; scale?: number; rotate?: number };

/** Plays in at `at` seconds from `from` to its resting state. */
function Appear({
  at,
  still,
  from = { opacity: 0, y: 14 },
  dur = 0.7,
  spring,
  className,
  style,
  children,
}: {
  at: number;
  still: boolean;
  from?: From;
  dur?: number;
  spring?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={still ? false : from}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
      transition={
        spring
          ? { delay: at, type: "spring", stiffness: 420, damping: 18 }
          : { delay: at, duration: dur, ease: EASE }
      }
    >
      {children}
    </motion.div>
  );
}

/** Switches to true at `at` seconds (immediately when still). */
function useAt(at: number, still: boolean) {
  const [on, setOn] = useState(still);
  useEffect(() => {
    if (still) return;
    const id = window.setTimeout(() => setOn(true), at * 1000);
    return () => window.clearTimeout(id);
  }, [at, still]);
  return on;
}

/**
 * Steps through 0..count-1 from `start`, one step every `every` seconds:
 * on a loop, or once through and then resting on the last one.
 */
function useCycle(count: number, start: number, every: number, still: boolean, last = count - 1, loop = true) {
  const [i, setI] = useState(still ? last : 0);
  useEffect(() => {
    if (still) return;
    let n = 0;
    let id = 0;
    const next = () => {
      n += 1;
      setI(n % count);
      if (loop ? n < 40 : n < count - 1) id = window.setTimeout(next, every * 1000);
    };
    id = window.setTimeout(next, start * 1000);
    return () => window.clearTimeout(id);
  }, [count, start, every, still, loop]);
  return i;
}

/** Types `text` from `at`, one character every `speed` seconds. */
function useTyped(text: string, at: number, speed: number, still: boolean) {
  const [n, setN] = useState(still ? text.length : 0);
  useEffect(() => {
    if (still) return;
    let i = 0;
    let id = window.setTimeout(function type() {
      i += 1;
      setN(i);
      if (i < text.length) id = window.setTimeout(type, speed * 1000 * (0.6 + Math.random() * 0.8));
    }, at * 1000);
    return () => window.clearTimeout(id);
  }, [text, at, speed, still]);
  return text.slice(0, n);
}

function Stars({ className }: { className?: string }) {
  return (
    <span className={cn("tracking-[0.06em]", className)} style={{ color: STAR }} aria-hidden>
      ★★★★★
    </span>
  );
}

function Photo({ src, className, sizes = "240px", style }: { src: string; className?: string; sizes?: string; style?: CSSProperties }) {
  return (
    <div className={cn("relative overflow-hidden", className)} style={style}>
      <Image src={src} alt="" fill sizes={sizes} className="object-cover" draggable={false} />
    </div>
  );
}

/** Rising steam over a dish: three soft wisps on a loop. */
function Steam({ still, className }: { still: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 60 40" className={className} fill="none" aria-hidden>
      {[14, 30, 46].map((x, i) => (
        <motion.path
          key={x}
          d={`M${x} 38 C${x - 6} 30 ${x + 6} 22 ${x} 14 C${x - 5} 8 ${x + 3} 4 ${x} 0`}
          stroke="white"
          strokeWidth={2.4}
          strokeLinecap="round"
          initial={still ? { opacity: 0.7 } : { opacity: 0, y: 6 }}
          animate={still ? { opacity: 0.7 } : { opacity: [0, 0.85, 0], y: [6, -4, -12] }}
          transition={still ? undefined : { duration: 2.2, repeat: Infinity, delay: i * 0.45, ease: "easeOut" }}
        />
      ))}
    </svg>
  );
}

/** A pointer that glides to (x, y) at `at` and taps. */
function Tap({ from, to, at, still }: { from: [number, number]; to: [number, number]; at: number; still: boolean }) {
  const tapped = useAt(at + 0.75, still);
  return (
    <motion.div
      className="pointer-events-none absolute z-30 size-[7cqw]"
      initial={still ? false : { left: `${from[0]}%`, top: `${from[1]}%`, opacity: 0 }}
      animate={{ left: `${to[0]}%`, top: `${to[1]}%`, opacity: 1 }}
      transition={{ delay: at, duration: 0.75, ease: IN_OUT }}
    >
      <AnimatePresence>
        {tapped && !still && (
          <motion.span
            className="absolute -top-[3cqw] -left-[3cqw] size-[6cqw] rounded-full bg-[#1F5FA6]/35"
            initial={{ scale: 0.2, opacity: 1 }}
            animate={{ scale: 2.4, opacity: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>
      <motion.svg
        viewBox="0 0 24 24"
        className="size-full drop-shadow-[0_2px_3px_rgba(6,22,63,0.35)]"
        animate={tapped && !still ? { scale: [1, 0.82, 1] } : undefined}
        transition={{ duration: 0.3 }}
      >
        <path d="M5 3l14 8.2-6.2 1.6L10 19z" fill="#0B1220" stroke="white" strokeWidth={1.4} strokeLinejoin="round" />
      </motion.svg>
    </motion.div>
  );
}

/* ---------------------------------------------------------------------------
 * 01 The Need: an evening craving
 * ------------------------------------------------------------------------- */
const CRAVINGS = ["/media/story-xlb.webp", "/media/story-noodles.webp", "/media/story-sizzle.webp"];

export function NeedScene({ still }: SceneProps) {
  const food = useCycle(CRAVINGS.length, 2.3, 1.3, still, 1);
  const smile = useAt(2.4, still);
  return (
    <div className="absolute inset-0 bg-[radial-gradient(120%_85%_at_50%_0%,#FFE6CF_0%,#F8EEE4_42%,#EEF2F7_100%)] night:bg-[radial-gradient(120%_85%_at_50%_0%,#3A2A24_0%,#1A1D2B_48%,#0E1629_100%)]">
      <Appear at={0.15} still={still} className="absolute top-[17%] left-[17%]">
        <span
          className={cn(
            mono,
            t12,
            "flex items-center gap-[1.4cqw] rounded-full bg-white/80 px-[3cqw] py-[1.2cqw] text-[#0B1220] shadow-sm night:bg-white/10 night:text-[#EEF2F8] @max-[15.5rem]:px-[2.4cqw] @max-[15.5rem]:tracking-normal",
          )}
        >
          <Moon strokeWidth={2} className="size-[3.4cqw] @max-[15.5rem]:hidden text-[#1F5FA6] night:text-[#A7E3F2]" />
          7:42 pm
        </span>
      </Appear>

      {/* the character, rising into frame */}
      <Appear at={0} still={still} from={{ opacity: 0, y: "22%" }} dur={1} className="absolute top-[38%] left-[9%] h-[66%] w-[50%]">
        <Person smile={smile} still={still} />
      </Appear>

      {/* thought bubbles */}
      {[
        [49, 44, 3, 1.3],
        [54, 37.5, 4.4, 1.5],
      ].map(([x, y, s, at]) => (
        <Appear key={x} at={at} still={still} spring from={{ scale: 0, opacity: 0 }} className="absolute rounded-full bg-white shadow-sm" style={{ left: `${x}%`, top: `${y}%`, width: `${s}%`, height: `${s}%` }} />
      ))}
      <Appear
        at={1.75}
        still={still}
        spring
        from={{ scale: 0.2, opacity: 0 }}
        className="absolute top-[13%] left-[52%] aspect-square w-[36%] rounded-full bg-white p-[1.6cqw] shadow-[0_14px_30px_-14px_rgba(6,22,63,0.45)]"
      >
        <div className="relative size-full overflow-hidden rounded-full">
          <AnimatePresence initial={false}>
            <motion.div
              key={food}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.15 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <Photo src={CRAVINGS[food]} className="size-full" sizes="220px" />
            </motion.div>
          </AnimatePresence>
        </div>
        <Steam still={still} className="absolute -top-[22%] left-1/2 w-[46%] -translate-x-1/2" />
      </Appear>

      <Appear at={2.6} still={still} className="absolute top-[53%] left-[56%] w-[34%] @max-xs:top-[48%] @max-xs:left-[54%] @max-xs:w-[40%]">
        <p className={cn(mono, t12, "text-[#334155] night:text-[#A9B4C6]")}>Craving</p>
        <p className={cn(t20, "font-display leading-[1.05] font-medium tracking-[-0.02em] text-[#0B1220] night:text-[#EEF2F8] @max-xs:text-[15px]")}>
          the best <span className="em-serif text-[#1F5FA6] night:text-[#8EBBEB]">Chinese food</span> nearby
        </p>
      </Appear>

      {/* the phone comes out: the search is next */}
      <Appear at={4.3} still={still} from={{ opacity: 0, y: "40%", rotate: 8 }} dur={0.9} className="absolute top-[72%] left-[47%] h-[24%] w-[13%] rotate-[-6deg] @max-xs:top-[76%] @max-xs:left-[44%]">
        <div className="relative size-full rounded-[2.2cqw] border-[0.9cqw] border-[#0B1220] bg-[#0B1220]">
          <div className="grid size-full place-items-center rounded-[1.4cqw] bg-[linear-gradient(160deg,#DCEBFA,#FFFFFF)]">
            <Search className="size-[4.4cqw]" strokeWidth={2.4} style={{ color: BRAND }} />
          </div>
          {!still && (
            <motion.span
              className="absolute -inset-[1.6cqw] rounded-[3cqw] border-2"
              style={{ borderColor: BRAND }}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.8, 0], scale: [0.9, 1.15, 1.25] }}
              transition={{ delay: 5.1, duration: 1.2, repeat: Infinity, repeatDelay: 0.3 }}
            />
          )}
        </div>
      </Appear>
    </div>
  );
}

/** A flat, minimal character bust: blinks, rumbles, then lights up. */
function Person({ smile, still }: { smile: boolean; still: boolean }) {
  return (
    <svg viewBox="0 0 200 240" className="size-full overflow-visible" aria-hidden>
      {/* body: brand hoodie */}
      <path d="M14 240 C18 178 56 150 100 150 C144 150 182 178 186 240 Z" fill="#1F5FA6" />
      <path d="M78 152 C84 170 116 170 122 152" fill="none" stroke="#184D88" strokeWidth={6} strokeLinecap="round" />
      <path d="M86 165 L84 196 M114 165 L116 196" stroke="#A7E3F2" strokeWidth={3} strokeLinecap="round" />
      {/* neck and head */}
      <rect x={86} y={126} width={28} height={30} rx={10} fill="#D99A74" />
      <circle cx={100} cy={96} r={44} fill="#EDB48D" />
      <ellipse cx={56} cy={100} rx={7} ry={10} fill="#E3A47F" />
      <ellipse cx={144} cy={100} rx={7} ry={10} fill="#E3A47F" />
      {/* hair */}
      <path d="M54 92 C50 50 80 38 106 40 C136 42 152 62 146 92 C138 70 116 62 94 68 C76 72 62 80 54 92 Z" fill="#1B2030" />
      {/* brows lift when the food appears */}
      <motion.g animate={{ y: smile ? -4 : 0 }} transition={{ duration: 0.4, ease: EASE }}>
        <path d="M76 84 Q86 79 94 84" stroke="#1B2030" strokeWidth={4} strokeLinecap="round" fill="none" />
        <path d="M106 84 Q114 79 124 84" stroke="#1B2030" strokeWidth={4} strokeLinecap="round" fill="none" />
      </motion.g>
      {/* eyes blink, and look up toward the thought */}
      <motion.g
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
        animate={still ? undefined : { scaleY: [1, 1, 0.12, 1, 1] }}
        transition={{ duration: 3, times: [0, 0.42, 0.46, 0.5, 1], repeat: Infinity }}
      >
        <motion.g animate={{ x: smile ? 4 : 0, y: smile ? -3 : 0 }} transition={{ duration: 0.5, ease: EASE }}>
          <ellipse cx={86} cy={98} rx={5} ry={6} fill="#1B2030" />
          <ellipse cx={114} cy={98} rx={5} ry={6} fill="#1B2030" />
        </motion.g>
      </motion.g>
      <circle cx={78} cy={114} r={7} fill="#F08F7A" opacity={0.45} />
      <circle cx={122} cy={114} r={7} fill="#F08F7A" opacity={0.45} />
      {/* mouth: a small flat line, then a wide smile */}
      <AnimatePresence initial={false} mode="wait">
        {smile ? (
          <motion.path
            key="smile"
            d="M86 116 Q100 132 114 116"
            fill="#7A2E2E"
            stroke="#7A2E2E"
            strokeWidth={3}
            strokeLinejoin="round"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
        ) : (
          <motion.path key="flat" d="M90 120 Q100 116 110 120" fill="none" stroke="#7A2E2E" strokeWidth={4} strokeLinecap="round" exit={{ opacity: 0 }} />
        )}
      </AnimatePresence>
      {/* stomach rumble */}
      {!still &&
        [0, 1].map((i) => (
          <motion.path
            key={i}
            d={i ? "M150 196 q8 -6 0 -12 q-8 -6 0 -12" : "M50 196 q-8 -6 0 -12 q8 -6 0 -12"}
            stroke="#0B1220"
            strokeOpacity={0.55}
            strokeWidth={3}
            strokeLinecap="round"
            fill="none"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0, 1, 0], x: i ? [0, 3, 0, 3, 0] : [0, -3, 0, -3, 0] }}
            transition={{ delay: 0.9, duration: 1.4 }}
          />
        ))}
    </svg>
  );
}

/* ---------------------------------------------------------------------------
 * 02 The Search: a search, and three sponsored restaurants
 * ------------------------------------------------------------------------- */
const QUERY = "best chinese food near me";
export const STORY_ADS = [
  { name: "Red Lantern Kitchen", src: "/media/story-xlb.webp", rating: "4.8", reviews: "1,240", meta: "Dumplings · 0.6 km" },
  { name: "Golden Wok House", src: "/media/story-noodles.webp", rating: "4.7", reviews: "860", meta: "Noodles · 0.9 km" },
  { name: "Jade Garden", src: "/media/story-sizzle.webp", rating: "4.6", reviews: "530", meta: "Sizzlers · 1.2 km" },
];

export function SearchScene({ still }: SceneProps) {
  const typed = useTyped(QUERY, 0.5, 0.055, still);
  const results = useAt(2.25, still);
  const picked = useAt(5.1, still);
  return (
    <div className="absolute inset-0 bg-[radial-gradient(110%_80%_at_50%_10%,#E4EEF9_0%,#F1F5FA_55%,#E7EDF4_100%)] night:bg-[radial-gradient(110%_80%_at_50%_10%,#1A2A48_0%,#101A30_55%,#0B1222_100%)]">
      <Appear at={0} still={still} from={{ opacity: 0, y: "18%" }} dur={0.9} className="absolute top-[9%] left-[19%] h-[100%] w-[62%] @max-xs:top-[11%] @max-xs:left-[13%] @max-xs:w-[74%]">
        <div className="relative size-full rounded-[7cqw] border-[1.3cqw] border-[#0B1220] bg-white night:border-[#2A3A5C] px-[3.6cqw] pt-[6cqw] shadow-[0_30px_60px_-30px_rgba(6,22,63,0.55)]">
          <span className="absolute top-[1.6cqw] left-1/2 h-[2.2cqw] w-[14cqw] -translate-x-1/2 rounded-full bg-[#0B1220]" />
          {/* search bar */}
          <div className={cn(t12, "flex items-center gap-[1.6cqw] rounded-full border border-[#D5DCE6] bg-white px-[2.6cqw] py-[2.1cqw] text-[#0B1220] shadow-sm")}>
            <Search className="size-[3.8cqw] shrink-0" strokeWidth={2.4} style={{ color: BRAND }} />
            <span className="min-w-0 truncate">
              {typed}
              {!results && (
                <motion.span
                  className="ml-[0.3cqw] inline-block h-[3.6cqw] w-[0.45cqw] translate-y-[0.5cqw] bg-[#1F5FA6]"
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.9, repeat: Infinity }}
                />
              )}
            </span>
          </div>

          {/* sponsored results */}
          <div className="mt-[2.6cqw]">
            {results && (
              <Appear at={0} still={still} from={{ opacity: 0 }} className={cn(t12, "mb-[1.2cqw] flex items-center justify-between text-[#334155]")}>
                <span className="font-semibold text-[#0B1220]">Top results</span>
                <span>Near you</span>
              </Appear>
            )}
            {STORY_ADS.map((ad, i) =>
              results ? (
                <Appear
                  key={ad.name}
                  at={0.15 + i * 0.22}
                  still={still}
                  from={{ opacity: 0, y: 18 }}
                  className={cn(
                    "relative mb-[1.6cqw] flex items-center gap-[2.4cqw] rounded-[2.6cqw] border p-[1.6cqw] transition-[border-color,box-shadow,background-color] duration-500",
                    i === 0 && picked
                      ? "border-[#1F5FA6] bg-[#EEF4FB] shadow-[0_10px_24px_-14px_rgba(31,95,166,0.7)]"
                      : "border-[#E3E7ED] bg-white",
                  )}
                >
                  <Photo src={ad.src} className="size-[13cqw] shrink-0 rounded-[1.8cqw]" sizes="120px" />
                  <div className="min-w-0 leading-tight">
                    <p className={cn(t12, "font-semibold text-[#0B1220]")}>
                      <span className="mr-[1cqw] rounded-[0.8cqw] border border-[#0B1220]/70 px-[0.8cqw] text-[max(12px,2.3cqw)] font-bold">
                        Sponsored
                      </span>
                    </p>
                    <p className={cn(t13, "mt-[0.6cqw] truncate font-semibold text-[#0B1220]")}>{ad.name}</p>
                    <p className={cn(t12, "truncate text-[#334155]")}>
                      {ad.rating} <Stars className="text-[max(10px,2.4cqw)]" /> <span className="@max-xs:hidden">({ad.reviews})</span>
                    </p>
                  </div>
                </Appear>
              ) : null,
            )}
          </div>
        </div>
      </Appear>
      <Tap from={[86, 96]} to={[44, 44]} at={4.3} still={still} />
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * 03 The Discovery: photos, reviews, menu, then Directions
 * ------------------------------------------------------------------------- */
const TABS = ["Photos", "Reviews", "Menu"] as const;

export function DiscoveryScene({ still }: SceneProps) {
  const showTab = useCycle(TABS.length, 2.2, 1.2, still, 1, false);
  const pressed = useAt(5.35, still);
  return (
    <div className="absolute inset-0 bg-white night:bg-[#0E1629]">
      {/* the place itself */}
      <motion.div
        className="absolute inset-x-0 top-0 h-[47%] overflow-hidden"
        initial={still ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <motion.div
          className="absolute inset-0"
          initial={still ? false : { scale: 1.18 }}
          animate={{ scale: 1 }}
          transition={{ duration: 6.5, ease: "easeOut" }}
        >
          <Photo src="/media/story-restaurant.webp" className="size-full" sizes="(min-width: 1024px) 440px, 90vw" />
        </motion.div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,22,63,0)_30%,rgba(6,22,63,0.78)_100%)]" />
        <Appear at={0.5} still={still} className="absolute bottom-[8%] left-[17%] right-[17%] text-white">
          <p className={cn(t20, "font-display leading-none font-medium tracking-[-0.02em]")}>Red Lantern<span className="@max-[15.5rem]:hidden"> Kitchen</span></p>
          <p className={cn(t12, "mt-[1cqw] flex items-center gap-[1.2cqw] font-medium text-white/90")}>
            4.8 <Stars /> 1,240<span className="@max-[15.5rem]:hidden"> reviews</span><span className="@max-xs:hidden"> · Chinese</span>
          </p>
        </Appear>
      </motion.div>

      {/* tabs */}
      <Appear at={0.8} still={still} from={{ opacity: 0 }} className="absolute top-[49.5%] right-[14%] left-[14%]">
        <div className={cn(t13, "relative flex justify-between border-b border-[#E3E7ED] font-medium night:border-white/10")}>
          {TABS.map((t, i) => (
            <span key={t} className={cn("relative px-[1.5cqw] pb-[1.4cqw] transition-colors duration-300", showTab === i ? "text-[#1F5FA6] night:text-[#8EBBEB]" : "text-[#334155] night:text-[#A9B4C6]")}>
              {t}
              {showTab === i && (
                <motion.span layoutId="story-tab" className="absolute inset-x-0 -bottom-px h-[0.7cqw] rounded-full bg-[#1F5FA6]" transition={{ duration: 0.45, ease: EASE }} />
              )}
            </span>
          ))}
        </div>
      </Appear>

      {/* tab content */}
      <div className="absolute top-[58%] right-[13%] left-[13%] h-[19%]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={showTab}
            className="absolute inset-0"
            initial={still ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            {showTab === 0 && (
              <div className="flex h-full gap-[2cqw]">
                {["/media/story-stirfry.webp", "/media/story-dumpling.webp", "/media/story-sweetsour.webp"].map((src, i) => (
                  <Appear key={src} at={0.9 + i * 0.12} still={still} from={{ opacity: 0, y: 16, scale: 0.92 }} className="h-full flex-1">
                    <Photo src={src} className="size-full rounded-[2.4cqw]" sizes="140px" />
                  </Appear>
                ))}
              </div>
            )}
            {showTab === 1 && (
              <div className="flex h-full items-start gap-[2.4cqw] rounded-[2.6cqw] bg-[#F5F6F8] night:bg-white/5 p-[2.4cqw]">
                <span className={cn(t12, "grid size-[8cqw] shrink-0 place-items-center rounded-full bg-[#1F5FA6] font-semibold text-white")}>MK</span>
                <div className="min-w-0">
                  <Stars className={t12} />
                  <p className={cn(t13, "leading-snug text-[#0B1220] night:text-[#EEF2F8] @max-xs:line-clamp-2")}>Best dumplings in town. We come back every week.</p>
                </div>
              </div>
            )}
            {showTab === 2 && (
              <ul className={cn(t13, "flex h-full flex-col justify-between text-[#0B1220] night:text-[#EEF2F8]")}>
                {["Xiao long bao", "Kung pao chicken", "Dan dan noodles"].map((d, i) => (
                  <li key={d} className={cn("flex items-center justify-between border-b border-[#E3E7ED] pb-[0.8cqw] last:border-0 night:border-white/10", i === 2 && "@max-xs:hidden")}>
                    <span className="font-medium @max-[15.5rem]:max-w-[58%] @max-[15.5rem]:truncate">{d}</span>
                    {i < 2 && <span className={cn(t12, "rounded-full bg-[#FDECEC] px-[1.8cqw] font-semibold")} style={{ color: LANTERN }}>Popular</span>}
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* the decision */}
      <Appear at={4.4} still={still} className="absolute top-[80%] right-[19%] left-[19%] flex gap-[2.4cqw]">
        <span className={cn(t13, "flex flex-1 items-center justify-center gap-[1.4cqw] rounded-full border border-[#1F5FA6] py-[2cqw] font-semibold text-[#1F5FA6] night:border-[#8EBBEB] night:text-[#8EBBEB]")}>
          <Phone className="size-[3.4cqw]" strokeWidth={2.4} /> Call
        </span>
        <motion.span
          className={cn(t13, "flex flex-[1.4] items-center justify-center gap-[1.4cqw] rounded-full py-[2cqw] font-semibold text-white")}
          animate={{ backgroundColor: pressed ? "#06163F" : BRAND, scale: pressed && !still ? [1, 0.94, 1] : 1 }}
          transition={{ duration: 0.35 }}
        >
          <Navigation className="size-[3.4cqw]" strokeWidth={2.4} /> Directions
        </motion.span>
      </Appear>
      <Tap from={[30, 96]} to={[60, 86]} at={4.55} still={still} />
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * 04 The Visit: the route, the door, dinner
 * ------------------------------------------------------------------------- */
const ROUTE = "M24 82 L24 64 L44 64 L44 46 L62 46 L62 37";

function useAlongPath(ref: React.RefObject<SVGPathElement | null>, p: MotionValue<number>) {
  const x = useTransform(p, (v) => {
    const el = ref.current;
    return el ? el.getPointAtLength(v * el.getTotalLength()).x : 24;
  });
  const y = useTransform(p, (v) => {
    const el = ref.current;
    return el ? el.getPointAtLength(v * el.getTotalLength()).y : 82;
  });
  return { x, y };
}

export function VisitScene({ still }: SceneProps) {
  const door = useAt(3.3, still);
  const served = useAt(5.1, still);
  const arrived = useAt(2.7, still);
  const route = useRef<SVGPathElement>(null);
  const p = useMotionValue(still ? 1 : 0);
  const { x, y } = useAlongPath(route, p);
  useEffect(() => {
    if (still) return;
    const c = animate(p, 1, { delay: 0.5, duration: 2.2, ease: IN_OUT });
    return () => c.stop();
  }, [p, still]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#E9EEF2] night:bg-[#121B2E]">
      {/* map */}
      <motion.div
        className="absolute inset-0"
        style={{ transformOrigin: "62% 37%" }}
        animate={door ? { scale: 3.2, opacity: 0 } : { scale: 1, opacity: 1 }}
        transition={{ duration: still ? 0 : 0.9, ease: IN_OUT }}
      >
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
          <rect x={50} y={52} width={30} height={18} rx={2} className="fill-[#D5EAD7] night:fill-[#17332F]" />
          <path d="M0 18 C30 24 60 6 100 14 L100 4 L0 4 Z" className="fill-[#CFE3F1] night:fill-[#16304C]" />
          {["M0 64 H100", "M0 42 H100", "M22 0 V100", "M44 0 V100", "M68 0 V100", "M0 84 H100"].map((d) => (
            <path key={d} d={d} className="stroke-white night:stroke-[#24314B]" strokeWidth={4.2} />
          ))}
          {["M0 30 H100", "M10 0 V100", "M33 0 V100", "M56 0 V100", "M82 0 V100", "M0 74 H100"].map((d) => (
            <path key={d} d={d} className="stroke-white night:stroke-[#1D2840]" strokeOpacity={0.7} strokeWidth={1.6} />
          ))}
          <motion.path
            ref={route}
            d={ROUTE}
            fill="none"
            stroke={BRAND}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={still ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.5, duration: 2.2, ease: IN_OUT }}
          />
          <circle cx={24} cy={82} r={2.2} fill="white" stroke={BRAND} strokeWidth={1.2} />
          <motion.circle cx={x} cy={y} r={2.6} fill={BRAND} stroke="white" strokeWidth={1.2} />
        </svg>
        {/* the restaurant pin */}
        <Appear at={0.2} still={still} spring from={{ opacity: 0, y: -30, scale: 0.6 }} className="absolute top-[37%] left-[62%] -translate-x-1/2 -translate-y-full">
          <div className="relative grid size-[10cqw] place-items-center rounded-full rounded-br-none border-[0.8cqw] border-white shadow-md [transform:rotate(45deg)]" style={{ background: LANTERN }}>
            <Soup className="size-[4.6cqw] -rotate-45 text-white" strokeWidth={2.2} />
          </div>
        </Appear>
        <Appear at={0.5} still={still} className={cn(t12, "absolute top-[39%] left-[62%] -translate-x-1/2 rounded-full bg-white px-[2cqw] py-[0.8cqw] font-semibold whitespace-nowrap text-[#0B1220] shadow-sm")}>
          Red Lantern Kitchen
        </Appear>
        <Appear at={0.1} still={still} className="absolute top-[14%] left-1/2 -translate-x-1/2">
          <span className={cn(t13, "flex items-center gap-[1.6cqw] rounded-full bg-[#06163F] px-[3.4cqw] py-[1.8cqw] font-medium whitespace-nowrap text-white shadow-lg")}>
            <CornerUpRight className="size-[3.8cqw] text-[#A7E3F2]" strokeWidth={2.4} />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={arrived ? "a" : "b"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
                {arrived ? "You have arrived" : "6 min · Turn right"}
              </motion.span>
            </AnimatePresence>
          </span>
        </Appear>
      </motion.div>

      {/* the door opens onto the room */}
      {door && (
        <motion.div
          className="absolute inset-0 [perspective:900px]"
          initial={still ? false : { opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <motion.div className="absolute inset-0" initial={still ? false : { scale: 1.25 }} animate={{ scale: 1.04 }} transition={{ duration: 3.5, ease: "easeOut" }}>
            <Photo src="/media/story-interior.webp" className="size-full" sizes="(min-width: 1024px) 440px, 90vw" />
          </motion.div>
          <div className="absolute inset-0 bg-[#06163F]/15" />
          {/* frame and sign */}
          <div className="absolute inset-x-0 top-0 h-[27%] bg-[#06163F]">
            <p className={cn(mono, t13, "absolute bottom-[14%] w-full text-center text-[#F6D38B]")}>Red Lantern<span className="@max-[15.5rem]:hidden"> Kitchen</span></p>
          </div>
          <div className="absolute top-[27%] bottom-0 left-0 w-[25%] bg-[#06163F]" />
          <div className="absolute top-[27%] right-0 bottom-0 w-[25%] bg-[#06163F]" />
          {[0, 1].map((side) => (
            <motion.div
              key={side}
              className="absolute top-[27%] bottom-0 w-[25%] border-[0.8cqw] border-[#6E1A1F] p-[2.2cqw]"
              style={{ left: side ? "50%" : "25%", background: "#8E2129", transformOrigin: side ? "right center" : "left center" }}
              initial={still ? false : { rotateY: 0 }}
              animate={{ rotateY: side ? 108 : -108 }}
              transition={{ delay: still ? 0 : 0.75, duration: 1.3, ease: IN_OUT }}
            >
              <div className="h-[46%] rounded-[1cqw] border-[0.5cqw] border-[#6E1A1F]/80" />
              <span className={cn("absolute top-[52%] h-[11%] w-[1.6cqw] rounded-full bg-[#F6D38B]", side ? "left-[10%]" : "right-[10%]")} />
            </motion.div>
          ))}
          {served && (
            <Appear at={0} still={still} spring from={{ opacity: 0, scale: 0.5, y: 30 }} className="absolute top-[36%] left-1/2 aspect-square w-[40%] -translate-x-1/2">
              <Photo src="/media/story-eating.webp" className="size-full rounded-full border-[1.2cqw] border-white shadow-[0_24px_40px_-18px_rgba(6,22,63,0.7)]" sizes="200px" />
              <Steam still={still} className="absolute -top-[26%] left-1/2 w-[44%] -translate-x-1/2" />
              <span className={cn(t13, "absolute -bottom-[16%] left-1/2 -translate-x-1/2 rounded-full bg-white px-[3cqw] py-[1.2cqw] font-semibold whitespace-nowrap text-[#0B1220] shadow-md")}>
                Dinner is served
              </span>
            </Appear>
          )}
        </motion.div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * 05 The Win-Win: the customer and the restaurant, side by side
 * ------------------------------------------------------------------------- */
export function WinScene({ still }: SceneProps) {
  const bumped = useAt(2.7, still);
  const bars = [38, 52, 46, 60, 58];
  return (
    <div className="absolute inset-0 bg-[linear-gradient(90deg,#FFF3E8_0%,#FFF3E8_50%,#EAF2FB_50%,#EAF2FB_100%)] night:bg-[linear-gradient(90deg,#2A211F_0%,#2A211F_50%,#14213A_50%,#14213A_100%)]">
      <Appear at={0.1} still={still} className="absolute top-[11%] w-full text-center @max-[15.5rem]:top-[9%]">
        <p className={cn(t20, "font-display font-medium tracking-[-0.02em] text-[#0B1220] night:text-[#EEF2F8]")}>
          Both sides <span className="em-serif text-[#1F5FA6] night:text-[#8EBBEB]">win.</span>
        </p>
      </Appear>
      <motion.span
        className="absolute top-[23%] bottom-[10%] left-1/2 w-px origin-top bg-[#0B1220]/15 night:bg-white/15"
        initial={still ? false : { scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ delay: 0.3, duration: 0.8, ease: EASE }}
      />
      <Appear at={0.9} still={still} spring from={{ scale: 0, opacity: 0 }} className={cn(t20, "absolute top-[46%] left-1/2 grid size-[9cqw] -translate-x-1/2 place-items-center rounded-full bg-[#0B1220] night:bg-[#1F5FA6] font-semibold text-white")}>
        +
      </Appear>

      {/* the customer */}
      <Appear at={0.5} still={still} className={cn(mono, t12, "absolute top-[24%] left-[11%] w-[38%] text-center @max-[15.5rem]:top-[21%] @max-[15.5rem]:tracking-normal text-[#334155] night:text-[#A9B4C6]")}>
        <span className="@max-xs:hidden">The </span>Customer
      </Appear>
      <Appear at={0.7} still={still} spring from={{ scale: 0.6, opacity: 0 }} className="absolute top-[30%] left-[18%] aspect-square w-[24%] @max-[15.5rem]:top-[31%]">
        <Photo src="/media/story-eating.webp" className="size-full rounded-full border-[1cqw] border-white shadow-md" sizes="160px" />
      </Appear>
      <Appear at={1.5} still={still} className="absolute top-[58%] left-[13%] w-[34%] rounded-[2.6cqw] bg-white p-[2.4cqw] shadow-sm @max-xs:top-[56%] @max-xs:left-[12%] @max-xs:w-[37%] @max-[17rem]:left-[14%] @max-[17rem]:w-auto">
        <Stars className={t12} />
        <p className={cn(t13, "leading-snug text-[#0B1220]")}>
          <span className="@max-[17rem]:hidden">Found my new favourite place.</span>
          <span className="hidden whitespace-nowrap @max-[17rem]:inline">Loved it.</span>
        </p>
      </Appear>

      {/* the restaurant */}
      <Appear at={0.5} still={still} className={cn(mono, t12, "absolute top-[24%] left-[51%] w-[38%] text-center @max-[15.5rem]:top-[21%] @max-[15.5rem]:tracking-normal text-[#334155] night:text-[#A9B4C6]")}>
        <span className="@max-xs:hidden">The </span>Restaurant
      </Appear>
      <Appear at={1.2} still={still} from={{ opacity: 0, x: 30 }} className="absolute top-[30%] left-[54%] w-[34%] rounded-[2.6cqw] bg-white p-[2.2cqw] shadow-sm @max-xs:left-[52%] @max-xs:w-[42%] @max-[15.5rem]:top-[31%] @max-[15.5rem]:w-auto">
        <p className={cn(t13, "flex items-center gap-[1.4cqw] font-semibold text-[#0B1220]")}>
          <BellRing className="size-[3.6cqw] @max-xs:hidden" strokeWidth={2.4} style={{ color: BRAND }} /> <span className="whitespace-nowrap">New <span className="@max-[15.5rem]:hidden">customer</span><span className="hidden @max-[15.5rem]:inline">guest</span></span>
        </p>
        <p className={cn(t12, "text-[#334155] @max-xs:hidden")}>Table 4 is seated</p>
      </Appear>
      <Appear at={2} still={still} className="absolute top-[50%] left-[56%] w-[30%]">
        <p className={cn(t12, "text-[#334155] night:text-[#A9B4C6]")}>This week</p>
        <div className={cn(t20, "relative h-[1.15em] overflow-hidden font-display font-medium tracking-[-0.02em] text-[#0B1220] night:text-[#EEF2F8] tabular-nums")}>
          <AnimatePresence initial={false}>
            <motion.span key={bumped ? 129 : 128} className="absolute inset-0" initial={{ y: "100%" }} animate={{ y: "0%" }} exit={{ y: "-100%" }} transition={{ duration: 0.45, ease: EASE }}>
              {bumped ? 129 : 128}
            </motion.span>
          </AnimatePresence>
        </div>
        <div className="mt-[1.6cqw] flex h-[10cqw] items-end gap-[1.4cqw]">
          {[...bars, 74].map((h, i) => (
            <motion.span
              key={i}
              className="flex-1 origin-bottom rounded-t-[0.8cqw]"
              style={{ height: `${h}%`, background: i === bars.length ? BRAND : "#1F5FA640" }}
              initial={still ? false : { scaleY: 0 }}
              animate={{ scaleY: i === bars.length && !bumped ? 0.62 : 1 }}
              transition={{ delay: i === bars.length ? 0 : 2.1 + i * 0.06, duration: 0.6, ease: EASE }}
            />
          ))}
        </div>
      </Appear>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * 06 Our Role: the right customers at the right time, on every platform
 * ------------------------------------------------------------------------- */
const PLATFORMS = [
  { name: "Google Search", x: 33, y: 44, cx: 29, cy: 40 },
  { name: "Google Maps", x: 67, y: 44, cx: 71, cy: 40 },
  { name: "Instagram", x: 22, y: 53.5, cx: 30, cy: 50.5 },
  { name: "Facebook", x: 50, y: 53.5, cx: 70, cy: 50.5 },
  { name: "YouTube", x: 78, y: 53.5, cx: 50, cy: 61 },
];
/** a signal path from a platform chip down into the business */
const signal = (x: number, y: number) => `M${x} ${y + 3} C${x} ${y + 14} 50 66 50 74`;

export function RoleScene({ still }: SceneProps) {
  const flowing = useAt(2.4, still);
  const [count, setCount] = useState(still ? 24 : 0);
  useEffect(() => {
    if (still || !flowing) return;
    let n = 0;
    const id = window.setInterval(() => {
      n += 1;
      setCount(n);
      if (n >= 24) window.clearInterval(id);
    }, 150);
    return () => window.clearInterval(id);
  }, [flowing, still]);

  return (
    <div className="absolute inset-0 bg-[radial-gradient(100%_80%_at_50%_100%,#DDEBF8_0%,#F3F6FA_60%,#F7F8FA_100%)] night:bg-[radial-gradient(100%_80%_at_50%_100%,#17325A_0%,#0F1A30_60%,#0B1222_100%)]">
      <Appear at={0} still={still} className="absolute top-[12%] left-1/2 flex -translate-x-1/2 items-center gap-[1.6cqw] whitespace-nowrap @max-[15.5rem]:hidden">
        <Image src="/brand/logo-mark-color.svg" alt="" width={24} height={24} className="h-[4.4cqw] w-auto @max-[17rem]:hidden" />
        <span className={cn(mono, t12, "text-[#334155] @max-[17rem]:tracking-normal night:text-[#A9B4C6]")}>That is what we do</span>
      </Appear>
      <Appear at={0.25} still={still} className="absolute top-[20%] w-full text-center @max-[15.5rem]:top-[13%]">
        <p className={cn("text-[max(20px,6.4cqw)] @max-[17rem]:text-[17px] font-display leading-[1] font-medium tracking-[-0.03em] text-[#0B1220] night:text-[#EEF2F8]")}>
          Right customer.
          <br />
          <span className="em-serif text-[#1F5FA6] night:text-[#8EBBEB]">Right time.</span>
        </p>
      </Appear>

      {/* signals from every platform into the business (one layout per stage size) */}
      {(["wide", "compact"] as const).map((fit) => (
        <svg key={fit} viewBox="0 0 100 100" className={cn("absolute inset-0 size-full", fit === "wide" ? "@max-xs:hidden" : "hidden @max-xs:block")} aria-hidden>
          {PLATFORMS.map((pl, i) => {
            const d = fit === "wide" ? signal(pl.x, pl.y) : signal(pl.cx, pl.cy);
            return (
              <g key={pl.name}>
                <motion.path
                  d={d}
                  fill="none"
                  stroke={BRAND}
                  strokeOpacity={0.35}
                  strokeWidth={0.5}
                  strokeDasharray="1 1.4"
                  initial={still ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 1.6 + i * 0.1, duration: 0.8, ease: EASE }}
                />
                {flowing && !still && (
                  <circle r={1.1} fill={BRAND}>
                    <animateMotion dur="1.1s" begin={`${i * 0.21}s`} repeatCount="indefinite" path={d} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.45 0 0.55 1" />
                  </circle>
                )}
              </g>
            );
          })}
        </svg>
      ))}

      {PLATFORMS.map((pl, i) => (
        <Appear
          key={pl.name}
          at={0.7 + i * 0.16}
          still={still}
          spring
          from={{ opacity: 0, scale: 0.6 }}
          className="absolute top-(--y) left-(--x) -translate-x-1/2 -translate-y-1/2 @max-xs:top-(--cy) @max-xs:left-(--cx)"
          style={{ "--x": `${pl.x}%`, "--y": `${pl.y}%`, "--cx": `${pl.cx}%`, "--cy": `${pl.cy}%` } as CSSProperties}
        >
          <span className={cn(t12, "flex items-center gap-[1.2cqw] rounded-full border border-[#D5DCE6] bg-white px-[2.2cqw] py-[1cqw] font-semibold whitespace-nowrap text-[#0B1220] shadow-sm @max-[15.5rem]:py-0")}>
            <motion.span
              className="size-[1.8cqw] rounded-full"
              initial={still ? false : { backgroundColor: "#C3CCD8" }}
              animate={{ backgroundColor: "#1FA97A" }}
              transition={{ delay: 1.5 + i * 0.12, duration: 0.3 }}
            />
            <span>
              {pl.name.startsWith("Google") && <span className="@max-[15.5rem]:hidden">Google </span>}
              {pl.name.replace("Google ", "")}
            </span>
          </span>
        </Appear>
      ))}

      {/* the business */}
      <Appear at={1.9} still={still} spring from={{ opacity: 0, scale: 0.5 }} className="absolute top-[74%] left-1/2 -translate-x-1/2 -translate-y-1/2">
        <motion.span
          className="grid size-[11cqw] place-items-center rounded-full bg-[#06163F] text-white night:bg-[#1F5FA6] shadow-[0_12px_26px_-10px_rgba(6,22,63,0.7)]"
          animate={flowing && !still ? { scale: [1, 1.08, 1] } : undefined}
          transition={{ duration: 0.55, repeat: Infinity }}
        >
          <Store className="size-[5cqw]" strokeWidth={2} />
        </motion.span>
      </Appear>
      <Appear at={2.2} still={still} className="absolute top-[82%] w-full text-center">
        <p className={cn(t13, "font-semibold text-[#0B1220] night:text-[#EEF2F8] tabular-nums")}>
          <span className="text-[#1F5FA6] night:text-[#8EBBEB]">+{count}</span> new customers
        </p>
      </Appear>
    </div>
  );
}

export const storyScenes = [NeedScene, SearchScene, DiscoveryScene, VisitScene, WinScene, RoleScene];
