"use client";

import { useInView } from "motion/react";
import { useEffect, useRef } from "react";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { cn } from "@/lib/utils";

/** A silent looping clip: loads near the screen, plays while on it, and stays a still picture for reduced motion. */
export function Clip({ name, eager, className }: { name: string; eager?: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useSafeReducedMotion();
  const near = useInView(ref, { margin: "400px 0px", once: true });
  const inView = useInView(ref);
  const load = !reduce && (eager || near);

  useEffect(() => {
    const v = ref.current;
    if (!v || !load) return;
    if (inView) v.play().catch(() => {});
    else v.pause();
  }, [inView, load]);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      aria-hidden
      tabIndex={-1}
      preload={load ? "auto" : "none"}
      poster={`/media/contact-${name}-poster.webp`}
      className={cn("size-full object-cover", className)}
    >
      {load && <source media="(max-width: 767px)" src={`/media/contact-${name}-sm.mp4`} type="video/mp4" />}
      {load && <source src={`/media/contact-${name}.mp4`} type="video/mp4" />}
    </video>
  );
}
