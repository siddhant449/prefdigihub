"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Cursor accent. The native pointer always stays visible (precise clicks);
 * nothing trails it. Over [data-cursor="Label"] areas only, a small label pill
 * appears beside the pointer (never on top of what you point at).
 * - the ring hides over links/buttons/inputs and anywhere in the navbar,
 *   where the element's own hover state is the feedback
 * - white on [data-surface="dark"] areas, ink elsewhere
 * Fine pointers with motion allowed only; transform-only.
 */
type Mode = "idle" | "hidden" | "label";

export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<Mode>("idle");
  const [label, setLabel] = useState("");
  const [dark, setDark] = useState(false);
  const [away, setAway] = useState(true);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setEnabled(fine.matches && !reduce.matches);
    sync();
    fine.addEventListener("change", sync);
    reduce.addEventListener("change", sync);
    return () => {
      fine.removeEventListener("change", sync);
      reduce.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const p = { x: -100, y: -100 };
    const r = { x: -100, y: -100 };
    let raf = 0;
    let scrollRaf = 0;
    let onPage = false;
    let last: Element | null = null;

    const read = (t: Element | null) => {
      if (t === last) return;
      last = t;
      const labelled = t?.closest<HTMLElement>("[data-cursor]");
      const interactive = t?.closest("a, button, select, input, textarea, label, [role='button'], [role='slider']");
      const inHeader = t?.closest("header");
      // a link inside a labelled area keeps the plain pointer
      if (labelled && !inHeader && !(interactive && interactive !== labelled && labelled.contains(interactive))) {
        setMode("label");
        setLabel(labelled.dataset.cursor ?? "");
      } else if (interactive || inHeader) setMode("hidden");
      else setMode("idle");
      setDark(!!t?.closest('[data-surface="dark"]'));
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      p.x = e.clientX;
      p.y = e.clientY;
      onPage = true;
      setAway(false);
      read(e.target as Element);
      if (!raf) raf = requestAnimationFrame(tick);
    };
    // what is under a resting pointer changes as the page scrolls: look once per
    // frame (not per scroll event), and only while the pointer is on the page
    const onScroll = () => {
      if (!onPage || scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        read(document.elementFromPoint(p.x, p.y));
      });
    };
    const onLeave = () => {
      onPage = false;
      setAway(true);
    };

    // eases toward the pointer, then rests until it moves again
    const tick = () => {
      r.x += (p.x - r.x) * 0.2;
      r.y += (p.y - r.y) * 0.2;
      if (ring.current) ring.current.style.transform = `translate3d(${r.x}px, ${r.y}px, 0)`;
      raf = Math.abs(p.x - r.x) + Math.abs(p.y - r.y) > 0.1 ? requestAnimationFrame(tick) : 0;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(scrollRaf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none fixed inset-0 z-[200] transition-opacity duration-300",
        (away || mode !== "label") && "opacity-0",
      )}
    >
      <div ref={ring} className="absolute top-0 left-0">
        {mode === "label" ? (
          // label pill sits beside the pointer, never over the content
          <span className="mt-5 ml-5 inline-flex items-center rounded-full bg-brand px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap text-white shadow-[0_10px_24px_-12px_rgba(6,22,63,0.6)]">
            {label}
          </span>
        ) : (
          <div
            className={cn(
              "size-8 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-colors duration-300",
              dark ? "border-white/45" : "border-ink/25",
            )}
          />
        )}
      </div>
    </div>
  );
}
