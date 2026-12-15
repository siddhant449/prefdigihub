"use client";

import Image from "next/image";
import { useInView } from "motion/react";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { ServicePageProps } from "../pages/types";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { cn } from "@/lib/utils";
import { Heading, Rise } from "../parts";

/**
 * The eight scenes, in the order of the page's offerings: the footage, the
 * short name for the strip, the problem as a client would say it, what changes,
 * and what the work includes (condensed from the offering texts).
 */
const SCENES: { clip: string; short: string; focus: string; before: string; after: string; covers: string[] }[] = [
  {
    clip: "crawl",
    short: "Crawlability",
    focus: "50% 50%",
    before: "AI tools skip the pages they can't open or read.",
    after: "Every key page opens, loads and makes sense to them.",
    covers: ["Technical audits", "Crawl and indexation review", "Internal linking", "Structured data"],
  },
  {
    clip: "answer",
    short: "Answers",
    focus: "62% 50%",
    before: "Your pages talk about you, not the question being asked.",
    after: "Each page opens with a clear answer worth quoting.",
    covers: ["Question and intent research", "Answer-ready page structures", "Topic mapping", "Editorial direction"],
  },
  {
    clip: "entity",
    short: "Identity",
    focus: "72% 50%",
    before: "AI isn't sure who you are or what you offer.",
    after: "Your name, services and details match everywhere.",
    covers: ["Brand and organization details", "Service information", "Schema recommendations", "Source review"],
  },
  {
    clip: "authority",
    short: "Authority",
    focus: "62% 30%",
    before: "Only your own website says you're good.",
    after: "Other trusted sites back you up, so there's a reason to cite you.",
    covers: ["Authority gap analysis", "Source-worthy content plans", "Digital PR opportunities", "Brand consistency"],
  },
  {
    clip: "local",
    short: "Local",
    focus: "82% 50%",
    before: "People nearby get sent to someone else.",
    after: "Your location, hours and services are there when they look.",
    covers: ["Local SEO", "Google Business Profile review", "Consistent business details", "Location and service content"],
  },
  {
    clip: "monitor",
    short: "Monitoring",
    focus: "75% 50%",
    before: "You can't tell if AI mentions you at all.",
    after: "You see where you appear, where you don't, and who does.",
    covers: ["AI query monitoring", "Brand and competitor reviews", "Citation checks", "Search trend reporting"],
  },
  {
    clip: "refresh",
    short: "Refresh",
    focus: "55% 50%",
    before: "Old facts make good pages look unreliable.",
    after: "Key pages stay accurate, current and worth citing.",
    covers: ["Content quality audits", "Outdated information review", "On-page optimization", "Internal linking updates"],
  },
  {
    clip: "plan",
    short: "Strategy",
    focus: "50% 50%",
    before: "A long list of fixes and no clear place to start.",
    after: "A practical plan that puts the biggest wins first.",
    covers: ["Opportunity assessment", "Competitive research", "Prioritized action plans", "Guidance for your team"],
  },
];

/** one scene, in seconds; the strip's progress line is the clock */
const SCENE = 7;

/**
 * 02 AI offerings: one film, edge to edge, with a scene per capability. Each
 * scene opens grey on the problem; about two seconds in, colour sweeps across
 * the footage as the fix is written next to it, then what the work includes.
 * The strip of frames underneath shows where you are and jumps to any scene.
 * Plays by itself while on screen, with a pause button. Reduced motion: still
 * frames in colour, all text in place, nothing advances until a frame is chosen.
 */
export function AiOfferings({ page }: ServicePageProps) {
  const { offerings } = page;
  const reduce = useSafeReducedMotion();
  const section = useRef<HTMLElement>(null);
  const strip = useRef<HTMLOListElement>(null);
  const near = useInView(section, { margin: "500px 0px 500px 0px", once: true });
  const inView = useInView(section, { amount: 0.35 });
  const [active, setActive] = useState(0);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const n = SCENES.length;
  const running = inView && !paused && !reduce;

  if (inView && !started) setStarted(true);

  // small screens: keep the current frame in sight (moves the strip only, never the page)
  useEffect(() => {
    const row = strip.current;
    const frame = row?.children[active] as HTMLElement | undefined;
    if (!row || !frame || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: frame.offsetLeft - (row.clientWidth - frame.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
  }, [active, reduce]);

  const pauseButton = (className: string) => (
    <button
      type="button"
      onClick={() => setPaused((p) => !p)}
      aria-label={paused ? "Play the film" : "Pause the film"}
      className={cn("grid size-12 shrink-0 place-items-center rounded-full border border-white/35 bg-white/10 text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-navy focus-visible:border-white focus-visible:bg-white focus-visible:text-navy motion-reduce:hidden", className)}
    >
      {paused ? <Play size={17} fill="currentColor" aria-hidden /> : <Pause size={17} fill="currentColor" strokeWidth={0} aria-hidden />}
    </button>
  );

  return (
    <section
      ref={section}
      id="offerings"
      data-surface="dark"
      className="relative isolate flex min-h-[max(100svh,44rem)] scroll-mt-0 flex-col overflow-clip bg-[#040b1c] text-white max-md:min-h-0"
    >
      {SCENES.map((s, i) => (
        <Scene
          key={s.clip}
          clip={s.clip}
          focus={s.focus}
          on={i === active}
          load={near && (i === active || (started && i === (active + 1) % n))}
          play={i === active && running}
          lit={started}
        />
      ))}
      {/* the sides that carry words stay dark enough to read on every scene; the middle stays clear */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgb(4_11_28/0.5),rgb(4_11_28/0.06)_36%,rgb(4_11_28/0.22)_58%,rgb(4_11_28/0.94)_90%)] max-md:bg-[linear-gradient(to_bottom,rgb(4_11_28/0.72),rgb(4_11_28/0.66)_27%,rgb(4_11_28/0.06)_42%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(75%_90%_at_0%_40%,rgb(4_11_28/0.84),rgb(4_11_28/0.5)_55%,transparent),radial-gradient(44%_62%_at_100%_82%,rgb(4_11_28/0.9),rgb(4_11_28/0.66)_55%,transparent)] max-md:hidden" />

      <div className="container-x pt-[clamp(6rem,13svh,8.5rem)] max-md:pt-14">
        <Heading
          lines={offerings.lines}
          accentClass="text-ice"
          className="text-[clamp(1.9rem,min(3.5vw,6.4svh),4rem)] leading-[0.98] font-semibold tracking-[-0.04em] uppercase"
        />
        <Rise delay={0.15} className="mt-[clamp(0.9rem,2.2svh,1.4rem)]">
          <p className="max-w-[31rem] text-[clamp(1rem,1.2vw,1.1875rem)] leading-relaxed text-white/90">{offerings.body}</p>
        </Rise>
      </div>

      <div className="container-x relative mt-auto grid pt-[clamp(2rem,9svh,7rem)] max-md:pt-[8.5rem]">
        {/* phones: the control sits on the footage, above the words */}
        {pauseButton("absolute top-[4.25rem] right-[var(--container-pad)] z-10 md:hidden")}
        {offerings.items.map((it, i) => (
          <Chapter key={it.label} name={it.label} scene={SCENES[i]} on={i === active} lit={started} />
        ))}
      </div>

      <div className="container-x pt-[clamp(1.5rem,4svh,2.75rem)] pb-[clamp(1.25rem,3.4svh,2.25rem)] max-lg:pb-28 max-md:pb-12">
        {/* kept clear of the WhatsApp button on wide screens */}
        <div className="relative flex items-end gap-5 max-md:flex-col max-md:items-stretch lg:max-[1760px]:pr-16">
          {pauseButton("mb-8 max-md:hidden")}
          <ol
            ref={strip}
            aria-label="Scenes"
            className="no-scrollbar relative grid flex-1 grid-cols-8 gap-[clamp(0.4rem,0.8vw,0.9rem)] max-md:-mx-[var(--container-pad)] max-md:flex max-md:gap-2.5 max-md:overflow-x-auto max-md:px-[var(--container-pad)]"
          >
            {SCENES.map((s, i) => {
              const on = i === active;
              return (
                <li key={s.clip} className="max-md:w-[6.75rem] max-md:shrink-0">
                  <button
                    type="button"
                    aria-current={on ? "step" : undefined}
                    aria-label={offerings.items[i].label}
                    onClick={() => setActive(i)}
                    className="group/frame block w-full text-left"
                  >
                    <span className="relative block aspect-[16/8.5] overflow-hidden rounded-[6px] bg-white/10">
                      <Image
                        src={`/media/film-${s.clip}-poster.webp`}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 12vw, 108px"
                        className={cn(
                          "object-cover transition-[filter,opacity] duration-500",
                          on ? "brightness-125" : "opacity-55 grayscale group-hover/frame:opacity-90 group-hover/frame:grayscale-0 group-focus-visible/frame:opacity-90 group-focus-visible/frame:grayscale-0",
                        )}
                        style={{ objectPosition: s.focus }}
                      />
                      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-white/20">
                        {on && (
                          <span
                            key={active}
                            className="block h-full origin-left bg-ice motion-safe:[animation:film-clock_var(--scene)_linear_both]"
                            style={{ "--scene": `${SCENE}s`, animationPlayState: running ? "running" : "paused" } as CSSProperties}
                            onAnimationEnd={() => setActive((a) => (a + 1) % n)}
                          />
                        )}
                      </span>
                    </span>
                    <span className={cn("mt-2 block truncate text-[clamp(13px,1.05vw,16px)] font-medium transition-colors duration-300", on ? "text-white" : "text-white/75 group-hover/frame:text-white")}>
                      {s.short}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** One scene's footage. It opens grey and dim; the sweep hands the colour back. */
function Scene({ clip, focus, on, load, play, lit }: { clip: string; focus: string; on: boolean; load: boolean; play: boolean; lit: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [seen, setSeen] = useState(false);
  if (load && !seen) setSeen(true);

  useEffect(() => {
    const v = video.current;
    const slow = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    if (!v || !load || slow || v.src || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.src = `/media/film-${clip}${window.matchMedia("(max-width: 767px)").matches ? "-sm" : ""}.mp4`;
    v.load();
  }, [load, clip]);

  // every visit to a scene starts at its first frame
  useEffect(() => {
    if (on && video.current) video.current.currentTime = 0;
  }, [on]);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (play) {
      v.play().catch(() => {});
      return;
    }
    // let it run on under the cross-fade
    const t = setTimeout(() => v.pause(), 800);
    return () => clearTimeout(t);
  }, [play]);

  const swept = on && lit;
  return (
    <div
      aria-hidden
      className={cn("absolute inset-0 -z-20 isolate overflow-hidden transition-opacity duration-800 ease-out motion-reduce:transition-none max-md:bottom-[40%]", on ? "opacity-100" : "opacity-0")}
    >
      <video
        ref={video}
        poster={seen ? `/media/film-${clip}-poster.webp` : undefined}
        muted
        loop
        playsInline
        preload="none"
        className={cn("size-full object-cover", swept && "motion-safe:[animation:film-push_9s_cubic-bezier(0.2,0.6,0.3,1)_both]")}
        style={{ objectPosition: focus }}
      />
      <div className={cn("film-veil absolute inset-0 bg-[#808080] mix-blend-saturation", swept && "film-veil-off")} />
      <div className={cn("film-veil absolute inset-0 bg-[#040b1c]/32", swept && "film-veil-off")} />
      {/* small screens: the footage melts into the text below it */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#040b1c] to-transparent md:hidden" />
    </div>
  );
}

/** The words of one scene. All eight share a cell, so the frame never changes height. */
function Chapter({ name, scene, on, lit }: { name: string; scene: (typeof SCENES)[number]; on: boolean; lit: boolean }) {
  const show = on && lit;
  // in: one after the other, on the film's clock; out: together and fast
  const part = (delay: number): { className: string; style: CSSProperties } => ({
    className: cn(
      "transition-[opacity,translate] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
      show ? "translate-y-0 opacity-100 duration-900" : "translate-y-5 opacity-0 duration-200 motion-reduce:translate-y-0",
    ),
    style: { transitionDelay: show ? `${delay}s` : "0s" },
  });
  const title = part(0.25);
  const before = part(0.55);
  const after = part(2.4);
  const head = part(2.8);
  return (
    <div className="grid items-end gap-x-12 gap-y-6 [grid-area:1/1] max-md:gap-y-4 md:grid-cols-12" inert={!on}>
      <div className="md:col-span-8 lg:col-span-8">
        <h3 {...title} className={cn(title.className, "max-w-[18ch] text-[clamp(1.75rem,min(4.6vw,8.4svh),5rem)] leading-[1] font-medium tracking-[-0.04em]")}>
          {name}
        </h3>
        <dl className="mt-[clamp(1rem,2.8svh,1.75rem)] grid max-w-[44rem] grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-[clamp(1.0625rem,1.35vw,1.375rem)] leading-snug">
          <div {...before} className={cn(before.className, "col-span-2 grid grid-cols-subgrid")}>
            <dt className="text-white/75">Before</dt>
            <dd className="text-white/85">{scene.before}</dd>
          </div>
          <div {...after} className={cn(after.className, "col-span-2 grid grid-cols-subgrid")}>
            <dt className="text-ice">After</dt>
            <dd className="font-medium text-white">{scene.after}</dd>
          </div>
        </dl>
      </div>
      <div className="md:col-span-4 lg:col-span-4 lg:ml-auto lg:min-w-[17rem]">
        <p {...head} className={cn(head.className, "text-[15px] text-ice")}>
          What we do
        </p>
        <ul className="mt-2 max-md:grid max-md:grid-cols-2 max-md:gap-x-4">
          {scene.covers.map((c, k) => {
            const item = part(2.9 + k * 0.12);
            return (
              <li key={c} {...item} className={cn(item.className, "border-t border-white/20 py-[clamp(0.4rem,1.1svh,0.65rem)] text-[16px] leading-snug max-md:text-[15px]")}>
                {c}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
