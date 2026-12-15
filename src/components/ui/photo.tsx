"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useCalmMotion } from "@/components/ui/use-calm-motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

const expo = [0.16, 1, 0.3, 1] as const;

/**
 * A graded stock photo in the house frame: rounded, fixed aspect ratio (no
 * layout shift, the mist surface shows until it loads), and a one-time clip
 * reveal with a slight scale settle as it first enters view, then still.
 * Calm and reduced motion: shown as is. `children` sit on an overlay layer,
 * for a LiveCard or a caption. Grade the file with scripts/grade-photo.py.
 */
export function Photo({
  src,
  alt,
  ratio,
  sizes,
  className,
  position,
  priority,
  children,
}: {
  src: string;
  alt: string;
  /** CSS aspect ratio, e.g. "4/5" */
  ratio: string;
  sizes: string;
  className?: string;
  /** object-position, e.g. "50% 30%" */
  position?: string;
  priority?: boolean;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const calm = useCalmMotion();
  const reduce = useSafeReducedMotion();
  const still = calm || reduce;

  return (
    <div ref={ref} className={cn("relative overflow-hidden rounded-[20px] bg-mist", className)} style={{ aspectRatio: ratio }}>
      <motion.div
        className="absolute inset-0"
        // `initial` must not change once mounted: calm is only known after hydration, and flipping it to false
        // then makes Motion skip the opening and leave the photo clipped
        initial={{ clipPath: "inset(12% 0% 0% 0%)", scale: 1.06 }}
        animate={still || seen ? { clipPath: "inset(0% 0% 0% 0%)", scale: 1 } : undefined}
        transition={still ? { duration: 0 } : { duration: 0.9, ease: expo }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
          style={position ? { objectPosition: position } : undefined}
        />
      </motion.div>
      {children && <div className="pointer-events-none absolute inset-0">{children}</div>}
    </div>
  );
}

/**
 * A small live UI card that sits on a photo ("photo for context, code for
 * proof"). While on screen it loops by timer: slides in, holds, leaves, then
 * returns. Reduced motion and phones: shown, still. Position it with
 * className (absolute placement inside a Photo's overlay).
 */
export function LiveCard({
  children,
  className,
  hold = 3.2,
  delay = 0.6,
}: {
  children: ReactNode;
  className?: string;
  /** seconds visible per loop */
  hold?: number;
  /** seconds before the first entrance */
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -10% 0px" });
  const calm = useCalmMotion();
  const reduce = useSafeReducedMotion();
  const still = calm || reduce;
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (still || !inView) return;
    let t: ReturnType<typeof setTimeout>;
    const show = () => {
      setShown(true);
      t = setTimeout(hide, hold * 1000);
    };
    const hide = () => {
      setShown(false);
      t = setTimeout(show, 1400);
    };
    t = setTimeout(show, delay * 1000);
    return () => {
      clearTimeout(t);
      setShown(false);
    };
  }, [still, inView, hold, delay]);

  const card = "rounded-[14px] border border-line bg-surface/95 px-3.5 py-2.5 text-[14px] leading-snug text-ink shadow-[0_12px_32px_-12px_rgba(11,18,32,0.35)]";

  return (
    <div ref={ref} className={cn("absolute", className)}>
      {still ? (
        <div className={card}>{children}</div>
      ) : (
        <AnimatePresence>
          {shown && (
            <motion.div
              className={card}
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.5, ease: expo }}
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
