import { Link2 } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The answer a platform gives, as data: blocks of text with brand mentions and
 * citations in place, streamed word by word. Each platform draws its citations
 * its own way; ours is always the one filled with brand blue.
 */
export type PlatformKey = "google" | "chatgpt" | "gemini" | "perplexity" | "claude";

export type Source = { site: string; domain: string; title: string; text: string; brand?: boolean; color?: string };
/** text, brand mention, bold text, or a citation of sources[cite] (with "+n" more) */
export type Seg = string | { mark: string } | { b: string } | { cite: number; more?: number };
export type Block = { kind: "p" | "h" | "li"; seg: Seg[] };

type Token = { w: string; mark?: boolean; b?: boolean } | { cite: number; more?: number };

const tokenize = (seg: Seg[]): Token[] =>
  seg.flatMap((s): Token[] => {
    if (typeof s === "string") return s.split(" ").filter(Boolean).map((w) => ({ w }));
    if ("mark" in s) return s.mark.split(" ").map((w) => ({ w, mark: true }));
    if ("b" in s) return s.b.split(" ").map((w) => ({ w, b: true }));
    return [s];
  });

export const countWords = (blocks: Block[]) => blocks.reduce((n, b) => n + tokenize(b.seg).length, 0);

export const plainText = (blocks: Block[]) =>
  blocks
    .map((b) =>
      b.seg
        .map((s) => (typeof s === "string" ? s : "mark" in s ? s.mark : "b" in s ? s.b : ""))
        .filter(Boolean)
        .join(" ")
        .replace(/ ([,.])/g, "$1"),
    )
    .join(" ");

/** A site's icon: ours is brand blue, the rest are quiet coloured discs. */
export function Favicon({ source, className }: { source: Source; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("grid size-5 shrink-0 place-items-center rounded-full font-sans text-[12px] leading-none font-semibold text-white", className)}
      style={{ background: source.brand ? "#1F5FA6" : (source.color ?? "#64748B") }}
    >
      {source.site[0]}
    </span>
  );
}

const CITE: Record<PlatformKey, string> = {
  google: "rounded-full bg-[#E8EAED] pr-2 pl-0.5 text-[#474747]",
  chatgpt: "rounded-full bg-[#F1F1F1] pr-2 pl-0.5 text-[#5D5D5D]",
  gemini: "rounded-full bg-[#E9EEF6] pr-2 pl-1.5 text-[#444746]",
  perplexity: "rounded-[6px] bg-[#E9E7E0] px-1.5 font-mono tracking-[-0.02em] text-[#5C5950]",
  claude: "rounded-full bg-[#EFEDE5] px-2 font-sans text-[#5E5C55]",
};

function Cite({ platform, source, more }: { platform: PlatformKey; source: Source; more?: number }) {
  const name = platform === "perplexity" ? source.domain.split(".")[0] : source.site;
  return (
    <span
      className={cn(
        "mx-0.5 inline-flex h-[22px] items-center gap-1 align-[0.08em] text-[12px] leading-none font-medium whitespace-nowrap",
        CITE[platform],
        // our citation, filled so it stands out of the answer
        source.brand && "bg-[#1F5FA6] text-white ring-2 ring-[#1F5FA6]/20",
      )}
    >
      {platform === "gemini" && <Link2 size={13} aria-hidden />}
      {(platform === "chatgpt" || platform === "google") && (
        <Favicon source={source} className={cn("size-[18px]", source.brand && "bg-white! text-[#1F5FA6]")} />
      )}
      {name}
      {more ? <span className={source.brand ? "text-white/80" : "opacity-70"}>+{more}</span> : null}
    </span>
  );
}

/** Highlighter behind the brand name; it sweeps in from the left as the name is written. */
const MARK: CSSProperties = {
  backgroundImage: "linear-gradient(#A7E3F2, #A7E3F2)",
  backgroundRepeat: "no-repeat",
  animation: "mark-sweep 0.7s cubic-bezier(0.16, 1, 0.3, 1) both",
};

function Stream({ tokens, platform, sources }: { tokens: Token[]; platform: PlatformKey; sources: Source[] }) {
  const out: ReactNode[] = [];
  for (let i = 0; i < tokens.length; ) {
    const t = tokens[i];
    if ("cite" in t) {
      out.push(" ", <Cite key={i} platform={platform} source={sources[t.cite]} more={t.more} />);
      i++;
      continue;
    }
    if (t.mark || t.b) {
      // consecutive highlighted (or bold) words are one run
      const from = i;
      const run: string[] = [];
      for (; i < tokens.length; i++) {
        const n = tokens[i];
        if ("cite" in n || n.mark !== t.mark || n.b !== t.b) break;
        run.push(n.w);
      }
      out.push(
        " ",
        t.mark ? (
          <mark key={from} className="rounded-[5px] bg-transparent px-1 py-0.5 font-semibold text-[#0B1220]" style={MARK}>
            {run.join(" ")}
          </mark>
        ) : (
          <strong key={from} className="font-semibold">
            {run.join(" ")}
          </strong>
        ),
      );
      continue;
    }
    // punctuation that starts a segment hugs the word before it
    out.push(/^[,.]/.test(t.w) ? t.w : ` ${t.w}`);
    i++;
  }
  return <>{out}</>;
}

/** The blocks written so far. `lead` is the platform's own treatment of the first paragraph. */
export function Answer({
  blocks,
  shown,
  platform,
  sources,
  className,
  headClass,
  leadClass,
  brief,
}: {
  blocks: Block[];
  shown: number;
  platform: PlatformKey;
  sources: Source[];
  className?: string;
  headClass?: string;
  leadClass?: string;
  /** narrow windows show the first paragraph only, so the brand, its citation and its link fit one screen */
  brief?: boolean;
}) {
  const rows = blocks.map((b, i) => ({ b, tokens: tokenize(b.seg), start: countWords(blocks.slice(0, i)) }));
  return (
    <div className={className}>
      {rows.map(({ b, tokens, start }, i) => {
        if (shown <= start) return null;
        const body = <Stream tokens={tokens.slice(0, shown - start)} platform={platform} sources={sources} />;
        if (b.kind === "h")
          return (
            <p key={i} className={cn("mt-3.5 font-semibold", brief && "hidden @[46rem]:block", headClass)}>
              {body}
            </p>
          );
        if (b.kind === "li")
          return (
            <div key={i} className={cn("mt-1.5 gap-3 pl-2", brief ? "hidden @[46rem]:flex" : "flex")}>
              <span aria-hidden className="mt-[0.65em] size-[5px] shrink-0 rounded-full bg-current" />
              <p className="min-w-0">{body}</p>
            </div>
          );
        return (
          <p key={i} className={i ? "mt-2.5" : undefined}>
            {i === 0 && leadClass ? <span className={leadClass}>{body}</span> : body}
          </p>
        );
      })}
    </div>
  );
}
