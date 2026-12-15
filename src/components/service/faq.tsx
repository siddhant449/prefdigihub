"use client";

import { Plus } from "lucide-react";
import { useId, useState } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { contact } from "@/lib/content";
import { RollLink } from "@/components/ui/text/roll-link";
import { cn } from "@/lib/utils";
import { Glow } from "@/components/ui/atmosphere";
import { Heading, Rise, pad2 } from "./parts";

/**
 * FAQ (all service pages): opens with the heading alone at display size and a
 * human contact set small at its foot, then a full-width numbered accordion
 * (Hello Monday / Cuberto). Questions are large, numbered in serif; an answer
 * opens with grid rows 0fr to 1fr (0.5s, .16,1,.3,1), its "+" turns 45deg,
 * and the other questions step back to 55% while one is open.
 */
export function ServiceFaq({ page, title }: { page: ServicePage; title: string }) {
  const [open, setOpen] = useState(-1);
  const any = open !== -1;
  return (
    <section
      aria-label={`${title} questions`}
      className="relative overflow-hidden bg-surface pt-[clamp(4.5rem,13svh,8.5rem)] max-md:pt-12 pb-[clamp(3rem,8svh,5rem)] max-md:pb-9 text-ink"
    >
      <Glow tone="ice" className="-top-[16vw] -right-[14vw] size-[52vw]" />
      <div className="relative container-x">
        <div className="grid gap-8 max-md:gap-6 lg:grid-cols-12 lg:items-end">
          <Heading
            lines={["Clear answers", "before you *start*"]}
            className="text-[clamp(2.75rem,min(7.2vw,12svh),7.75rem)] max-md:text-[2.25rem] leading-[0.95] tracking-[-0.05em] lg:col-span-8"
          />
          <Rise delay={0.15} className="lg:col-span-4 lg:justify-self-end">
            <p className="max-w-[20rem] text-[16px] leading-relaxed text-slate">Something else on your mind? Talk to a person, not a form.</p>
            <p className="mt-3 flex flex-col items-start gap-1 text-[16px] font-medium">
              <RollLink href={contact.phoneHref} className="text-ink">
                {contact.phone}
              </RollLink>
              <RollLink href={contact.emailHref} className="text-ink">
                {contact.email}
              </RollLink>
            </p>
          </Rise>
        </div>

        <ul className="mt-[clamp(2.5rem,8svh,5rem)] max-md:mt-7 border-b border-line">
          {page.faqs.map((f, i) => (
            <FaqItem
              key={f.q}
              n={i + 1}
              q={f.q}
              a={f.a}
              open={open === i}
              dim={any && open !== i}
              onToggle={() => setOpen((o) => (o === i ? -1 : i))}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}

function FaqItem({
  n,
  q,
  a,
  open,
  dim,
  onToggle,
}: {
  n: number;
  q: string;
  a: string;
  open: boolean;
  dim: boolean;
  onToggle: () => void;
}) {
  const id = useId();
  return (
    <li
      className={cn(
        "border-t border-line transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:opacity-100 focus-within:opacity-100",
        dim ? "opacity-55" : "opacity-100",
      )}
    >
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
          className="group grid w-full grid-cols-[clamp(2.75rem,5vw,5rem)_1fr_auto] items-baseline gap-x-[clamp(0.75rem,2vw,2rem)] py-[clamp(1.25rem,3.2svh,2rem)] max-md:grid-cols-[2rem_1fr_auto] max-md:items-center max-md:gap-x-2 max-md:py-3 text-left"
        >
          <span className="em-serif text-[clamp(1.75rem,2.6vw,2.6rem)] max-md:text-[1.35rem] leading-none text-brand">{pad2(n)}</span>
          <span className="font-display text-[clamp(1.5rem,2.3vw,2.35rem)] max-md:text-[1.125rem] max-md:tracking-[-0.02em] leading-[1.12] max-md:leading-tight font-medium tracking-[-0.035em] transition-colors duration-300 group-hover:text-brand group-focus-visible:text-brand">
            {q}
          </span>
          <span
            aria-hidden
            className={cn(
              "grid size-11 translate-y-[0.15em] max-md:size-8 max-md:translate-y-0 max-md:self-center place-items-center self-start rounded-full border transition-[transform,background-color,border-color,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
              open ? "rotate-45 border-ink bg-ink text-on-ink" : "border-line text-ink group-hover:border-ink",
            )}
          >
            <Plus size={18} />
          </span>
        </button>
      </h3>
      <div
        id={id}
        role="region"
        aria-label={q}
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <p className="max-w-[48rem] pb-[clamp(1.5rem,4svh,2.25rem)] pl-[calc(clamp(2.75rem,5vw,5rem)+clamp(0.75rem,2vw,2rem))] max-md:pb-4 max-md:pl-10 text-[17px] leading-relaxed max-md:text-[16px] text-slate sm:pr-14">
            {a}
          </p>
        </div>
      </div>
    </li>
  );
}
