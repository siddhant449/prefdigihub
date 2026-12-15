"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUp,
  AudioLines,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Ellipsis,
  EllipsisVertical,
  Folder,
  Globe,
  History,
  Image as ImageIcon,
  Layers,
  Lock,
  Menu,
  MessageCircle,
  MessagesSquare,
  Mic,
  PanelLeft,
  Plus,
  Repeat,
  RotateCw,
  ScanSearch,
  Search,
  Settings,
  Share2,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
  Upload,
  X,
  type LucideIcon,
} from "lucide-react";
import { memo, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Answer, Favicon, type Block, type PlatformKey, type Source } from "./answer";
import { ClaudeMark, GeminiMark, GoogleMark, GoogleWordmark, OpenAiMark, OverviewMark, PerplexityMark } from "./marks";
import type { Exchange } from "./use-exchange";

/**
 * Each platform drawn as its own product looks in 2026: ChatGPT (grey bubble,
 * favicon pills, Sources panel), Gemini (spark, tinted bubble, pill composer),
 * Perplexity (Answer / Links / Images tabs, serif answer, mono citations),
 * Claude (warm paper, serif answer, starburst) and a Google results page with
 * its AI Overview. The frame is pure CSS and the layout answers to its own
 * width (container queries), so the same window works in a card, a split stage
 * or a phone. Decorative: callers give screen readers the text.
 */
type Chat = Exclude<PlatformKey, "google">;

export const PLATFORM_NAME: Record<PlatformKey, string> = {
  google: "Google AI Overview",
  chatgpt: "ChatGPT",
  gemini: "Gemini",
  perplexity: "Perplexity",
  claude: "Claude",
};

export function PlatformMark({ platform, className }: { platform: PlatformKey; className?: string }) {
  switch (platform) {
    case "google":
      return <GoogleMark className={className} />;
    case "chatgpt":
      return <OpenAiMark className={cn("text-[#0D0D0D]", className)} />;
    case "gemini":
      return <GeminiMark className={className} />;
    case "perplexity":
      return <PerplexityMark className={cn("text-[#20808D]", className)} />;
    default:
      return <ClaudeMark className={className} />;
  }
}

const googleFont = "var(--font-pf-google), var(--font-sans)";
const serifFont = "var(--font-pf-serif), ui-serif, Georgia, serif";

/** colours and type of each product's light theme */
const SKIN: Record<Chat, { vars: CSSProperties; bubble: string; answer: string; answerFont?: string; head?: string }> = {
  chatgpt: {
    vars: {
      "--pf-bg": "#FFFFFF",
      "--pf-rail": "#FFFFFF",
      "--pf-ink": "#0D0D0D",
      "--pf-mute": "#5D5D5D",
      "--pf-line": "#EBEBEB",
      "--pf-soft": "#F7F7F7",
    } as CSSProperties,
    bubble: "rounded-[22px] bg-[#F4F4F4] px-4 py-2.5",
    answer: "text-[15px] leading-[1.65] sm:text-[16px]",
  },
  gemini: {
    vars: {
      "--pf-bg": "#FFFFFF",
      "--pf-rail": "#F0F4F9",
      "--pf-ink": "#1F1F1F",
      "--pf-mute": "#575B5F",
      "--pf-line": "#E1E5EA",
      "--pf-soft": "#F0F4F9",
      fontFamily: googleFont,
    } as CSSProperties,
    bubble: "rounded-[24px] rounded-tr-[4px] bg-[#E9EEF6] px-5 py-2.5",
    answer: "text-[15px] leading-[1.65] sm:text-[16px]",
  },
  perplexity: {
    vars: {
      "--pf-bg": "#FBFAF8",
      "--pf-rail": "#F3F2EE",
      "--pf-ink": "#28251D",
      "--pf-mute": "#66635B",
      "--pf-line": "#E5E3DC",
      "--pf-soft": "#F3F2EE",
    } as CSSProperties,
    bubble: "rounded-[18px] bg-[#F0EFEA] px-4 py-2.5",
    answer: "text-[16px] leading-[1.6] sm:text-[17px]",
    answerFont: serifFont,
    head: "text-[1.1em] font-medium",
  },
  claude: {
    vars: {
      "--pf-bg": "#FAF9F5",
      "--pf-rail": "#FAF9F5",
      "--pf-ink": "#141413",
      "--pf-mute": "#6B6962",
      "--pf-line": "#E6E4DB",
      "--pf-soft": "#F2F0E8",
    } as CSSProperties,
    bubble: "rounded-[14px] bg-[#F0EEE6] px-4 py-2.5",
    answer: "text-[16px] leading-[1.6] sm:text-[17px]",
    answerFont: serifFont,
  },
};

const Icon = ({ as: As, size = 18, className }: { as: LucideIcon; size?: number; className?: string }) => (
  <As size={size} strokeWidth={1.75} aria-hidden className={cn("shrink-0", className)} />
);

/* ------------------------------------------------------------------ */
/* frame: rail, header                                                  */
/* ------------------------------------------------------------------ */

const RAIL: Record<Chat, LucideIcon[]> = {
  chatgpt: [SquarePen, Search, MessageCircle],
  gemini: [SquarePen, MessageCircle],
  perplexity: [Plus, Layers, Folder, History],
  claude: [Plus, MessagesSquare, Folder, Layers],
};

const Rail = memo(function Rail({ platform }: { platform: Chat }) {
  return (
    <div className="hidden w-[52px] shrink-0 flex-col items-center gap-[18px] border-r border-[var(--pf-line)] bg-[var(--pf-rail)] pt-3.5 pb-3 text-[var(--pf-mute)] @[40rem]:flex">
      {platform === "chatgpt" && <OpenAiMark className="size-[22px] text-[var(--pf-ink)]" />}
      {platform === "gemini" && <Icon as={Menu} size={20} />}
      {platform === "perplexity" && <PerplexityMark className="size-[22px] text-[var(--pf-ink)]" />}
      {platform === "claude" && <Icon as={PanelLeft} size={20} />}
      {RAIL[platform].map((As, i) => (
        <span key={i} className={cn("grid size-7 place-items-center rounded-full", As === Plus && "bg-black/[0.06]")}>
          <Icon as={As} />
        </span>
      ))}
      <span className="mt-auto">
        {platform === "gemini" ? (
          <Icon as={Settings} size={19} />
        ) : (
          <span
            className={cn(
              "grid size-7 place-items-center rounded-full text-[12px] font-semibold text-white",
              platform === "chatgpt" ? "bg-[#19A37F]" : "bg-[#3D3A33]",
            )}
          >
            A
          </span>
        )}
      </span>
    </div>
  );
});

const Header = memo(function Header({ platform, title }: { platform: Chat; title: string }) {
  if (platform === "perplexity")
    return (
      <div className="flex h-12 shrink-0 items-stretch justify-between border-b border-[var(--pf-line)] px-4 text-[14px] text-[var(--pf-mute)]">
        <div className="flex gap-5">
          <span className="relative flex items-center gap-1.5 font-medium text-[var(--pf-ink)] after:absolute after:inset-x-0 after:-bottom-px after:h-[2px] after:bg-[var(--pf-ink)]">
            <PerplexityMark className="size-4" /> Answer
          </span>
          <span className="flex items-center gap-1.5">
            <Icon as={Globe} size={16} /> Links
          </span>
          <span className="hidden items-center gap-1.5 @[24rem]:flex">
            <Icon as={ImageIcon} size={16} /> Images
          </span>
        </div>
        <span className="flex items-center gap-3">
          <Icon as={Ellipsis} className="hidden @[30rem]:block" />
          <span className="flex items-center gap-1.5 rounded-lg border border-[var(--pf-line)] bg-white px-2.5 py-1 font-medium text-[var(--pf-ink)]">
            <Icon as={Lock} size={14} /> Share
          </span>
        </span>
      </div>
    );
  return (
    <div className="flex h-12 shrink-0 items-center justify-between gap-3 px-4 text-[var(--pf-ink)]">
      <span className="flex min-w-0 items-center gap-2.5">
        <Icon as={platform === "claude" ? PanelLeft : Menu} size={19} className="text-[var(--pf-mute)] @[40rem]:hidden" />
        {platform === "chatgpt" && (
          <span className="flex items-center gap-1 text-[17px] font-medium">
            ChatGPT <Icon as={ChevronDown} size={16} className="text-[var(--pf-mute)]" />
          </span>
        )}
        {platform === "gemini" && <span className="text-[20px] tracking-[-0.01em] text-[#444746]">Gemini</span>}
        {platform === "claude" && (
          <span className="flex min-w-0 items-center gap-1 text-[14px] font-medium">
            <span className="truncate">{title}</span> <Icon as={ChevronDown} size={15} className="text-[var(--pf-mute)]" />
          </span>
        )}
      </span>
      {platform === "chatgpt" && (
        <span className="flex items-center gap-4 text-[14px] font-medium">
          <span className="flex items-center gap-1.5">
            <Icon as={Upload} size={16} /> Share
          </span>
          <Icon as={Ellipsis} />
        </span>
      )}
      {platform === "gemini" && (
        <span className="grid size-8 place-items-center rounded-full bg-[conic-gradient(#EA4335,#4285F4_30%,#34A853_60%,#FBBC05_80%,#EA4335)]">
          <span className="grid size-7 place-items-center rounded-full border-2 border-white bg-[#5C6BC0] text-[13px] font-medium text-white">A</span>
        </span>
      )}
      {platform === "claude" && (
        <span className="rounded-lg border border-[var(--pf-line)] bg-white px-3 py-1 text-[14px] font-medium">Share</span>
      )}
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* composer: the question is typed here, then sent                      */
/* ------------------------------------------------------------------ */

const PLACEHOLDER: Record<Chat, string> = {
  chatgpt: "Ask anything",
  gemini: "Ask Gemini",
  perplexity: "Ask a follow-up",
  claude: "Write a message...",
};

/** text being typed: a long question runs off to the left, as it does in a real input */
const Typed = ({ text }: { text: string }) => (
  <span className="flex min-w-0 flex-1 justify-end overflow-hidden">
    <span className="min-w-full shrink-0 whitespace-nowrap text-[var(--pf-ink)]">
      {text}
      <span className="ml-px inline-block h-[1.1em] w-px translate-y-[0.2em] animate-blink bg-current" />
    </span>
  </span>
);

function Composer({ platform, typed, dense }: { platform: Chat; typed: string; dense?: boolean }) {
  const line = typed ? (
    <Typed text={typed} />
  ) : (
    <span className="min-w-0 flex-1 truncate text-[var(--pf-mute)]">{PLACEHOLDER[platform]}</span>
  );

  const send = (idle: ReactNode, colour: string, shape = "rounded-full") => (
    <span className={cn("grid size-8 shrink-0 place-items-center text-white transition-colors duration-300", shape)} style={{ background: colour }}>
      {typed ? <Icon as={ArrowUp} size={17} /> : idle}
    </span>
  );

  if (platform === "chatgpt" || platform === "gemini")
    return (
      <div
        className={cn(
          "flex items-center gap-2.5 rounded-full py-2 pr-2 pl-3.5 text-[15px]",
          platform === "chatgpt"
            ? "border border-[var(--pf-line)] bg-white shadow-[0_4px_16px_-6px_rgba(0,0,0,0.14)]"
            : "bg-[var(--pf-soft)]",
        )}
      >
        <Icon as={Plus} size={20} />
        {line}
        {platform === "gemini" && (
          <span className="flex items-center gap-1 text-[14px] text-[var(--pf-mute)]">
            Fast <Icon as={ChevronDown} size={15} />
          </span>
        )}
        {platform === "chatgpt" ? (
          <>
            <Icon as={Mic} size={18} />
            {send(<Icon as={AudioLines} size={17} />, typed ? "#0D0D0D" : "#3B7BF6")}
          </>
        ) : typed ? (
          send(null, "#0B57D0")
        ) : (
          <span className="grid size-8 place-items-center">
            <Icon as={Mic} size={18} />
          </span>
        )}
      </div>
    );

  const tools = (
    <>
      <Icon as={Plus} size={19} className="text-[var(--pf-mute)]" />
      {platform === "perplexity" && (
        <span className="flex items-center gap-1.5 rounded-full border border-[var(--pf-line)] px-2.5 py-1 text-[13px] font-medium">
          <Icon as={Search} size={14} /> Search <Icon as={ChevronDown} size={13} />
        </span>
      )}
      <span className="ml-auto flex items-center gap-1 text-[13px] text-[var(--pf-mute)]">
        {platform === "perplexity" ? "Model" : "Sonnet"} <Icon as={ChevronDown} size={14} />
      </span>
      <Icon as={Mic} size={17} className="text-[var(--pf-mute)]" />
    </>
  );
  const button =
    platform === "perplexity"
      ? send(<Icon as={ArrowUp} size={17} />, typed ? "#20808D" : "#8D8A82")
      : typed
        ? send(null, "#D97757", "rounded-lg")
        : (
            <span className="grid size-8 place-items-center text-[var(--pf-mute)]">
              <Icon as={AudioLines} size={18} />
            </span>
          );
  return (
    <div className="rounded-[18px] border border-[var(--pf-line)] bg-white px-3.5 py-2 shadow-[0_4px_16px_-8px_rgba(40,37,29,0.18)]">
      <div className={cn("flex items-center gap-2.5 text-[15px]", dense ? "min-h-8 @[30rem]:min-h-7" : "min-h-7")}>
        {line}
        {dense && <span className="@[30rem]:hidden">{button}</span>}
      </div>
      <div className={cn("mt-1 items-center gap-2.5", dense ? "hidden @[30rem]:flex" : "flex")}>
        {tools}
        {button}
      </div>
    </div>
  );
}

const DISCLAIMER: Partial<Record<Chat, string>> = {
  chatgpt: "ChatGPT can make mistakes. Check important info.",
  gemini: "Gemini is AI and can make mistakes.",
  claude: "Claude is AI and can make mistakes.",
};

/* ------------------------------------------------------------------ */
/* thread                                                               */
/* ------------------------------------------------------------------ */

/** The scrolling conversation: follows the newest line, the way a real chat does. */
function Thread({ children, reserve }: { children: ReactNode; reserve?: ReactNode }) {
  const reduce = useSafeReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState(0);
  useEffect(() => {
    const a = box.current;
    const b = inner.current;
    if (!a || !b) return;
    const ro = new ResizeObserver(() => setOver(Math.max(0, b.offsetHeight - a.clientHeight)));
    ro.observe(a);
    ro.observe(b);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] overflow-hidden">
      {reserve}
      <motion.div
        ref={inner}
        className="self-start [grid-area:1/1]"
        initial={false}
        animate={{ y: -over }}
        transition={reduce ? { duration: 0 } : { duration: 0.6, ease: ease.out }}
      >
        {children}
      </motion.div>
    </div>
  );
}

const HELLO: Record<Chat, string> = {
  chatgpt: "What can I help with?",
  gemini: "Where should we start?",
  perplexity: "perplexity",
  claude: "How can I help you today?",
};

/** the empty state: a greeting right above the composer while the question is typed */
function Hello({ platform, height }: { platform: Chat; height: number }) {
  return (
    <motion.div
      className="absolute inset-x-0 top-0 flex flex-col items-center justify-end gap-3.5 px-6 pb-6 text-center"
      style={{ height }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3, ease: ease.out }}
    >
      <PlatformMark platform={platform} className={cn("size-9", platform === "perplexity" && "text-[var(--pf-ink)]")} />
      <p
        className={cn("text-[clamp(1.375rem,6cqw,1.875rem)] leading-tight tracking-[-0.02em]", platform === "perplexity" && "tracking-[-0.05em]")}
        style={{ fontFamily: platform === "claude" ? serifFont : undefined }}
      >
        {HELLO[platform]}
      </p>
    </motion.div>
  );
}

/** the line above the answer: what the platform did to find it */
function Status({ platform, thinking }: { platform: Chat; thinking: boolean }) {
  const text: Record<Chat, [string, string | null]> = {
    chatgpt: ["Searching the web", null],
    gemini: ["Just a moment...", null],
    perplexity: ["Searching the web", "Completed 3 steps"],
    claude: ["Searching the web", "Searched the web"],
  };
  const label = text[platform][thinking ? 0 : 1];
  if (!label) return null;
  return (
    <p className={cn("mb-1.5 flex items-center gap-1.5 text-[14px] text-[var(--pf-mute)]", thinking && "animate-pulse")}>
      {label}
      {!thinking && <Icon as={ChevronRight} size={15} />}
    </p>
  );
}

function Stack({ sources }: { sources: Source[] }) {
  return (
    <span className="flex -space-x-1.5">
      {sources.map((s) => (
        <Favicon key={s.domain} source={s} className="border-2 border-[var(--pf-bg)]" />
      ))}
    </span>
  );
}

function Actions({ platform, sources }: { platform: Chat; sources: Source[] }) {
  const set: Record<Chat, LucideIcon[]> = {
    chatgpt: [Copy, ThumbsUp, ThumbsDown, Upload, RotateCw],
    gemini: [ThumbsUp, ThumbsDown, RotateCw, Share2, Copy],
    perplexity: [Share2, Download, Copy, Repeat],
    claude: [Copy, ThumbsUp, ThumbsDown, RotateCw],
  };
  return (
    <div className="flex items-center gap-3.5 text-[var(--pf-mute)]">
      {set[platform].map((As, i) => (
        <Icon key={i} as={As} size={16} className={i > 2 ? "hidden @[24rem]:block" : undefined} />
      ))}
      <span className="ml-1 flex items-center gap-1.5 text-[13px] font-medium">
        <Stack sources={sources} />
        {platform === "perplexity" ? `${sources.length} sources` : "Sources"}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* source links                                                         */
/* ------------------------------------------------------------------ */

function SourceItem({ source, google, i }: { source: Source; google?: boolean; i: number }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: ease.out, delay: 0.1 + i * 0.1 }}
      className={cn(
        "relative rounded-2xl p-3 text-left",
        source.brand ? "bg-[#E6F6FB] ring-2 ring-[#1F5FA6]" : google ? "border-t border-[#E3E6EA] first:border-0" : "",
      )}
    >
      <p className="flex items-center gap-2 text-[13px] text-[var(--pf-ink)]">
        <Favicon source={source} />
        <span className="min-w-0 flex-1 truncate">{source.brand ? source.domain : source.site}</span>
        {source.brand ? (
          <span className="shrink-0 rounded-full bg-[#1F5FA6] px-2 py-0.5 text-[12px] font-medium text-white">Your website</span>
        ) : (
          google && <Icon as={EllipsisVertical} size={15} className="text-[var(--pf-mute)]" />
        )}
      </p>
      <p className={cn("mt-1.5 line-clamp-2 text-[14px] leading-snug font-semibold", source.brand ? "text-[#174E8C]" : "text-[var(--pf-ink)]")}>
        {source.title}
      </p>
      <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-[var(--pf-mute)]">{source.text}</p>
    </motion.li>
  );
}

/** ChatGPT, Gemini and Perplexity all open their sources in a panel on the right. */
function SourcesPanel({ platform, sources, show }: { platform: Chat; sources: Source[]; show: boolean }) {
  return (
    <div className="hidden w-[17.5rem] shrink-0 flex-col border-l border-[var(--pf-line)] @[46rem]:flex">
      <p className="flex h-11 shrink-0 items-center justify-between px-4 text-[15px] font-medium">
        {platform === "perplexity" ? `${sources.length} sources` : "Sources"}
        <Icon as={X} size={17} />
      </p>
      <ul className="min-h-0 flex-1 space-y-1 overflow-hidden px-2.5 pt-0.5">
        {show && sources.map((s, i) => <SourceItem key={s.domain} source={s} i={i} />)}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* chat window                                                          */
/* ------------------------------------------------------------------ */

type WindowProps = {
  q: string;
  title?: string;
  blocks: Block[];
  sources: Source[];
  x: Exchange;
  /** shown under the finished answer */
  extra?: ReactNode;
  /** invisible content that holds the thread's height */
  reserve?: ReactNode;
  /** opens the sources: a panel when there is room, our source under the answer when not */
  withSources?: boolean;
  /** tighter composer when narrow */
  dense?: boolean;
};

function ThreadBody({ platform, q, blocks, sources, x, extra, withSources }: WindowProps & { platform: Chat }) {
  const skin = SKIN[platform];
  const thinking = x.phase === "think";
  return (
    <div className="mx-auto w-full max-w-[42rem] px-4 pt-3 pb-4 @[30rem]:px-6">
      <motion.p
        className={cn("ml-auto w-fit max-w-[86%] text-[15px] leading-snug", skin.bubble)}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: ease.out }}
      >
        {q}
      </motion.p>

      <div className={cn("mt-4", platform === "gemini" && "flex gap-3")}>
        {platform === "gemini" && <GeminiMark className={cn("mt-0.5 size-[22px]", thinking && "animate-spin [animation-duration:1.4s]")} />}
        <div className="min-w-0 flex-1">
          <Status platform={platform} thinking={thinking} />
          <div style={{ fontFamily: skin.answerFont }}>
            <Answer blocks={blocks} shown={x.shown} platform={platform} sources={sources} className={skin.answer} headClass={skin.head} brief={withSources} />
          </div>

          {extra && x.finished && <div className="mt-3.5">{extra}</div>}

          {x.phase === "done" && (
            <motion.div className="mt-3.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
              <Actions platform={platform} sources={sources} />
            </motion.div>
          )}
          {withSources && x.finished && (
            <ul className="mt-3.5 @[46rem]:hidden">
              <SourceItem source={sources[0]} i={0} />
            </ul>
          )}
          {platform === "claude" && x.phase !== "done" && (
            <ClaudeMark className={cn("mt-3 size-6", thinking ? "animate-spin [animation-duration:2.4s]" : "animate-pulse")} />
          )}
        </div>
      </div>
    </div>
  );
}

/** A finished exchange laid out on its own (used unseen to hold a thread's height). */
export function StillThread(props: Omit<WindowProps, "x"> & { platform: Chat; words: number }) {
  return (
    <div style={SKIN[props.platform].vars}>
      <ThreadBody {...props} x={{ phase: "done", typed: "", shown: props.words, finished: true }} />
    </div>
  );
}

export function ChatWindow(props: WindowProps & { platform: Chat }) {
  const { platform, x, title = "Freight forwarding help", sources, reserve, withSources, dense } = props;
  const reduce = useSafeReducedMotion();
  const home = x.phase === "home";
  // like the real apps, the composer sits mid screen until the first message is sent,
  // then drops to the bottom
  const area = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLDivElement>(null);
  const [mid, setMid] = useState<{ lift: number; top: number } | null>(null);
  useLayoutEffect(() => {
    const a = area.current;
    const c = composer.current;
    if (!a || !c) return;
    const measure = () => {
      const rest = c.offsetTop;
      // a phone card is taller than the screen, so there it sits in the upper part, in view
      const cap = a.clientWidth < 480 ? 210 : Infinity;
      const top = Math.min(rest, cap, Math.round((a.clientHeight - c.offsetHeight) / 2 + 28));
      setMid({ lift: rest - top, top });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(a);
    return () => ro.disconnect();
  }, []);

  return (
    <div aria-hidden className="@container h-full bg-[var(--pf-bg)] text-[var(--pf-ink)]" style={SKIN[platform].vars}>
      <div className="flex h-full">
        <Rail platform={platform} />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header platform={platform} title={title} />
          <div className="flex min-h-0 flex-1">
            <div ref={area} className="relative flex min-w-0 flex-1 flex-col">
              <Thread reserve={reserve}>{!home && <ThreadBody {...props} />}</Thread>
              <AnimatePresence>{home && mid && <Hello platform={platform} height={mid.top} />}</AnimatePresence>
              <div
                className={cn(
                  "mx-auto flex w-full max-w-[42rem] flex-col justify-end px-3 @[30rem]:px-5",
                  dense ? "pb-3" : "min-h-24 pb-3 lg:min-h-0",
                )}
              >
                <motion.div
                  ref={composer}
                  initial={false}
                  animate={{ y: home && mid ? -mid.lift : 0 }}
                  // placed at once, then a drop when the message is sent
                  transition={home || reduce ? { duration: 0 } : { duration: 0.6, ease: ease.out }}
                >
                  <Composer platform={platform} typed={home ? x.typed : ""} dense={dense} />
                </motion.div>
                {DISCLAIMER[platform] && (
                  <p className={cn("mt-2 text-center text-[12px] leading-none text-[var(--pf-mute)]", dense ? "hidden @[30rem]:block" : "max-lg:hidden")}>
                    {DISCLAIMER[platform]}
                  </p>
                )}
              </div>
            </div>
            {withSources && <SourcesPanel platform={platform} sources={sources} show={x.phase === "answer" || x.phase === "done"} />}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Google results page with an AI Overview                              */
/* ------------------------------------------------------------------ */

const GOOGLE_TABS = ["AI Mode", "All", "Images", "News", "Videos", "Shopping", "More"];
const GOOGLE_VARS = {
  "--pf-bg": "#FFFFFF",
  "--pf-ink": "#1F1F1F",
  "--pf-mute": "#5E5E5E",
  "--pf-line": "#E3E6EA",
  fontFamily: googleFont,
} as CSSProperties;

export function GoogleWindow({ q, blocks, sources, x }: Pick<WindowProps, "q" | "blocks" | "sources" | "x">) {
  const home = x.phase === "home";
  const thinking = x.phase === "think";
  return (
    <div aria-hidden className="@container h-full bg-white text-[var(--pf-ink)]" style={GOOGLE_VARS}>
      <div className="flex h-full flex-col">
        {/* search bar */}
        <div className="flex shrink-0 items-center gap-4 px-4 pt-3 @[40rem]:px-6">
          <GoogleWordmark className="text-[24px] leading-none @[40rem]:text-[26px]" />
          <div className="flex h-10 min-w-0 max-w-[34rem] flex-1 items-center gap-3 rounded-full bg-white pr-3.5 pl-4 text-[15px] shadow-[0_1px_7px_rgba(60,64,67,0.28)]">
            {home ? <Typed text={x.typed} /> : <span className="min-w-0 flex-1 truncate">{q}</span>}
            <Icon as={X} size={17} className="hidden text-[#5E5E5E] @[40rem]:block" />
            <Icon as={Mic} size={17} className="hidden @[30rem]:block" />
            <Icon as={ScanSearch} size={18} />
          </div>
        </div>
        {/* result types */}
        <div className="flex shrink-0 gap-5 overflow-hidden border-b border-[var(--pf-line)] px-4 pt-3 text-[14px] whitespace-nowrap text-[#5E5E5E] @[40rem]:px-6 @[40rem]:pl-[6.75rem]">
          {GOOGLE_TABS.map((t) => (
            <span key={t} className={cn("relative pb-2", t === "All" && "font-medium text-[#1F1F1F] after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-[#1F1F1F]")}>
              {t}
            </span>
          ))}
        </div>

        {!home && (
          <div className="relative min-h-0 flex-1 overflow-hidden px-4 pt-3.5 @[40rem]:px-6">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-x-7 gap-y-4 @[40rem]:grid-cols-[minmax(0,1fr)_17rem]">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-[15px] font-medium">
                  <OverviewMark className={cn("size-[18px]", thinking && "animate-spin [animation-duration:1.4s]")} />
                  AI Overview
                  {thinking && <span className="animate-pulse font-normal text-[#5E5E5E]">Searching</span>}
                </p>
                {thinking ? (
                  <div className="mt-3.5 animate-pulse space-y-2.5">
                    {["96%", "88%", "62%"].map((w) => (
                      <div key={w} className="h-4 rounded-full bg-[linear-gradient(90deg,#D3E3FD,#E9F0FD)]" style={{ width: w }} />
                    ))}
                  </div>
                ) : (
                  <Answer
                    blocks={blocks}
                    shown={x.shown}
                    platform="google"
                    sources={sources}
                    className="mt-2.5 text-[15px] leading-[1.6] @[40rem]:text-[16px]"
                    headClass="text-[1.15em] font-medium text-[#0A2A5E]"
                    brief
                    // Google's own highlight: the sentence that answers the search
                    leadClass="box-decoration-clone rounded-[4px] bg-[#D9E6FD] px-0.5 py-[3px]"
                  />
                )}
              </div>
              <ul className="space-y-1 self-start @[40rem]:rounded-[22px] @[40rem]:border @[40rem]:border-[#D5DAE1] @[40rem]:p-2">
                {(x.phase === "answer" || x.phase === "done") &&
                  sources.map((s, i) => (
                    <SourceItem key={s.domain} source={s} google i={i} />
                  ))}
              </ul>
            </div>
            {/* the overview is cut short behind "Show more", like the real one */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-[linear-gradient(transparent,#fff_46%)] px-4 pt-12 pb-3 @[40rem]:px-6">
              <span className="flex h-10 items-center justify-center gap-2 rounded-full border border-[#A8C7FA] bg-white text-[14px] font-medium text-[#0A2A5E] @[40rem]:mr-[18.75rem]">
                Show more <Icon as={ChevronDown} size={17} className="text-[#2F6BF2]" />
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
