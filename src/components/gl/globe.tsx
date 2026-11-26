"use client";

import dynamic from "next/dynamic";
import { useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { useNearView } from "@/lib/use-near-view";
import { cn } from "@/lib/utils";

// three.js + R3F only ever load in the browser, and only once the globe is near the viewport.
const GlobeCanvas = dynamic(() => import("./globe-canvas"), { ssr: false });

export function Globe({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNearView(ref, "400px");
  const visible = useNearView(ref, "0px");
  const reduce = useReducedMotion() ?? false;
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);

  // Once mounted, keep the canvas alive (re-creating a WebGL context is costly); just pause it.
  if (near && !mounted) setMounted(true);

  return (
    <div ref={ref} className={cn("relative", className)}>
      {/* Placeholder glow: visible instantly, cross-fades out when WebGL is ready */}
      <div
        aria-hidden
        className={cn(
          "absolute inset-[8%] rounded-full transition-opacity duration-1000",
          ready ? "opacity-40" : "opacity-100",
        )}
        style={{
          // soft falloff in the gradient itself (no CSS filter next to the animating canvas)
          background:
            "radial-gradient(circle at 45% 40%, rgba(59,156,187,0.42), rgba(31,95,166,0.2) 48%, transparent 72%)",
        }}
      />
      {mounted && (
        <div
          className={cn(
            "absolute inset-0 transition-[opacity,transform] duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
            ready ? "scale-100 opacity-100" : "scale-90 opacity-0",
          )}
        >
          <GlobeCanvas active={visible} reduceMotion={reduce} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
