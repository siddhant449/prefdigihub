"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Item = { id: string; title: string };

/** Contents of a legal page: beside the text on wide screens, a fold-out list above it on small ones. */
export function Contents({ items }: { items: Item[] }) {
  const [active, setActive] = useState(items[0].id);

  // the section crossing the upper part of the screen is the one being read
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-20% 0px -70% 0px" },
    );
    items.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [items]);

  const list = (current: boolean) => (
    <ul>
      {items.map((i) => {
        const on = current && i.id === active;
        return (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={on ? "location" : undefined}
              className={cn(
                "flex min-h-9 items-center text-[16px] leading-snug transition-colors max-lg:min-h-11 hover:text-brand focus-visible:text-brand",
                on ? "font-medium text-brand" : "text-slate",
              )}
            >
              {i.title}
            </a>
          </li>
        );
      })}
    </ul>
  );

  return (
    <nav aria-label="On this page" className="lg:sticky lg:top-28">
      <div className="max-lg:hidden">
        <p className="mb-2 text-[16px] font-medium">On this page</p>
        {list(true)}
      </div>
      <details className="group border-b border-line pb-1 lg:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-[17px] font-medium [&::-webkit-details-marker]:hidden">
          On this page
          <span aria-hidden className="text-[16px] text-brand underline decoration-current/40 underline-offset-[5px]">
            <span className="group-open:hidden">Show</span>
            <span className="hidden group-open:inline">Hide</span>
          </span>
        </summary>
        {list(false)}
      </details>
    </nav>
  );
}
