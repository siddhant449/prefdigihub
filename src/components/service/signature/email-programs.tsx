"use client";

import { motion, useInView } from "motion/react";
import { Mail } from "lucide-react";
import { useRef } from "react";
import type { ServicePage } from "@/lib/service-pages";
import { ChapterHead } from "@/components/ui/chapter-head";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { cn } from "@/lib/utils";
import { Heading, Rise, pad2 } from "../parts";
import { Glow } from "@/components/ui/atmosphere";

/**
 * Email signature: the lifecycle programs as lanes. Each lane is one program,
 * started by something the customer does; a message travels along its three
 * steps, lanes offset in time like a quiet departures board. Static (full
 * lane, no traveling message) on phones, touch and reduced motion.
 * `signature.tokens[i]` = "Trigger > Step > Step" for `signature.items[i]`.
 */
export function EmailProgramsSignature({ page }: { page: ServicePage }) {
  const sig = page.signature;
  const lanes = useRef<HTMLOListElement>(null);
  const inView = useInView(lanes, { margin: "-10% 0px -10% 0px" });
  const calm = useCalmMotion();
  const live = inView && !calm;

  return (
    <section className="relative overflow-clip bg-mist py-[clamp(4.5rem,13svh,8.5rem)] text-ink">
      <Glow tone="brand" className="top-[30%] -right-[24vw] size-[58vw]" />
      <div className="relative container-x">
        <ChapterHead index="03" label={sig.label} note={`${sig.items.length} programs`} />

        <div className="mt-[clamp(2rem,6svh,4rem)] grid gap-6 lg:grid-cols-12 lg:items-end">
          <Heading lines={sig.lines} className="lg:col-span-7" />
          <Rise delay={0.2} className="lg:col-span-4 lg:col-start-9">
            <p className="max-w-[26rem] text-[17px] leading-relaxed text-slate">{sig.body}</p>
          </Rise>
        </div>

        <ol ref={lanes} className="mt-[clamp(3rem,9svh,5.5rem)]">
          {sig.items.map((it, i) => {
            const steps = (sig.tokens?.[i] ?? "").split(">").map((s) => s.trim()).filter(Boolean);
            return (
              <li key={it.title} className="grid gap-6 border-t border-line py-[clamp(1.5rem,4svh,2.25rem)] last:border-b lg:grid-cols-12 lg:items-center lg:gap-10">
                <Rise delay={0.05 * i} className="lg:col-span-4">
                  <span className="mono-label text-brand">{pad2(i + 1)}</span>
                  <h3 className="mt-2 font-display text-[clamp(1.5rem,2.2vw,2.1rem)] leading-[1.08] font-medium tracking-[-0.03em]">
                    {it.title}
                  </h3>
                  <p className="mt-2 max-w-[24rem] text-[15px] leading-relaxed text-slate">{it.text}</p>
                </Rise>
                {steps.length > 1 && <Lane steps={steps} live={live} delay={i * 0.7} />}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/** One program: trigger, then two steps on a hairline; a message travels it. */
function Lane({ steps, live, delay }: { steps: string[]; live: boolean; delay: number }) {
  const last = steps.length - 1;
  const loop = { duration: 3.4, times: [0, 0.78, 1], repeat: Infinity, repeatDelay: 1.8, delay, ease: [0.65, 0, 0.35, 1] as const };

  return (
    <div className="lg:col-span-7 lg:col-start-6">
      <div aria-hidden className="relative h-[24px]">
        <span className="absolute top-1/2 right-0 left-0 h-px bg-line" />
        {live ? (
          <motion.span
            className="absolute top-1/2 right-0 left-0 h-px origin-left bg-brand"
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: [0, 1, 1], opacity: [1, 1, 0] }}
            transition={loop}
          />
        ) : (
          <span className="absolute top-1/2 right-0 left-0 h-px bg-brand/50" />
        )}

        {steps.map((s, k) => (
          <span
            key={s}
            className={cn(
              "absolute top-1/2 size-[11px] -translate-y-1/2 rounded-full border bg-mist",
              k === 0 ? "left-0 border-brand" : k === last ? "right-0 border-brand bg-brand" : "left-1/2 -translate-x-1/2 border-brand",
            )}
          />
        ))}

        {live && (
          <span className="absolute inset-y-0 right-[24px] left-0">
            <motion.span
              className="absolute top-0 grid size-[24px] place-items-center rounded-full bg-brand text-white shadow-[0_6px_16px_-6px_rgba(31,95,166,0.6)]"
              initial={{ left: "0%", opacity: 0 }}
              animate={{ left: ["0%", "100%", "100%"], opacity: [1, 1, 0] }}
              transition={loop}
            >
              <Mail size={12} strokeWidth={2.2} />
            </motion.span>
          </span>
        )}
      </div>

      <ol className="mt-3 grid grid-cols-3 gap-3">
        {steps.map((s, k) => (
          <li
            key={s}
            className={cn(
              k === 0 ? "text-left" : k === last ? "text-right" : "text-center",
              k === 0 ? "mono-label text-slate" : "font-display text-[clamp(1rem,1.3vw,1.2rem)] font-medium tracking-[-0.01em] text-ink",
            )}
          >
            {k === 0 && <span className="sr-only">Trigger: </span>}
            {s}
          </li>
        ))}
      </ol>
    </div>
  );
}
