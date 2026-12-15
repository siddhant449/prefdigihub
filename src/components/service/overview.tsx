"use client";

import { motion } from "motion/react";
import { ArrowUpRight, Mail, MessageSquareText, Search, ShoppingBag, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { serviceHref, services, type ServiceKey } from "@/lib/content";
import { servicePages } from "@/lib/service-pages";
import { plain } from "@/components/ui/text/accent";
import { cn } from "@/lib/utils";
import { useIntroReady } from "@/components/providers/intro";
import { SmartLink } from "@/components/ui/smart-link";
import { dur, ease } from "@/lib/motion";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";
import { Heading, Rise, pad2 } from "./parts";
import { Columns, Glow } from "@/components/ui/atmosphere";
import { LiveCard, Photo } from "@/components/ui/photo";

/** /services hero: the promise, and a numbered index that jumps to each chapter. */
export function ServicesHero() {
  const ready = useIntroReady();
  const reduce = useSafeReducedMotion();
  const enter = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: dur.md, ease: ease.out, delay },
  });
  return (
    <section id="top" className="relative overflow-hidden bg-mist pt-[clamp(6.5rem,15svh,9rem)] max-md:pt-24 pb-[clamp(2.5rem,7svh,4rem)] max-md:pb-9 text-ink">
      <Glow tone="ice" className="-top-[20vw] -right-[12vw] size-[60vw]" />
      <Glow tone="brand" className="top-[30%] -left-[24vw] size-[48vw]" drift={60} />
      <div className="relative container-x">
        <motion.div {...enter(0)} className="mono-label flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-slate">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-baseline gap-2">
              <li>
                <SmartLink href="/" className="transition-colors hover:text-ink focus-visible:text-ink">
                  Home
                </SmartLink>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-ink">
                Services
              </li>
            </ol>
          </nav>
          <p className="hidden sm:block">Seven disciplines · One system</p>
        </motion.div>

        <div className="mt-[clamp(2.5rem,8svh,5rem)] max-md:mt-7 grid gap-10 max-md:gap-6 lg:grid-cols-12 lg:items-end">
          <Heading
            as="h1"
            play={ready}
            lines={["Seven services,", "one *growth system*"]}
            className="text-[clamp(3rem,min(8vw,14svh),9.5rem)] leading-[0.92] tracking-[-0.055em] lg:col-span-8"
          />
          <motion.p {...enter(0.35)} className="max-w-[26rem] text-[clamp(1.05rem,1.25vw,1.2rem)] leading-relaxed text-slate lg:col-span-4 lg:justify-self-end">
            Search, social, paid media, email, web and lead generation, planned together and measured against the
            same goal: customers.
          </motion.p>
        </div>

        <motion.ol {...enter(0.5)} className="mt-[clamp(2rem,6svh,3.5rem)] max-md:mt-7 flex flex-wrap gap-x-6 gap-y-2 max-md:gap-x-4 max-md:gap-y-0 max-md:pt-2 border-t border-line pt-4">
          {services.map((s, i) => (
            <li key={s.key}>
              <a href={`#svc-${s.key}`} className="mono-label inline-flex min-h-10 items-center gap-2 text-ink transition-colors hover:text-brand focus-visible:text-brand">
                <span className="text-slate">{pad2(i + 1)}</span>
                {s.title}
              </a>
            </li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}

/**
 * The seven services as big paragraphs (Basement services): two columns, every
 * other block stepped down half a block (Exo Ape staircase). Each block opens
 * with a graded photo of the service in the real world, with a small live
 * card on it that comes and goes on a timer ("photo for context, code for
 * proof"), then one large sentence: the service name as the link and its
 * promise in a quieter tone. Equal weight for all seven.
 */
export function ServicesChapters() {
  return (
    <section aria-label="All services" className="relative overflow-clip border-t border-line bg-surface pt-[clamp(3.5rem,10svh,6rem)] max-md:pt-12 pb-[clamp(6rem,18svh,11rem)] max-md:pb-14 text-ink">
      <Columns count={6} />
      <Glow tone="teal" className="top-[35%] -right-[22vw] size-[48vw]" />
      <Glow tone="ice" className="-bottom-[14vw] -left-[18vw] size-[46vw]" drift={70} />
      <div className="relative container-x">
        <div className="grid gap-x-[clamp(2rem,5vw,6rem)] gap-y-[clamp(3.5rem,10svh,6.5rem)] max-md:gap-y-7 md:grid-cols-2">
          {services.map((s, i) => {
            const page = servicePages[s.key];
            const href = serviceHref[s.key];
            const promise = page ? page.hero.lines.join(" ") : s.summary;
            return (
              <article key={s.key} id={`svc-${s.key}`} className={cn("scroll-mt-28", i % 2 === 1 && "md:translate-y-[clamp(4rem,12svh,9rem)]")}>
                {SCENES[s.key] && <ChapterPhoto scene={SCENES[s.key]!} />}
                <Rise>
                  <p className="mono-label mt-[clamp(1.5rem,3.5svh,2.25rem)] max-md:mt-4 flex items-baseline gap-3 text-slate">
                    <span className="text-brand">{pad2(i + 1)}</span>
                    {s.tag}
                  </p>
                </Rise>
                <Rise delay={0.08}>
                  <h2 className="mt-4 max-md:mt-2 max-md:text-[1.5rem] font-display text-[clamp(1.9rem,2.9vw,3rem)] leading-[1.02] font-semibold tracking-[-0.04em]">
                    <SmartLink href={href} className="group/n relative text-ink">
                      {s.title}
                      <span aria-hidden className="absolute -bottom-0.5 left-0 h-[2px] w-full origin-left scale-x-0 bg-brand transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover/n:scale-x-100 group-focus-visible/n:scale-x-100" />
                    </SmartLink>{" "}
                    <span className="text-ink/45">{plain(promise)}</span>
                  </h2>
                </Rise>
                <Rise delay={0.14}>
                  <SmartLink
                    href={href}
                    className="group relative mt-6 max-md:mt-3 inline-flex items-center gap-2.5 text-[15px] font-semibold text-ink after:absolute after:-inset-x-2 after:-inset-y-3 transition-colors duration-300 hover:text-brand focus-visible:text-brand"
                  >
                    Explore {s.title}
                    <ArrowUpRight size={17} aria-hidden className="transition-transform duration-300 group-hover:rotate-45 group-focus-visible:rotate-45" />
                  </SmartLink>
                </Rise>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** one photo and one live card per service; files graded with scripts/grade-photo.py */
type Scene = { src: string; alt: string; position?: string; card: ReactNode };

function Site({ host }: { host: string }) {
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden className="grid size-5 place-items-center rounded-full bg-brand text-[12px] font-semibold text-white">
        Y
      </span>
      <span className="mono-label text-[12px] text-slate">{host}</span>
    </span>
  );
}

const SCENES: Partial<Record<ServiceKey, Scene>> = {
  seo: {
    src: "/media/svc-seo.webp",
    alt: "Street signs on a corner in a busy city",
    position: "50% 30%",
    card: (
      <span className="flex items-start gap-3">
        <Search size={15} strokeWidth={2} aria-hidden className="mt-0.5 shrink-0 text-brand" />
        <span>
          <Site host="yourbusiness.com" />
          <span className="mt-1 block font-semibold text-brand">The first result your customers see</span>
        </span>
      </span>
    ),
  },
  ai: {
    src: "/media/svc-ai.webp",
    alt: "A man at night, his face lit by the phone he is reading",
    position: "50% 30%",
    card: (
      <span className="flex items-start gap-3">
        <Sparkles size={15} strokeWidth={2} aria-hidden className="mt-0.5 shrink-0 text-brand" />
        <span>
          <span className="mono-label block text-[12px] text-slate">Answer</span>
          <span className="mt-1 block">
            A good fit is <span className="font-semibold text-brand">Your Business</span>, known for clear pricing.
          </span>
        </span>
      </span>
    ),
  },
  social: {
    src: "/media/svc-social.webp",
    alt: "A phone on a stand filming a product in a small home studio",
    position: "50% 45%",
    card: (
      <span>
        <span className="flex items-center gap-2">
          <span aria-hidden className="grid size-6 place-items-center rounded-full bg-brand text-[12px] font-semibold text-white">
            Y
          </span>
          <span className="font-semibold">@yourbusiness</span>
        </span>
        <span className="mt-1.5 block text-slate">New drop, filmed this morning. Link in bio.</span>
      </span>
    ),
  },
  performance: {
    src: "/media/svc-perf.webp",
    alt: "Delivered parcels waiting on a doorstep",
    position: "50% 60%",
    card: (
      <span className="flex items-center gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-white">
          <ShoppingBag size={15} strokeWidth={2} aria-hidden />
        </span>
        <span>
          <span className="block font-semibold">New order</span>
          <span className="block text-slate">From your search campaign</span>
        </span>
      </span>
    ),
  },
  email: {
    src: "/media/svc-email.webp",
    alt: "A phone, a camera and an iced coffee on a cafe table in the morning sun",
    position: "50% 55%",
    card: (
      <span className="flex items-start gap-3">
        <Mail size={15} strokeWidth={2} aria-hidden className="mt-0.5 shrink-0 text-brand" />
        <span>
          <span className="block font-semibold">Your Business</span>
          <span className="block text-slate">Early access starts now</span>
        </span>
      </span>
    ),
  },
  webdev: {
    src: "/media/svc-web.webp",
    alt: "A designer sketching a mobile layout on paper",
    position: "50% 50%",
    card: (
      <span className="block w-[15.5rem] max-w-full">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-full bg-line" />
          <span aria-hidden className="size-2 rounded-full bg-line" />
          <span aria-hidden className="size-2 rounded-full bg-line" />
          <span className="mono-label ml-2 text-[12px] text-slate">yourbusiness.com</span>
        </span>
        <span className="mt-2 flex items-center justify-between gap-3">
          <span className="font-semibold">Ready when you are</span>
          <span className="rounded-full bg-brand px-2.5 py-1 text-[12px] font-medium text-white">Get a quote</span>
        </span>
      </span>
    ),
  },
  leads: {
    src: "/media/svc-leads.webp",
    alt: "A florist taking a phone call and noting an order at her counter",
    position: "50% 40%",
    card: (
      <span className="flex items-center gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-white">
          <MessageSquareText size={15} strokeWidth={2} aria-hidden />
        </span>
        <span>
          <span className="block font-semibold">New enquiry</span>
          <span className="block text-slate">Quote request from your website</span>
        </span>
      </span>
    ),
  },
};

function ChapterPhoto({ scene }: { scene: Scene }) {
  return (
    <Photo
      src={scene.src}
      alt={scene.alt}
      ratio="16/10"
      position={scene.position}
      sizes="(min-width: 768px) 44vw, 92vw"
      className="w-full max-md:aspect-[2/1]!"
    >
      <LiveCard className="bottom-3 left-3 max-w-[calc(100%-1.5rem)] sm:bottom-5 sm:left-5 sm:max-w-[20rem]">
        {/* decorative: it comes and goes on a timer, the chapter text carries the meaning */}
        <span aria-hidden>{scene.card}</span>
      </LiveCard>
    </Photo>
  );
}
