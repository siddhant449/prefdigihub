import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SmartLink } from "@/components/ui/smart-link";

/**
 * Text that rolls to a copy of itself on hover/focus (CSS only, no JS).
 * The roll is driven by :hover / :focus-visible on the link itself, so the
 * label is always legible (never relies on group-hover of its own element).
 */
export function RollLink({
  children,
  className,
  ...props
}: { children: ReactNode } & ComponentProps<"a">) {
  return (
    <SmartLink
      {...props}
      className={cn(
        "relative inline-flex overflow-hidden align-top",
        "[&:hover>span:first-child]:-translate-y-full [&:hover>span:last-child]:translate-y-0",
        "[&:focus-visible>span:first-child]:-translate-y-full [&:focus-visible>span:last-child]:translate-y-0",
        className,
      )}
    >
      <span className="block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]">{children}</span>
      <span
        aria-hidden
        className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
      >
        {children}
      </span>
    </SmartLink>
  );
}
