"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Magnetic } from "./magnetic";
import { SmartLink } from "./smart-link";

type Variant =
  | "primary" // logo blue
  | "dark" // ink
  | "light" // white, for dark backgrounds
  | "outline" // ink outline on light backgrounds
  | "outline-light" // white outline on dark backgrounds
  // v1 names kept as aliases until every v1 section is replaced
  | "signal"
  | "ghost"
  | "ink"
  | "cobalt";

const alias: Record<Variant, Exclude<Variant, "signal" | "ghost" | "ink" | "cobalt">> = {
  primary: "primary",
  dark: "dark",
  light: "light",
  outline: "outline",
  "outline-light": "outline-light",
  signal: "primary",
  ghost: "outline-light",
  ink: "dark",
  cobalt: "primary",
};

const variants = {
  primary: "bg-brand text-white",
  dark: "bg-ink text-on-ink",
  light: "bg-surface text-ink",
  outline: "border border-ink/20 text-ink",
  "outline-light": "border border-white/35 text-white",
} as const;

// The fill that wipes up on hover, and the label colour while it shows.
// Colours are set with hover:/focus-visible: on the button itself, so the
// label always contrasts with the fill behind it.
const fills = {
  primary: "bg-ink",
  dark: "bg-brand",
  light: "bg-ice",
  outline: "bg-ink",
  "outline-light": "bg-surface",
} as const;

const hoverText = {
  primary: "hover:text-on-ink focus-visible:text-on-ink",
  dark: "hover:text-white focus-visible:text-white",
  light: "hover:text-ink focus-visible:text-ink",
  outline: "hover:text-on-ink focus-visible:text-on-ink hover:border-ink focus-visible:border-ink",
  "outline-light": "hover:text-ink focus-visible:text-ink hover:border-white focus-visible:border-white",
} as const;

/**
 * Pill button: a fill wipes up from below on hover and the label rolls to a
 * duplicate of itself. Works as <a> (href) or <button>.
 */
export function Button({
  children,
  variant = "primary",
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
  const Tag = (props.href ? SmartLink : "button") as "a";
  const inner = (
    <Tag
      {...(props as ComponentProps<"a">)}
      className={cn(
        "group relative isolate inline-flex items-center gap-3 overflow-hidden rounded-full px-6 py-3.5 text-[15px] font-medium transition-colors duration-500",
        variants[alias[variant]],
        hoverText[alias[variant]],
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 -z-10 translate-y-[101%] rounded-[inherit] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0",
          fills[alias[variant]],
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
