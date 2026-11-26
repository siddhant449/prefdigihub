"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { Plus, ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { serviceHref, services, type Service, type ServiceKey } from "@/lib/content";
import { cn, easeOutExpo } from "@/lib/utils";
import { SplitReveal } from "@/components/ui/split-reveal";
import { Button } from "@/components/ui/button";
import { ServiceVisual } from "@/components/visuals/service-visuals";

const PANEL_W = 360;
const PANEL_H = 250;

export function Services() {
  const [hovered, setHovered] = useState<ServiceKey | null>(null);
  const [expanded, setExpanded] = useState<ServiceKey | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Floating preview follows the pointer with a spring and tilts with velocity.
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 170, damping: 22, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 170, damping: 22, mass: 0.5 });
  const vx = useVelocity(sx);
  const rotate = useTransform(vx, [-1500, 0, 1500], [-8, 0, 8], { clamp: true });

  const pointer = useRef<{ x: number; y: number } | null>(null);
  const place = useCallback(() => {
    if (!pointer.current || !listRef.current) return;
    const r = listRef.current.getBoundingClientRect();
    const px = pointer.current.x - r.left;
    const py = pointer.current.y - r.top;
    x.set(px > r.width - PANEL_W - 60 ? px - PANEL_W - 32 : px + 32);
    y.set(py - PANEL_H / 2);
  }, [x, y]);
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    pointer.current = { x: e.clientX, y: e.clientY };
    place();
  };
  // Keep the panel under the cursor while the page scrolls beneath a still mouse.
  useEffect(() => {
    if (hovered === null) return;
    window.addEventListener("scroll", place, { passive: true });
    return () => window.removeEventListener("scroll", place);
  }, [hovered, place]);

  const showPanel = hovered !== null && hovered !== expanded;
  const hoveredService = services.find((s) => s.key === hovered);

  return (
    <section id="services" className="relative bg-paper py-24 text-ink sm:py-32">
      <div className="container-x">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <SplitReveal
            lines={["Everything you need", "to build digital growth"]}
            className="text-[clamp(2rem,5.2vw,4.6rem)] font-bold"
          />
          <p className="max-w-md text-lg text-ink/65 lg:justify-self-end">
            Seven services that work as one system. Open any of them to see it in motion and exactly what we
            do.
          </p>
        </div>

        <ul
          ref={listRef}
          onPointerMove={onMove}
          onPointerLeave={() => setHovered(null)}
          className="relative mt-16 border-b border-ink/15 sm:mt-20"
        >
          {services.map((s, i) => (
            <ServiceRow
              key={s.key}
              service={s}
              index={i}
              expanded={expanded === s.key}
              dimmed={hovered !== null && hovered !== s.key && expanded === null}
              onHover={() => setHovered(s.key)}
              onToggle={() => setExpanded((cur) => (cur === s.key ? null : s.key))}
            />
          ))}

          {/* Floating live preview (desktop pointers only) */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute top-0 left-0 z-20 hidden lg:block"
            style={{ x: sx, y: sy, rotate, width: PANEL_W, height: PANEL_H }}
          >
            <AnimatePresence>
              {showPanel && hoveredService && (
                <motion.div
                  key="panel"
                  className="h-full w-full overflow-hidden rounded-2xl shadow-[0_30px_80px_-20px_rgba(8,8,28,0.55)]"
                  initial={{ opacity: 0, scale: 0.85, clipPath: "inset(50% 50% 50% 50% round 16px)" }}
                  animate={{ opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0% round 16px)" }}
                  exit={{ opacity: 0, scale: 0.9, clipPath: "inset(50% 50% 50% 50% round 16px)" }}
                  transition={{ duration: 0.5, ease: easeOutExpo }}
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.div
                      key={hoveredService.key}
                      className="h-full w-full"
                      initial={{ y: "100%" }}
                      animate={{ y: "0%" }}
                      exit={{ y: "-100%" }}
                      transition={{ duration: 0.55, ease: easeOutExpo }}
                    >
                      <ServiceVisual service={hoveredService.key} accent={hoveredService.accent} />
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </ul>
      </div>
    </section>
  );
}

function ServiceRow({
  service: s,
  index,
  expanded,
  dimmed,
  onHover,
  onToggle,
}: {
  service: Service;
  index: number;
  expanded: boolean;
  dimmed: boolean;
  onHover: () => void;
  onToggle: () => void;
}) {
  const id = useId();

  return (
    <li
      className="group relative border-t border-ink/15"
      onPointerEnter={(e) => e.pointerType === "mouse" && onHover()}
    >
      {/* accent sweep on hover */}
      <span
        aria-hidden
        className="absolute inset-x-0 -top-px h-[2px] origin-left scale-x-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
        style={{ backgroundColor: s.accent === "#FFE94A" ? "#08081C" : s.accent }}
      />
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={`${id}-panel`}
        className={cn(
          "grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-7 text-left transition-opacity duration-500 sm:grid-cols-[4rem_1fr_auto] sm:py-9 lg:grid-cols-[5rem_minmax(0,1.3fr)_minmax(0,1fr)_auto]",
          dimmed && "opacity-35",
        )}
      >
        <span className="self-start pt-2 text-sm text-ink/70 tabular-nums sm:pt-3">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="block">
          <span className="block font-display text-[clamp(1.35rem,3.6vw,3rem)] leading-[1.05] font-bold transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-3">
            {s.title}
          </span>
          <span className="mt-2 block text-[16px] text-ink/75 lg:hidden">{s.short}</span>
        </span>
        <span className="hidden max-w-sm text-[17px] leading-relaxed text-ink/80 lg:block">
          {s.short}
          <span className="mt-2 block text-[14px] text-ink/70">{s.features.join(", ")}</span>
        </span>
        <span
          className={cn(
            "grid size-11 place-items-center rounded-full border border-ink/20 transition-all duration-500 group-hover:border-ink group-hover:bg-ink group-hover:text-paper sm:size-14",
            expanded && "rotate-45 border-ink bg-ink text-paper",
          )}
        >
          <Plus size={20} />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            aria-label={s.title}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.7, ease: easeOutExpo }}
            className="overflow-hidden"
          >
            <div className="grid gap-10 pb-12 sm:pl-16 lg:grid-cols-[1.1fr_1fr] lg:pl-20">
              <div>
                <p className="font-display text-lg font-semibold sm:text-xl">{s.tag}</p>
                {s.body.map((p, i) => (
                  <p key={i} className="mt-4 max-w-[62ch] text-ink/70">
                    {p}
                  </p>
                ))}
                <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  {s.bullets.map((b, i) => (
                    <motion.li
                      key={b}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.25 + i * 0.07, duration: 0.6, ease: easeOutExpo }}
                      className="flex items-start gap-3 text-[16px]"
                    >
                      <span
                        className="mt-2 size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: s.accent === "#FFE94A" ? "#08081C" : s.accent }}
                      />
                      {b}
                    </motion.li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap gap-2">
                  {s.features.map((f) => (
                    <span key={f} className="rounded-full border border-ink/15 px-3 py-1 text-[14px] text-ink/75">
                      {f}
                    </span>
                  ))}
                </div>
                <div className="mt-8">
                  <Button variant="ink" href={serviceHref[s.key]} icon={<ArrowUpRight size={18} />}>
                    Learn more about {s.title}
                  </Button>
                </div>
              </div>
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.15, duration: 0.8, ease: easeOutExpo }}
                className="h-64 sm:h-72"
              >
                <ServiceVisual service={s.key} accent={s.accent} />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
