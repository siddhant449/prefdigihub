"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { useCalmMotion } from "@/components/ui/use-calm-motion";

/**
 * Exo Ape studio window: a wide workspace image sits under the hero at the
 * container width with a soft radius. As it scrolls up to the top of the
 * screen, its clip opens out to the full viewport width and the radius falls
 * to zero, while the photo inside drifts at a slower pace. The element is
 * full bleed from the start and only its clip-path changes, so the image is
 * never stretched or resized. Calm motion: a still rounded image at
 * container width.
 */
export function WebWindow() {
  const ref = useRef<HTMLDivElement>(null);
  const calm = useCalmMotion();
  // 0 when the window's top meets the bottom of the screen, 1 when it reaches the top
  const { scrollYProgress: open } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const { scrollYProgress: pass } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const clip = useTransform(open, (v) => {
    const k = 1 - Math.min(1, Math.max(0, v));
    return `inset(0px calc(var(--container-pad) * ${k}) round ${16 * k}px)`;
  });
  const drift = useTransform(pass, [0, 1], ["-7%", "7%"]);

  const photo = (
    <Image
      src="/media/web-workspace.webp"
      alt=""
      fill
      sizes="100vw"
      className="object-cover object-[50%_45%]"
    />
  );

  if (calm) {
    return (
      <div aria-hidden className="bg-mist pb-[clamp(3rem,10svh,6rem)]">
        <div className="container-x">
          <div ref={ref} className="relative aspect-[16/10] overflow-hidden rounded-[16px] bg-ink">
            {photo}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div aria-hidden className="bg-mist pb-[clamp(3rem,10svh,6rem)]">
      <motion.div
        ref={ref}
        style={{ clipPath: clip, height: "min(calc((100vw - 2 * var(--container-pad)) * 0.5625), 88svh)" }}
        className="relative w-full overflow-hidden bg-ink"
      >
        <motion.div className="absolute inset-x-0 -top-[8%] -bottom-[8%]" style={{ y: drift }}>
          {photo}
        </motion.div>
      </motion.div>
    </div>
  );
}
