"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { clients } from "@/lib/content";
import { SectionHead } from "@/components/ui/section-head";
import { dur, ease, inViewMargin } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * v3 client list (Bulletproof "giant hover-reveal list", decoded in
 * docs/v3-language.md): each client is a huge row in quiet slate; hovering or
 * focusing a row brings it to ink, slides it over, and a white card with the
 * client's colour logo follows the pointer, leaning with its speed.
 * Touch: no floating card; the logo shows inline at the end of the row.
 */
const SECTOR: Record<string, string> = {
  "ABC Cargo & Courier": "Logistics",
  Tesse: "Sanitaryware",
  "Preferred Tax Consultancy": "Tax advisory",
  "Papa John's": "Restaurants",
  "Fame Dental": "Dental care",
};

export function Clients() {
  const reduce = useSafeReducedMotion();
  const list = useRef<HTMLUListElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);

  // pointer-following card (lerped, leans with horizontal speed)
  useEffect(() => {
    const el = list.current;
    if (!el || reduce || !window.matchMedia("(pointer: fine)").matches) return;
    const target = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let raf = 0;
    let started = false;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      target.x = e.clientX - r.left;
      target.y = e.clientY - r.top;
      if (!started) {
        pos.x = target.x;
        pos.y = target.y;
        started = true;
      }
    };
    const tick = () => {
      const dx = target.x - pos.x;
      pos.x += dx * 0.12;
      pos.y += (target.y - pos.y) * 0.12;
      const lean = Math.max(-12, Math.min(12, dx * 0.08));
      if (card.current) {
        card.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) rotate(${lean}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // scrolling moves the list under a still pointer and fires no pointer
    // events: re-read what is under the pointer, move the card with it, and
    // close it once the pointer is no longer over a row
    const last = { x: -1, y: -1 };
    const onWindowMove = (e: PointerEvent) => {
      last.x = e.clientX;
      last.y = e.clientY;
    };
    const onScroll = () => {
      if (last.x < 0 || el.contains(document.activeElement)) return;
      const r = el.getBoundingClientRect();
      target.x = last.x - r.left;
      target.y = last.y - r.top;
      const row = document.elementFromPoint(last.x, last.y)?.closest<HTMLElement>("[data-row]");
      setActive(row && el.contains(row) ? Number(row.dataset.row) : null);
    };
    el.addEventListener("pointermove", onMove);
    window.addEventListener("pointermove", onWindowMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointermove", onWindowMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, [reduce]);

  const shown = active !== null ? clients[active] : null;

  return (
    <section aria-label="Clients" className="relative bg-mist pt-[clamp(3rem,9svh,6rem)] pb-[clamp(2rem,6svh,4rem)] text-ink">
      <div className="container-x">
        <SectionHead label="Trusted by growing businesses" note={`${clients.length} brands, many sectors`} />

        <ul ref={list} className="relative" onPointerLeave={() => setActive(null)}>
          {clients.map((c, i) => {
            const on = active === i;
            return (
              <motion.li
                key={c.name}
                className="border-b border-line"
                initial={reduce ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: inViewMargin }}
                transition={{ duration: dur.lg, ease: ease.out, delay: i * 0.08 }}
              >
                <div
                  tabIndex={0}
                  data-row={i}
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className={cn(
                    "grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-[clamp(0.75rem,2svh,1.4rem)] outline-none sm:grid-cols-[3.5rem_1fr_12rem_auto]",
                    "focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4 focus-visible:ring-offset-mist",
                  )}
                >
                  <span className="mono-label text-slate">{String(i + 1).padStart(2, "0")}</span>
                  <span
                    className={cn(
                      "font-display text-[clamp(1.9rem,4.6vw,5.5rem)] leading-[1] font-medium tracking-[-0.045em] transition-[color,transform] duration-[800ms] ease-[cubic-bezier(0.19,1,0.22,1)]",
                      on ? "translate-x-4 text-ink" : active === null ? "text-ink" : "text-slate/70",
                    )}
                  >
                    {c.name}
                  </span>
                  <span className="mono-label hidden text-slate sm:block">{SECTOR[c.name] ?? "Client"}</span>
                  <span className="flex items-center gap-3">
                    {/* touch devices: inline logo instead of the floating card */}
                    <span className="keep-light relative isolate hidden h-8 w-16 items-center justify-center rounded-md bg-mist max-lg:flex [@media(pointer:coarse)]:flex">
                      <Image src={c.src} alt="" width={c.w} height={c.h} sizes="64px" className="max-h-8 w-auto object-contain mix-blend-multiply" />
                    </span>
                    <span
                      aria-hidden
                      className={cn(
                        "grid size-10 place-items-center rounded-full border transition-[background-color,border-color,color,transform] duration-500",
                        on ? "rotate-45 border-ink bg-ink text-on-ink" : "border-line text-slate",
                      )}
                    >
                      <ArrowUpRight size={17} />
                    </span>
                  </span>
                </div>
              </motion.li>
            );
          })}

          {/* floating logo card (fine pointers) */}
          {!reduce && (
            <div
              ref={card}
              aria-hidden
              className="pointer-events-none absolute top-0 left-0 z-10 hidden [@media(pointer:fine)]:lg:block"
            >
              <div
                className={cn(
                  "keep-light grid h-[clamp(9rem,13vw,12rem)] w-[clamp(13rem,19vw,17rem)] place-items-center rounded-[22px] bg-surface p-6 shadow-[0_30px_60px_-25px_rgba(11,18,32,0.35)] transition-[opacity,scale] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]",
                  shown ? "scale-100 opacity-100" : "scale-75 opacity-0",
                )}
              >
                {clients.map((c, i) => (
                  <Image
                    key={c.name}
                    src={c.src}
                    alt=""
                    width={c.w}
                    height={c.h}
                    sizes="240px"
                    className={cn(
                      "col-start-1 row-start-1 max-h-[70%] w-auto max-w-[85%] object-contain transition-opacity duration-300",
                      active === i ? "opacity-100" : "opacity-0",
                    )}
                  />
                ))}
              </div>
            </div>
          )}
        </ul>
      </div>
    </section>
  );
}
