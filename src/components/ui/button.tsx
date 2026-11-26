"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Magnetic } from "./magnetic";

type Variant = "signal" | "ghost" | "ink" | "cobalt";

const variants: Record<Variant, string> = {
  signal: "bg-signal text-ink",
  ghost: "border border-white/20 text-white hover:border-white/60",
  ink: "bg-ink text-white",
  cobalt: "bg-cobalt text-white",
};

const fills: Record<Variant, string> = {
  signal: "bg-white",
  ghost: "bg-white",
  ink: "bg-cobalt",
  cobalt: "bg-signal",
};

// Text colour while the fill is showing. Applied with `hover:` / `focus-visible:`
// on the button itself (not `group-hover:`, which only reaches descendants),
// so the label always contrasts with the fill that slides in behind it.
const hoverText: Record<Variant, string> = {
  signal: "hover:text-ink focus-visible:text-ink",
  ghost: "hover:text-ink focus-visible:text-ink hover:border-white focus-visible:border-white",
  ink: "hover:text-white focus-visible:text-white",
  cobalt: "hover:text-ink focus-visible:text-ink",
};

/**
 * Pill button: a fill wipes up from below on hover and the label rolls to a
 * duplicate of itself. Works as <a> (href) or <button>.
 */
export function Button({
  children,
  variant = "signal",
  className,
  icon,
  magnetic = true,
  ...props
}: {
  children: ReactNode;
  variant?: Variant;
  icon?: ReactNode;
  magnetic?: boolean;
} & (ComponentProps<"a"> & ComponentProps<"button">)) {
  const Tag = (props.href ? "a" : "button") as "a";
  const inner = (
    <Tag
      {...(props as ComponentProps<"a">)}
      className={cn(
        "group relative isolate inline-flex items-center gap-3 overflow-hidden rounded-full px-6 py-3.5 text-[15px] font-medium transition-colors duration-500",
        variants[variant],
        hoverText[variant],
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 -z-10 translate-y-[101%] rounded-[inherit] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0",
          fills[variant],
        )}
      />
      <span className="relative block overflow-hidden">
        <span className="block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full">
          {children}
        </span>
        <span
          aria-hidden
          className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0"
        >
          {children}
        </span>
      </span>
      {icon && (
        <span className="relative grid size-6 place-items-center transition-transform duration-500 group-hover:rotate-[-45deg]">
          {icon}
        </span>
      )}
    </Tag>
  );
  return magnetic ? <Magnetic strength={0.25}>{inner}</Magnetic> : inner;
}
