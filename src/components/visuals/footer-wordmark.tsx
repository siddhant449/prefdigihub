"use client";

import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { easeOutExpo } from "@/lib/utils";

const WORD = "prefdigihub";

/**
 * Edge-to-edge wordmark drawn as ONE SVG <text>, reused for every layer via
 * <use>, so the base and the lit gradient share identical geometry (no seams,
 * no stroke artefacts from overlapping glyph contours). The viewBox is fitted
 * to the measured text bounds so it spans the full width at any size.
 * A soft radial mask follows the pointer (and drifts when idle).
 */
export function FooterWordmark() {
  const uid = useId().replace(/:/g, "");
  const wrap = useRef<HTMLDivElement>(null);
  const textRef = useRef<SVGTextElement>(null);
  // Start from the real measured bounds of "prefdigihub" in Panchang 800 at 100px,
  // so the footer has its final height from the first paint (no late growth).
  const [box, setBox] = useState({ x: 0, y: -96.8, w: 811.4, h: 122.8 });
  const inView = useInView(wrap, { once: true, margin: "0px 0px -5% 0px" });
  // The idle drift (and the mask repaint it causes) only runs while the wordmark is near the screen.
  const live = useInView(wrap, { margin: "100px" });
  const reduce = useReducedMotion();

  useLayoutEffect(() => {
    const fit = () => {
      const t = textRef.current;
      if (!t) return;
      const b = t.getBBox();
      if (b.width > 0) setBox({ x: b.x, y: b.y, w: b.width, h: b.height });
    };
    fit();
    document.fonts?.ready.then(fit);
  }, []);

  // Pointer-follow light, in 0..1 of the box
  const hovering = useRef(false);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 110, damping: 20, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 110, damping: 20, mass: 0.6 });
  const cx = useTransform(sx, (v) => box.x + v * box.w);
  const cy = useTransform(sy, (v) => box.y + v * box.h);
  const r = box.w * 0.22;

  useAnimationFrame((t) => {
    if (!live || hovering.current || reduce) return;
    mx.set(0.5 + Math.sin(t / 2600) * 0.42);
    my.set(0.5 + Math.cos(t / 1900) * 0.3);
  });
  useEffect(() => {
    if (reduce) {
      mx.set(0.5);
      my.set(0.5);
    }
  }, [reduce, mx, my]);

  const textProps = {
    x: 0,
    y: 0,
    fontSize: 100,
    fontWeight: 800,
    letterSpacing: "-2",
    style: { fontFamily: "var(--font-display)" },
  } as const;

  return (
    <div
      ref={wrap}
      role="img"
      aria-label="Pref Digi Hub"
      className="relative w-full select-none"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const rect = e.currentTarget.getBoundingClientRect();
        hovering.current = true;
        mx.set((e.clientX - rect.left) / rect.width);
        my.set((e.clientY - rect.top) / rect.height);
      }}
      onPointerLeave={() => (hovering.current = false)}
    >
      <svg
        viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
        className="block h-auto w-full overflow-visible"
        aria-hidden
      >
        <defs>
          <text id={`${uid}-w`} {...textProps}>
            {WORD}
          </text>
          <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="1" y2="0.2">
            <stop offset="0.05" stopColor="#2B2BFF" />
            <stop offset="0.35" stopColor="#4D4DFF" />
            <stop offset="0.62" stopColor="#B9B8FF" />
            <stop offset="0.92" stopColor="#FFE94A" />
          </linearGradient>
          <radialGradient id={`${uid}-r`}>
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.45" stopColor="#fff" stopOpacity="0.85" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id={`${uid}-m`} maskUnits="userSpaceOnUse" x={box.x - 50} y={box.y - 50} width={box.w + 100} height={box.h + 100}>
            <motion.circle cx={cx} cy={cy} r={r} fill={`url(#${uid}-r)`} />
          </mask>
          <clipPath id={`${uid}-c`}>
            <rect x={box.x - 20} y={box.y - 10} width={box.w + 40} height={box.h + 20} />
          </clipPath>
        </defs>

        {/* measurer: rendered but invisible so getBBox works (defs content has no box) */}
        <text ref={textRef} {...textProps} opacity={0}>
          {WORD}
        </text>

        <g clipPath={`url(#${uid}-c)`}>
          <motion.g
            initial={{ y: box.h * 1.1 }}
            animate={inView ? { y: 0 } : undefined}
            transition={{ duration: 1.4, ease: easeOutExpo }}
          >
            {/* base: quiet solid fill, no stroke */}
            <use href={`#${uid}-w`} fill="#1a1a3d" />
            {/* lit gradient, revealed by the moving light */}
            <motion.g
              mask={`url(#${uid}-m)`}
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : undefined}
              transition={{ duration: 1, delay: 1 }}
            >
              <use href={`#${uid}-w`} fill={`url(#${uid}-g)`} />
            </motion.g>
          </motion.g>
        </g>
      </svg>
    </div>
  );
}
