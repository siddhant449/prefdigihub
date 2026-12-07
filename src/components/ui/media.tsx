"use client";

import { motion, useInView, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * A muted looping video that only plays while on screen, never for reduced
 * motion (the poster stays), and loads nothing until it is near the viewport.
 */
export function LoopVideo({ src, poster, className, label }: { src: string; poster: string; className?: string; label?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const near = useInView(ref, { margin: "300px 0px 300px 0px" });
  const visible = useInView(ref, { margin: "0px" });
  const reduce = useSafeReducedMotion();

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (near && !v.src) {
      v.src = src;
      v.load();
    }
    if (visible && !reduce && v.src) v.play().catch(() => {});
    else v.pause();
  }, [near, visible, reduce, src]);

  return (
    <video
      ref={ref}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("block size-full object-cover", className)}
    />
  );
}

/**
 * Media window (Rejouice clip wipe + parallax): the frame wipes open from the
 * bottom edge when it enters view (0.9s, cubic-bezier(.52,0,0,1)), and the
 * media inside drifts and settles from a slight zoom as the page scrolls.
 * Calm motion: no drift, just the wipe (or nothing for reduced motion).
 */
export function MediaWindow({
  children,
  className,
  delay = 0,
  play,
  drift = true,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** gate the wipe (e.g. on intro ready in a hero); defaults to in-view */
  play?: boolean;
  drift?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const calm = useCalmMotion();
  const reduce = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1.14, 1.04]);
  const open = (play ?? true) && (inView || reduce);

  return (
    <motion.div
      ref={ref}
      className={cn("relative overflow-hidden", className)}
      initial={reduce ? false : { clipPath: "inset(0% 0% 100% 0%)" }}
      animate={open ? { clipPath: "inset(0% 0% 0% 0%)" } : undefined}
      transition={{ duration: 0.9, ease: [0.52, 0, 0, 1], delay }}
    >
      <motion.div className="absolute inset-[-7%_0]" style={drift && !calm ? { y, scale } : undefined}>
        {children}
      </motion.div>
    </motion.div>
  );
}
