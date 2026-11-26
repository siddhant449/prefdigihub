"use client";

import { useEffect, useRef } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=?";

/**
 * Text that decodes itself: letters cycle through glyphs and resolve left to
 * right. Triggers on hover/focus of the closest link or button, or once when it
 * scrolls into view. Writes textContent directly (no re-renders); screen
 * readers read a stable sr-only copy.
 */
export function Scramble({
  text,
  trigger = "hover",
  duration = 520,
  className,
}: {
  text: string;
  trigger?: "hover" | "view";
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const run = () => {
      cancelAnimationFrame(raf);
      // lock the width while glyphs of other widths cycle through
      el.style.display = "inline-block";
      el.style.width = `${el.getBoundingClientRect().width}px`;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const solved = Math.floor(t * text.length);
        let out = "";
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          out += i < solved || ch === " " ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        el.textContent = out;
        if (t < 1) raf = requestAnimationFrame(step);
        else {
          el.textContent = text;
          el.style.width = "";
        }
      };
      raf = requestAnimationFrame(step);
    };

    if (trigger === "view") {
      const io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            run();
            io.disconnect();
          }
        },
        { rootMargin: "0px 0px -10% 0px" },
      );
      io.observe(el);
      return () => {
        io.disconnect();
        cancelAnimationFrame(raf);
      };
    }

    const host = el.closest("a, button") ?? el;
    host.addEventListener("pointerenter", run);
    host.addEventListener("focus", run);
    return () => {
      host.removeEventListener("pointerenter", run);
      host.removeEventListener("focus", run);
      cancelAnimationFrame(raf);
      el.textContent = text;
    };
  }, [text, trigger, duration]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden>
        {text}
      </span>
    </span>
  );
}
