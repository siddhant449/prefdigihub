"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Custom cursor: a dot that tracks the pointer and a ring that trails it.
 * - over links/buttons the ring opens up and the dot hides
 * - over [data-cursor="Label"] the ring becomes a filled brand disc with the label
 * - white on [data-surface="dark"] areas, ink elsewhere
 * Fine pointers with motion allowed only; everything is transform-only.
 */
type Mode = "idle" | "link" | "label";

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<Mode>("idle");
  const [label, setLabel] = useState("");
  const [dark, setDark] = useState(false);
  const [hidden, setHidden] = useState(true);
  const [down, setDown] = useState(false);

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
    const root = document.documentElement;
    root.classList.add("has-cursor");

    const p = { x: -100, y: -100 };
    const d = { x: -100, y: -100 };
    const r = { x: -100, y: -100 };
    let raf = 0;
    let last: Element | null = null;

    const read = (t: Element | null) => {
      if (t === last) return;
      last = t;
      const labelled = t?.closest<HTMLElement>("[data-cursor]");
      const link = t?.closest("a, button, select, label, [role='tab'], [role='button']");
      // a link nested inside a labelled area keeps the plain link state
      if (labelled && !(link && link !== labelled && labelled.contains(link))) {
        setMode("label");
        setLabel(labelled.dataset.cursor ?? "");
      } else if (link) setMode("link");
      else setMode("idle");
      setDark(!!t?.closest('[data-surface="dark"]'));
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      p.x = e.clientX;
      p.y = e.clientY;
      setHidden(false);
      read(e.target as Element);
    };
    // content scrolls under a still pointer: re-read what is beneath it
    const onScroll = () => read(document.elementFromPoint(p.x, p.y));
    const onLeave = () => setHidden(true);
    const onDown = () => setDown(true);
    const onUp = () => setDown(false);

    const tick = () => {
      d.x += (p.x - d.x) * 0.55;
      d.y += (p.y - d.y) * 0.55;
      r.x += (p.x - r.x) * 0.16;
      r.y += (p.y - r.y) * 0.16;
      if (dot.current) dot.current.style.transform = `translate3d(${d.x}px, ${d.y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${r.x}px, ${r.y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [enabled]);

  if (!enabled) return null;

  const tone = dark ? "border-white bg-surface" : "border-ink bg-ink";
  return (
    <div aria-hidden className={cn("pointer-events-none fixed inset-0 z-[200] transition-opacity duration-300", hidden && "opacity-0")}>
      <div ref={ring} className="absolute top-0 left-0">
        <div
          className={cn(
            "grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border transition-[width,height,background-color,border-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
            mode === "label"
              ? "size-24 border-brand bg-brand"
              : mode === "link"
                ? cn("size-16", dark ? "border-white/70 bg-white/10" : "border-ink/50 bg-ink/[0.04]")
                : cn("size-9", dark ? "border-white/45" : "border-ink/30", "bg-transparent"),
            down && "scale-90",
          )}
        >
          <span
            className={cn(
              "text-[13px] font-semibold tracking-wide text-white transition-opacity duration-300",
              mode === "label" ? "opacity-100 delay-100" : "opacity-0",
            )}
          >
            {label}
          </span>
        </div>
      </div>
      <div ref={dot} className="absolute top-0 left-0">
        <div
          className={cn(
            "size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[opacity,background-color] duration-300",
            tone,
            mode !== "idle" && "opacity-0",
          )}
        />
      </div>
    </div>
  );
}
