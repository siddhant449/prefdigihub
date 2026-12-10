"use client";

import { motion, type Transition } from "motion/react";
import { Handshake } from "lucide-react";

/**
 * The six chapter icons on the story dial. Each has its own small loop that
 * plays while its chapter is on stage: steam rising off the bowl, the lens
 * scanning, the star lighting up, the arrow pressing on, the handshake, and
 * a dart landing on the target. Off stage (or with reduced motion) they rest.
 */
type IconProps = { play: boolean; className?: string };

const REST: Transition = { duration: 0.3 };
const SVG = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function Bowl({ play, className }: IconProps) {
  return (
    <svg {...SVG} className={className}>
      {[8.5, 12, 15.5].map((x, i) => (
        <motion.path
          key={x}
          d={`M${x} 9.5c-1-1.1 1-2.3 0-3.5`}
          animate={play ? { y: [1.2, -1.4], opacity: [0, 1, 0] } : { y: 0, opacity: 1 }}
          transition={play ? { duration: 1.5, repeat: Infinity, delay: i * 0.3, ease: "easeOut" } : REST}
        />
      ))}
      <motion.g animate={play ? { rotate: [0, -3, 3, 0] } : { rotate: 0 }} transition={play ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" } : REST}>
        <path d="M3.5 12.5h17a8.5 7.5 0 0 1-17 0Z" />
        <path d="M9 21h6" />
      </motion.g>
    </svg>
  );
}

function Lens({ play, className }: IconProps) {
  return (
    <svg {...SVG} className={className}>
      <motion.g
        animate={play ? { x: [0, 1.6, 0, -1.6, 0], y: [0, -1.2, -1.8, -1.2, 0] } : { x: 0, y: 0 }}
        transition={play ? { duration: 2.2, repeat: Infinity, ease: "easeInOut" } : REST}
      >
        <circle cx={10.5} cy={10.5} r={6.2} />
        <path d="m15.2 15.2 5 5" />
        <motion.path
          d="M7.6 9.4a3.2 3.2 0 0 1 2.2-2"
          animate={play ? { opacity: [0.15, 1, 0.15] } : { opacity: 0 }}
          transition={play ? { duration: 1.1, repeat: Infinity, ease: "easeInOut" } : REST}
        />
      </motion.g>
    </svg>
  );
}

const STAR = "M12 3.2l2.65 5.4 5.95.86-4.3 4.2 1.02 5.92L12 16.78l-5.32 2.8 1.02-5.92-4.3-4.2 5.95-.86z";
function Star({ play, className }: IconProps) {
  return (
    <svg {...SVG} className={className}>
      <motion.path
        d={STAR}
        fill="currentColor"
        animate={play ? { scale: [1, 1.14, 1], rotate: [0, 10, 0], fillOpacity: [0, 0.3, 0] } : { scale: 1, rotate: 0, fillOpacity: 0 }}
        transition={play ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" } : REST}
      />
      {[
        ["M20.5 2.5v2.6M19.2 3.8h2.6", 0.2],
        ["M3.5 17.5v2M2.5 18.5h2", 0.8],
      ].map(([d, delay]) => (
        <motion.path
          key={d as string}
          d={d as string}
          strokeWidth={1.4}
          animate={play ? { opacity: [0, 1, 0], scale: [0.4, 1, 0.4] } : { opacity: 0, scale: 0.4 }}
          transition={play ? { duration: 1.8, repeat: Infinity, delay: delay as number, ease: "easeInOut" } : REST}
        />
      ))}
    </svg>
  );
}

function Arrow({ play, className }: IconProps) {
  return (
    <svg {...SVG} className={className}>
      <motion.path
        d="M3 11 21 3l-8 18-2-8Z"
        animate={play ? { x: [-1.2, 1.2, -1.2], y: [1.2, -1.2, 1.2] } : { x: 0, y: 0 }}
        transition={play ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" } : REST}
      />
      <motion.path
        d="M2.5 21.5 6 18"
        strokeDasharray="1.2 2.2"
        animate={play ? { opacity: [0, 0.9, 0], strokeDashoffset: [0, -6.8] } : { opacity: 0, strokeDashoffset: 0 }}
        transition={play ? { duration: 1.4, repeat: Infinity, ease: "linear" } : REST}
      />
    </svg>
  );
}

function Deal({ play, className }: IconProps) {
  return (
    <motion.span
      className={className}
      style={{ display: "inline-grid", transformOrigin: "50% 70%" }}
      animate={play ? { rotate: [0, -9, 7, -4, 0], y: [0, -1, 0, -1, 0] } : { rotate: 0, y: 0 }}
      transition={play ? { duration: 1.2, repeat: Infinity, repeatDelay: 0.9, ease: "easeInOut" } : REST}
    >
      <Handshake className="size-full" strokeWidth={1.8} aria-hidden />
    </motion.span>
  );
}

function Target({ play, className }: IconProps) {
  const cycle = { duration: 2.2, repeat: Infinity, ease: "easeOut" as const };
  return (
    <svg {...SVG} className={className} overflow="visible">
      <motion.circle
        cx={12}
        cy={12}
        r={9}
        animate={play ? { scale: [1, 1, 1.35], opacity: [0, 0.7, 0] } : { scale: 1, opacity: 0 }}
        transition={play ? { ...cycle, times: [0, 0.32, 0.8] } : REST}
      />
      <circle cx={12} cy={12} r={9} />
      <circle cx={12} cy={12} r={5.4} />
      <circle cx={12} cy={12} r={1.6} fill="currentColor" />
      <motion.g
        animate={play ? { x: [7, 0, 0, 0], y: [-7, 0, 0, 0], opacity: [0, 1, 1, 0] } : { x: 0, y: 0, opacity: 1 }}
        transition={play ? { duration: 2.2, repeat: Infinity, times: [0, 0.3, 0.8, 1], ease: "easeIn" } : REST}
      >
        <path d="M12.6 11.4 20 4" />
        <path d="M17.2 3.6h3.2v3.2" />
      </motion.g>
    </svg>
  );
}

export const storyIcons = [Bowl, Lens, Star, Arrow, Deal, Target];
