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
import { useEffect, useId, useRef } from "react";
import { ease } from "@/lib/motion";

const WORD = "prefdigihub";

/*
 * Ink bounds of "prefdigihub" in General Sans 600 at 100px with -4 letter
 * spacing and kerning off, measured from the font file (src/fonts). A fixed,
 * pre-measured viewBox means the footer has its final height from the first
 * paint and never grows when the font arrives. Padded by ~2 units for antialiasing.
 */
const BOX = { x: 4, y: -76.5, w: 512, h: 98.5 };

/**
 * Edge-to-edge wordmark (Unanim style) drawn as ONE SVG <text>, reused for
 * every layer via <use>, so the ink base and the lit gradient share identical
 * geometry (no seams). A soft brand/teal light follows the pointer and drifts
 * slowly while idle (only while the wordmark is on screen).
 */
export function FooterWordmark() {
  const uid = useId().replace(/:/g, "");
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap, { once: true, margin: "0px 0px -5% 0px" });
  const live = useInView(wrap, { margin: "100px" });
  const reduce = useReducedMotion();

  const hovering = useRef(false);
  const mx = useMotionValue(0.3);
  const my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 110, damping: 20, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 110, damping: 20, mass: 0.6 });
  const cx = useTransform(sx, (v) => BOX.x + v * BOX.w);
  const cy = useTransform(sy, (v) => BOX.y + v * BOX.h);
  const r = BOX.w * 0.24;

  useAnimationFrame((t) => {
    if (!live || hovering.current || reduce) return;
    mx.set(0.5 + Math.sin(t / 2800) * 0.42);
    my.set(0.5 + Math.cos(t / 2000) * 0.35);
  });
  useEffect(() => {
    if (reduce) {
      mx.set(0.5);
      my.set(0.5);
    }
  }, [reduce, mx, my]);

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
      <svg viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`} className="block h-auto w-full" aria-hidden>
        <defs>
          <text
            id={`${uid}-w`}
            x={0}
            y={0}
            fontSize={100}
            fontWeight={600}
            letterSpacing={-4}
            style={{ fontFamily: "var(--font-display)", fontKerning: "none" }}
          >
            {WORD}
          </text>
          <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="1" y2="0.25">
            <stop offset="0" stopColor="#1F5FA6" />
            <stop offset="0.5" stopColor="#3B9CBB" />
            <stop offset="1" stopColor="#1F5FA6" />
          </linearGradient>
          <radialGradient id={`${uid}-r`}>
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.4" stopColor="#fff" stopOpacity="0.9" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask
            id={`${uid}-m`}
            maskUnits="userSpaceOnUse"
            x={BOX.x - 50}
            y={BOX.y - 50}
            width={BOX.w + 100}
            height={BOX.h + 100}
          >
            <motion.circle cx={cx} cy={cy} r={r} fill={`url(#${uid}-r)`} />
          </mask>
          <clipPath id={`${uid}-c`}>
            <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} />
          </clipPath>
        </defs>

        <g clipPath={`url(#${uid}-c)`}>
          <motion.g
            initial={reduce ? false : { y: BOX.h }}
            animate={inView ? { y: 0 } : undefined}
            transition={{ duration: 1.4, ease: ease.out }}
          >
            <use href={`#${uid}-w`} fill="#0B1220" />
            <motion.g
              mask={`url(#${uid}-m)`}
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : undefined}
              transition={{ duration: 1, delay: reduce ? 0 : 1 }}
            >
              <use href={`#${uid}-w`} fill={`url(#${uid}-g)`} />
            </motion.g>
          </motion.g>
        </g>
      </svg>
    </div>
  );
}
