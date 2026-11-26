"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { useNearView } from "@/lib/use-near-view";
import { cn } from "@/lib/utils";

const LiquidField = dynamic(() => import("@/components/gl/liquid-field").then((m) => m.LiquidField), {
  ssr: false,
});

/**
 * The hero's liquid, as a living backdrop for the other navy chapters (AI
 * search, case panels, CTA, footer). Mounted only near the viewport and fades
 * in over the section's static gradient, so there is never a blank frame. The
 * field itself pauses off screen and drops resolution on low-power devices.
 */
export function AmbientLiquid({
  className,
  orbs = false,
  opacity = 0.85,
}: {
  className?: string;
  orbs?: boolean;
  opacity?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNearView(ref, "300px");
  return (
    <div ref={ref} aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {near && (
        <div className="absolute inset-0 animate-[fade-in_1.2s_ease-out_both]" style={{ opacity }}>
          <LiquidField orbs={orbs} />
        </div>
      )}
    </div>
  );
}
