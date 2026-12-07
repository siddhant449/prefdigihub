"use client";

import { SmartLink } from "@/components/ui/smart-link";
import { cn } from "@/lib/utils";

/** Breadcrumb and discipline tags for a service hero. No rule, no strokes. */
export function Crumbs({ title, tags, dark }: { title: string; tags?: string[]; dark?: boolean }) {
  const link = cn("transition-colors duration-300", dark ? "hover:text-white focus-visible:text-white" : "hover:text-ink focus-visible:text-ink");
  return (
    <div className={cn("mono-label flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2", dark ? "text-white/70" : "text-slate")}>
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-baseline gap-2">
          <li>
            <SmartLink href="/" className={link}>
              Home
            </SmartLink>
          </li>
          <li aria-hidden>/</li>
          <li>
            <SmartLink href="/services" className={link}>
              Services
            </SmartLink>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page" className={dark ? "text-white" : "text-ink"}>
            {title}
          </li>
        </ol>
      </nav>
      {tags && <p className="hidden md:block">{tags.join("  ·  ")}</p>}
    </div>
  );
}
