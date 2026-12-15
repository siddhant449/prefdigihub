"use client";

import { Plus } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import { pad2 } from "./parts";

export type PhoneListItem = { label: string; title?: string; text?: string; covers?: string[] };

/**
 * Phones only: a long list of services as names that open in place, one at a
 * time (the first starts open), so ten services read in one screen instead of
 * three or four. From md up each page shows its own layout of the same list.
 */
export function PhoneList({ items, onAsk, className }: { items: PhoneListItem[]; onAsk?: () => void; className?: string }) {
  const [open, setOpen] = useState(0);
  const id = useId();
  return (
    <ul className={cn("border-b border-line md:hidden", className)}>
      {items.map((it, i) => {
        const on = open === i;
        return (
          <li key={it.label} className="border-t border-line">
            <h3>
              <button
                type="button"
                aria-expanded={on}
                aria-controls={`${id}-${i}`}
                onClick={() => setOpen(on ? -1 : i)}
                className="grid min-h-[3.25rem] w-full grid-cols-[1.75rem_1fr_auto] items-center gap-2 py-2 text-left"
              >
                <span className={cn("mono-label tabular-nums transition-colors duration-300", on ? "text-brand" : "text-slate")}>{pad2(i + 1)}</span>
                <span className={cn("font-display text-[1.1875rem] leading-[1.15] font-medium tracking-[-0.025em] transition-colors duration-300", on ? "text-brand" : "text-ink")}>
                  {it.label}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "grid size-8 place-items-center rounded-full border transition-[transform,background-color,border-color,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    on ? "rotate-45 border-brand bg-brand text-white" : "border-line text-ink",
                  )}
                >
                  <Plus size={15} />
                </span>
              </button>
            </h3>
            <div
              id={`${id}-${i}`}
              role="region"
              aria-label={it.label}
              inert={!on}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="pb-4 pl-9">
                  {it.title && <p className="text-[16px] leading-snug font-medium text-ink">{it.title}</p>}
                  {it.text && <p className={cn("text-[15px] leading-normal text-slate", it.title && "mt-1")}>{it.text}</p>}
                  {it.covers && (
                    <ul className="mt-2.5 flex flex-wrap gap-1.5">
                      {it.covers.map((c) => (
                        <li key={c} className="rounded-full border border-line bg-mist px-2.5 py-1 text-[13px] text-ink">
                          {c}
                        </li>
                      ))}
                    </ul>
                  )}
                  {onAsk && (
                    <button type="button" onClick={onAsk} className="mt-2 inline-flex min-h-10 items-center text-[15px] font-medium text-brand underline underline-offset-4">
                      Ask about this<span className="sr-only">: {it.label}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
