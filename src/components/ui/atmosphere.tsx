"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { useCalmMotion } from "@/components/ui/use-calm-motion";

/**
 * Atmosphere kit for the inner pages, so light surfaces never read as flat
 * paper. Three layers, all baked (no CSS filters, no blend modes):
 *  - Grain: a fixed film grain over the whole page (a tiled PNG).
 *  - Glow: a large soft colour field (radial gradient) that drifts against
 *    the scroll and breathes slowly; place 1 or 2 per section, partly off
 *    the edge, inside a section that clips (overflow-hidden or clip).
 *  - Columns: faint vertical hairlines on the layout grid, fading out at the
 *    top and bottom, for structure behind type-led sections.
 * Every layer is aria-hidden and pointer-events-none.
 */

export function Grain() {
  // the home page has its own finish; grain belongs to the inner pages
  if (usePathname() === "/") return null;
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[70] bg-[url(/textures/grain.png)] bg-[length:140px] opacity-[0.28] night:bg-[url(/textures/grain-night.png)] night:opacity-[0.3]"
    />
  );
}

const tones = {
  /** logo blue: the default */
  brand: "rgba(31,95,166,0.20)",
  /** pale cyan, airy */
  ice: "rgba(167,227,242,0.55)",
  teal: "rgba(59,156,187,0.24)",
  /** for navy surfaces */
  deep: "rgba(59,156,187,0.30)",
} as const;

const nightTones: Record<keyof typeof tones, string> = {
  brand: "rgba(31,95,166,0.34)",
  ice: "rgba(59,156,187,0.22)",
  teal: "rgba(59,156,187,0.26)",
  deep: "rgba(59,156,187,0.30)",
};

export function Glow({
  className,
  tone = "brand",
  drift = 90,
  breathe = true,
}: {
  /** position and size, e.g. "-right-[20vw] -top-[10vw] size-[60vw]" */
  className?: string;
  tone?: keyof typeof tones;
  /** px the field travels against the scroll while its section passes */
  drift?: number;
  breathe?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const calm = useCalmMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-drift, drift]);
  return (
    <motion.div
      ref={ref}
      aria-hidden
      style={{
        y: calm ? 0 : y,
        ["--glow" as string]: tones[tone],
        ["--glow-night" as string]: nightTones[tone],
      }}
      className={cn("pointer-events-none absolute rounded-full", className)}
    >
      <div
        className={cn(
          "size-full rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)] night:bg-[radial-gradient(closest-side,var(--glow-night),transparent)]",
          breathe && !calm && "animate-[glow-breathe_14s_ease-in-out_infinite]",
        )}
      />
    </motion.div>
  );
}

export function Columns({ className, count = 12 }: { className?: string; count?: 4 | 6 | 12 }) {
  return (
    <div
      aria-hidden
      className={cn(
        "container-x pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]",
        className,
      )}
    >
      <div
        className="grid h-full grid-cols-4 border-x border-line/70 md:[grid-template-columns:repeat(var(--cols),minmax(0,1fr))]"
        style={{ ["--cols" as string]: count }}
      >
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className={cn("border-line/70", i > 0 && "border-l", i >= 4 && "hidden md:block")} />
        ))}
      </div>
    </div>
  );
}
