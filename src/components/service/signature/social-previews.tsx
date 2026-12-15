"use client";

import Image from "next/image";
import { motion } from "motion/react";
import {
  Bookmark,
  Camera,
  ChevronRight,
  Ellipsis,
  EllipsisVertical,
  Forward,
  Globe,
  Heart,
  MessageCircle,
  MessageSquareText,
  Music2,
  Repeat2,
  Search,
  Send,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { LoopVideo } from "@/components/ui/media";
import { cn } from "@/lib/utils";

/**
 * The content engine's five previews: one sample idea ("folded by hand, every
 * morning") in the real layout of each platform, filling a 9:16 frame. Sample
 * account and numbers. `live` runs the small loops (a like, a story bar, a
 * swipe); without it each preview rests complete.
 */
type P = { live: boolean };
const SIZES = "(min-width: 1280px) 20vw, 16rem";

const Pic = ({ src, className, pos }: { src: string; className?: string; pos?: string }) => (
  <span className={cn("block overflow-hidden", className)}>
    <Image src={`/media/${src}.webp`} alt="" fill sizes={SIZES} className="object-cover" style={pos ? { objectPosition: pos } : undefined} />
  </span>
);

/** the sample account's avatar; `ring` is Instagram's story ring */
function Avatar({ ring, square, className }: { ring?: boolean; square?: boolean; className?: string }) {
  const face = (
    <span className={cn("grid size-full place-items-center bg-[#1F5FA6] font-display text-[13px] font-semibold text-white", square ? "rounded-[5px]" : "rounded-full", ring && "border-2 border-white")}>Y</span>
  );
  if (!ring) return <span className={cn("block size-8 shrink-0", className)}>{face}</span>;
  return <span className={cn("block size-8 shrink-0 rounded-full bg-[conic-gradient(from_200deg,#FFC44D,#F4693C,#DD2E7C,#8A3AB9,#FFC44D)] p-[2px]", className)}>{face}</span>;
}

const loop = (duration: number) => ({ duration, repeat: Infinity, ease: "easeInOut" as const });

/** an icon that gets tapped: pops and takes its filled colour for most of the loop */
function Tap({ live, off, on, delay = 0 }: P & { off: ReactNode; on: ReactNode; delay?: number }) {
  const times = [0, 0.3, 0.34, 0.4, 0.94, 1];
  return (
    <span className="relative grid place-items-center">
      {off}
      <motion.span
        className="absolute inset-0 grid place-items-center"
        initial={false}
        animate={live ? { opacity: [0, 0, 1, 1, 1, 0], scale: [0.6, 0.6, 1.35, 1, 1, 1] } : { opacity: 1, scale: 1 }}
        transition={live ? { ...loop(5), times, delay } : { duration: 0 }}
      >
        {on}
      </motion.span>
    </span>
  );
}

/** a bar that fills with time, like a story or a video scrubber */
const Fill = ({ live, seconds, className, rest = 0.6 }: P & { seconds: number; className: string; rest?: number }) => (
  <motion.span
    className={cn("absolute inset-0 origin-left", className)}
    initial={false}
    animate={live ? { scaleX: [0, 1] } : { scaleX: rest }}
    transition={live ? { duration: seconds, repeat: Infinity, ease: "linear" } : { duration: 0 }}
  />
);

const shade = "absolute inset-0 bg-[linear-gradient(180deg,rgba(6,13,31,0.55)_0%,rgba(6,13,31,0)_24%,rgba(6,13,31,0)_52%,rgba(6,13,31,0.82)_100%)]";

/** the column of actions on a Reel or a Short */
const Rail = ({ children }: { children: ReactNode }) => (
  <span className="absolute right-2 bottom-4 flex w-11 flex-col items-center gap-3 text-center text-[12px] leading-none font-medium">{children}</span>
);
const Act = ({ icon, label }: { icon: ReactNode; label?: string }) => (
  <span className="flex flex-col items-center gap-1">
    {icon}
    {label}
  </span>
);

function LinkedIn({ live }: P) {
  return (
    <div className="flex h-full flex-col bg-white text-[#191919]">
      <div className="flex items-start gap-2 p-3 pb-2">
        <Avatar square className="size-9" />
        <span className="min-w-0 flex-1 text-[12px] leading-[1.3] text-[#5E5E5E]">
          <span className="block truncate text-[13px] font-semibold text-[#191919]">Your Business</span>
          <span className="block truncate">1,204 followers</span>
          <span className="flex items-center gap-1">
            2d <Globe size={11} />
          </span>
        </span>
        <span className="pt-0.5 text-[13px] font-semibold text-[#0A66C2]">Follow</span>
      </div>
      <p className="px-3 pb-2.5 text-[13px] leading-[1.4]">
        Two hours, every morning, by hand. Nobody asked us to keep doing it. It is the reason people come back.
        <span className="text-[#5E5E5E]"> ...more</span>
      </p>
      <Pic src="engine-chef" className="relative min-h-0 flex-1" pos="78% 50%" />
      <div className="flex items-center justify-between px-3 py-2 text-[12px] text-[#5E5E5E]">
        <span className="flex items-center">
          <span className="grid size-[18px] place-items-center rounded-full bg-[#378FE9] text-white ring-1 ring-white">
            <ThumbsUp size={10} className="fill-current" />
          </span>
          <span className="-ml-1 grid size-[18px] place-items-center rounded-full bg-[#DF704D] text-white ring-1 ring-white">
            <Heart size={10} className="fill-current" />
          </span>
          <span className="ml-1.5">312</span>
        </span>
        <span>46 comments</span>
      </div>
      <div className="mx-3 grid grid-cols-4 border-t border-[#E4E4E4] py-2 text-center text-[12px] leading-none font-medium tracking-[-0.02em] text-[#5E5E5E]">
        <Act icon={<Tap live={live} off={<ThumbsUp size={18} strokeWidth={1.75} />} on={<ThumbsUp size={18} className="fill-[#0A66C2] text-[#0A66C2]" />} />} label="Like" />
        <Act icon={<MessageSquareText size={18} strokeWidth={1.75} />} label="Comment" />
        <Act icon={<Repeat2 size={18} strokeWidth={1.75} />} label="Repost" />
        <Act icon={<Send size={18} strokeWidth={1.75} />} label="Send" />
      </div>
    </div>
  );
}

function Reel({ live }: P) {
  return (
    <div className="relative h-full bg-[#0B1220] text-white">
      <div className="absolute inset-0">
        <LoopVideo src="/media/engine-reel.mp4" poster="/media/engine-reel-poster.webp" />
      </div>
      <span className={shade} />
      <span className="absolute inset-x-3 top-3 flex items-center justify-between text-[15px] font-semibold">
        Reels <Camera size={20} strokeWidth={1.75} />
      </span>
      {/* the caption sticker */}
      <span className="absolute inset-x-3 top-[17%] text-center font-display text-[clamp(0.95rem,1.15vw,1.2rem)] leading-[1.5] font-semibold tracking-[-0.02em]">
        <span className="rounded-md bg-white box-decoration-clone px-2 py-1 text-[#0B1220]">POV: it&apos;s 6 am and we&apos;re already folding</span>
      </span>
      <Rail>
        <Act icon={<Tap live={live} delay={0.8} off={<Heart size={24} strokeWidth={1.75} />} on={<Heart size={24} className="fill-[#FF3040] text-[#FF3040]" />} />} label="2,481" />
        <Act icon={<MessageCircle size={24} strokeWidth={1.75} />} label="96" />
        <Act icon={<Send size={22} strokeWidth={1.75} />} label="310" />
        <Ellipsis size={20} />
      </Rail>
      <span className="absolute bottom-4 left-3 w-[calc(100%-4.5rem)] space-y-2 text-[13px] leading-snug">
        <span className="flex items-center gap-2 font-semibold">
          <Avatar ring className="size-7" /> yourbusiness
        </span>
        <span className="block">Folded by hand, every morning</span>
        <span className="flex items-center gap-1.5 text-[12px] text-white/90">
          <Music2 size={12} /> Original audio
        </span>
      </span>
      <span className="absolute inset-x-0 bottom-0 h-[3px] bg-white/30">
        <Fill live={live} seconds={5.3} className="bg-white" />
      </span>
    </div>
  );
}

function Story({ live }: P) {
  return (
    <div className="relative h-full bg-[#0B1220] text-white">
      <Pic src="engine-plate" className="absolute inset-0" pos="50% 40%" />
      <span className={shade} />
      <span className="absolute inset-x-3 top-3 grid grid-cols-3 gap-1">
        {[0, 1, 2].map((i) => (
          <span key={i} className="relative h-[3px] overflow-hidden rounded-full bg-white/35">
            {i === 0 && <span className="absolute inset-0 bg-white" />}
            {i === 1 && <Fill live={live} seconds={5} className="bg-white" />}
          </span>
        ))}
      </span>
      <span className="absolute inset-x-3 top-6 flex items-center gap-2 text-[13px] font-semibold">
        <Avatar ring className="size-8" />
        <span className="flex-1">
          yourbusiness <span className="ml-1 font-normal text-white/80">3h</span>
        </span>
        <X size={20} strokeWidth={1.75} />
      </span>
      <p className="em-serif absolute inset-x-4 top-[20%] text-center text-[clamp(1.6rem,2.15vw,2.2rem)] leading-[1.02] drop-shadow-[0_2px_10px_rgba(6,13,31,0.7)]">This morning&apos;s batch</p>
      {/* the poll sticker */}
      <div className="absolute inset-x-4 bottom-[4.6rem] rounded-2xl bg-white p-3 text-[#0B1220] shadow-[0_18px_36px_-16px_rgba(6,13,31,0.8)]">
        <p className="text-center text-[14px] font-semibold">How do you like yours?</p>
        {[
          { t: "Steamed", n: 68 },
          { t: "Pan fried", n: 32 },
        ].map((o, i) => (
          <span key={o.t} className="relative mt-2 flex h-9 items-center justify-between overflow-hidden rounded-lg bg-[#EDF2F7] px-3 text-[13px] font-semibold">
            <motion.span
              className={cn("absolute inset-y-0 left-0 origin-left", i === 0 ? "bg-[#A7E3F2]" : "bg-[#D3DEE8]")}
              style={{ width: `${o.n}%` }}
              initial={false}
              animate={live ? { scaleX: [0, 0, 1, 1, 0] } : { scaleX: 1 }}
              transition={live ? { ...loop(5), times: [0, 0.14, 0.34, 0.96, 1] } : { duration: 0 }}
            />
            <span className="relative">{o.t}</span>
            <span className="relative tabular-nums">{o.n}%</span>
          </span>
        ))}
      </div>
      <span className="absolute inset-x-3 bottom-4 flex items-center gap-3 text-[13px]">
        <span className="flex-1 rounded-full border border-white/70 px-3.5 py-2">Send message</span>
        <Heart size={22} strokeWidth={1.75} />
        <Send size={20} strokeWidth={1.75} />
      </span>
    </div>
  );
}

const SLIDES = [
  { img: "engine-fold", pos: "50% 60%", n: "", t: "How a dumpling gets made" },
  { img: "engine-dough", pos: "50% 45%", n: "1", t: "Roll it thin" },
  { img: "engine-fill", pos: "55% 50%", n: "2", t: "Fill, then fold 18 times" },
  { img: "engine-steam", pos: "60% 50%", n: "3", t: "Steam for 8 minutes" },
];

function Carousel({ live }: P) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => setAt((a) => (a + 1) % SLIDES.length), 2400);
    return () => clearInterval(t);
  }, [live]);
  return (
    <div className="flex h-full flex-col bg-white text-[#0B1220]">
      <div className="flex items-center gap-2 p-3 text-[13px] font-semibold">
        <Avatar ring />
        <span className="flex-1">yourbusiness</span>
        <Ellipsis size={18} />
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden bg-[#06163F]">
        <div className="absolute inset-0 flex transition-transform duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none" style={{ transform: `translateX(${-100 * at}%)` }}>
          {SLIDES.map((s, i) => (
            <div key={s.t} className="relative h-full w-full shrink-0 text-white">
              <Pic src={s.img} className="absolute inset-0" pos={s.pos} />
              <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,22,63,0.1)_30%,rgba(6,22,63,0.94)_88%)]" />
              <span className="absolute inset-x-4 bottom-4">
                {s.n && <span className="mb-2 grid size-8 place-items-center rounded-full bg-[#A7E3F2] font-display text-[15px] font-semibold text-[#06163F]">{s.n}</span>}
                <span className="block font-display text-[clamp(1.25rem,1.6vw,1.65rem)] leading-[1.05] font-semibold tracking-[-0.03em]">{s.t}</span>
                {i === 0 && (
                  <span className="mt-2 flex items-center gap-0.5 text-[13px] font-medium text-[#A7E3F2]">
                    Swipe <ChevronRight size={15} />
                  </span>
                )}
              </span>
            </div>
          ))}
        </div>
        <span className="absolute top-2.5 right-2.5 rounded-full bg-black/65 px-2 py-1 text-[12px] leading-none font-medium text-white tabular-nums">
          {at + 1}/{SLIDES.length}
        </span>
      </div>
      <div className="relative flex items-center gap-3.5 px-3 pt-2.5">
        <Tap live={live} delay={1.6} off={<Heart size={22} strokeWidth={1.75} />} on={<Heart size={22} className="fill-[#FF3040] text-[#FF3040]" />} />
        <MessageCircle size={22} strokeWidth={1.75} />
        <Send size={20} strokeWidth={1.75} />
        <span className="absolute top-5 left-1/2 ml-3 flex -translate-x-1/2 gap-1">
          {SLIDES.map((s, i) => (
            <span key={s.t} className={cn("size-1.5 rounded-full transition-colors duration-300", i === at ? "bg-[#0095F6]" : "bg-[#C9D2DC]")} />
          ))}
        </span>
        <Bookmark size={22} strokeWidth={1.75} className="ml-auto" />
      </div>
      <p className="px-3 pt-2 pb-3 text-[13px] leading-[1.35]">
        <span className="block font-semibold">1,876 likes</span>
        <span className="font-semibold">yourbusiness</span> Save this for Sunday.
      </p>
    </div>
  );
}

function Short({ live }: P) {
  return (
    <div className="relative h-full bg-[#0B1220] text-white">
      <div className="absolute inset-0">
        <LoopVideo src="/media/engine-short.mp4" poster="/media/engine-short-poster.webp" />
      </div>
      <span className={shade} />
      <span className="absolute inset-x-3 top-3 flex items-center justify-end gap-3.5">
        <Search size={20} />
        <EllipsisVertical size={20} />
      </span>
      <span className="absolute inset-x-3 top-[15%] text-center font-display text-[clamp(1.45rem,1.9vw,2rem)] leading-[1.02] font-semibold tracking-[-0.03em] drop-shadow-[0_2px_8px_rgba(6,13,31,0.85)]">
        200 dumplings <span className="text-[#FFD84D]">before breakfast</span>
      </span>
      <Rail>
        <Act icon={<Tap live={live} delay={2.2} off={<ThumbsUp size={22} className="fill-white" />} on={<ThumbsUp size={22} className="fill-[#3EA6FF] text-[#3EA6FF]" />} />} label="18K" />
        <Act icon={<ThumbsDown size={22} className="fill-white" />} label="Dislike" />
        <Act icon={<MessageSquareText size={22} />} label="240" />
        <Act icon={<Forward size={24} className="fill-white" />} label="Share" />
      </Rail>
      <span className="absolute bottom-4 left-3 w-[calc(100%-4.5rem)] space-y-2 text-[13px] leading-snug">
        <span className="flex items-center gap-2 font-semibold">
          <Avatar className="size-7" /> @yourbusiness
        </span>
        <span className="block w-fit rounded-full bg-white px-3 py-1.5 text-[12px] leading-none font-semibold text-[#0B1220]">Subscribe</span>
        <span className="block">Our whole morning in 20 seconds</span>
      </span>
      <span className="absolute inset-x-0 bottom-0 h-[3px] bg-white/30">
        <Fill live={live} seconds={4.1} className="bg-[#FF0033]" />
      </span>
    </div>
  );
}

export const PREVIEWS: Record<string, (p: P) => ReactNode> = {
  "LinkedIn post": LinkedIn,
  "Instagram Reel": Reel,
  "Instagram Story": Story,
  "Instagram carousel": Carousel,
  "YouTube Short": Short,
};
