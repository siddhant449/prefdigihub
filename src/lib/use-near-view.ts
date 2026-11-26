"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * True while the element is within `margin` of the viewport.
 * Used to mount / pause WebGL work only when it can be seen.
 */
export function useNearView(ref: RefObject<Element | null>, margin = "200px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return near;
}
