"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { SmartLink } from "@/components/ui/smart-link";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * Small kit shared by the Email and Web Development pages (both built from
 * the reference study: Hello Monday, 14islands, Rejouice, Exo Ape, Cuberto,
 * Dogstudio, Darkroom). Eases are the ones measured on those sites.
 */
export const expo = [0.16, 1, 0.3, 1] as const; // Cuberto / Lusion reveals
export const rejouice = [0.52, 0, 0, 1] as const; // Rejouice reveals and wipes
export const draw = [0.645, 0.045, 0.355, 1] as const; // Rejouice hairline draw

/** Breadcrumb row (no rule line under it), tags on the right from md. */
export function Crumbs({ title, tags, className }: { title: string; tags?: string[]; className?: string }) {
  return (
    <div className={cn("mono-label flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-slate", className)}>
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-baseline gap-2">
          <li>
            <SmartLink href="/" className="transition-colors hover:text-ink focus-visible:text-ink">
              Home
            </SmartLink>
          </li>
          <li aria-hidden>/</li>
          <li>
            <SmartLink href="/services" className="transition-colors hover:text-ink focus-visible:text-ink">
              Services
            </SmartLink>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="text-ink">
            {title}
          </li>
        </ol>
      </nav>
      {tags && <p className="hidden md:block">{tags.join("  ·  ")}</p>}
    </div>
  );
}

const RISE = { hidden: { y: "110%" }, shown: { y: "0%" } };

/**
 * Masked rise: the content slides up from below its own clip (0.28em of mask
 * padding so descenders never cut). Plays on view, or when `play` turns true.
 */
export function Mask({
  children,
  delay = 0,
  play,
  duration = 0.9,
  className,
  innerClassName,
}: {
  children: ReactNode;
  delay?: number;
  play?: boolean;
  duration?: number;
  className?: string;
  innerClassName?: string;
}) {
  const reduce = useSafeReducedMotion();
  // the trigger sits on the mask, not on the risen text: a multi-line block pushed 110% down is
  // fully clipped by its mask, and a clipped element never counts as in view (phones wrap more lines)
  const trigger =
    play === undefined
      ? { whileInView: "shown", viewport: { once: true, margin: "0px 0px -10% 0px" } }
      : { animate: play ? "shown" : undefined };
  return (
    <motion.span
      className={cn("-mx-[0.2em] block overflow-hidden px-[0.2em] pb-[0.28em] -mb-[0.28em]", className)}
      initial={reduce ? false : "hidden"}
      {...trigger}
    >
      <motion.span className={cn("block", innerClassName)} variants={RISE} transition={{ duration, ease: expo, delay }}>
        {children}
      </motion.span>
    </motion.span>
  );
}
