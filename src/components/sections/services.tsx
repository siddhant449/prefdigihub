"use client";

import { motion } from "motion/react";
import {
  ArrowUpRight,
  Code2,
  Mail,
  MessageSquareText,
  Search,
  Share2,
  Target,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { serviceHref, services, type Service, type ServiceKey } from "@/lib/content";
import { cn } from "@/lib/utils";
import { dur, ease, inViewMargin } from "@/lib/motion";
import { LineReveal } from "@/components/ui/text/line-reveal";
import { ServiceVisual } from "@/components/visuals/service-visuals";
import { SectionHead } from "@/components/ui/section-head";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * 02 Services as a bento grid: all seven services visible at once, nothing
 * hidden behind a click, so they are easy to scan and compare.
 * Every card: the service's live product mock, mono index + icon, title with a
 * serif accent, one-line summary, what's included, and "Learn more about X"
 * (client requirement) linking to the service page. The whole card is the link
 * target; hover lifts it and turns the arrow brand blue.
 * Desktop: 3 columns, SEO and Lead Generation span two (side-by-side layout).
 * Tablet: 2 columns. Phone: one column.
 */
const ICON: Record<ServiceKey, LucideIcon> = {
  seo: Search,
  ai: MessageSquareText,
  social: Share2,
  performance: TrendingUp,
  email: Mail,
  webdev: Code2,
  leads: Target,
};

/** cards that span two columns on desktop (their mock sits beside the text) */
const WIDE: ServiceKey[] = ["seo", "leads"];

const num = (i: number) => String(i + 1).padStart(2, "0");

/** "Lead Generation" -> Lead <serif italic>Generation</serif>; single words stay sans. */
function AccentTitle({ title }: { title: string }): ReactNode {
  const i = title.lastIndexOf(" ");
  if (i < 0) return title;
  return (
    <>
      {title.slice(0, i)} <span className="em-serif text-brand">{title.slice(i + 1)}</span>
    </>
  );
}

export function Services() {
  const reduce = useSafeReducedMotion();

  return (
    <section id="services" className="relative scroll-mt-24 bg-mist pt-[clamp(3.5rem,9svh,6rem)] pb-[clamp(5rem,14svh,10rem)] text-ink">
      <div className="container-x">
        <SectionHead index="02" label="Services" note="Seven disciplines, one system" />
        <div className="mt-[clamp(2rem,6svh,4rem)] grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <LineReveal
              className="text-[clamp(2.25rem,min(4.6vw,8svh),5rem)] leading-[1.02] tracking-[-0.04em]"
              lines={[
                "Everything you need",
                <span key="2">
                  to build <span className="em-serif text-brand">digital growth</span>
                </span>,
              ]}
            />
          </div>
          <motion.p
            className="max-w-[26rem] text-[17px] leading-relaxed text-slate lg:col-span-4 lg:justify-self-end"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: inViewMargin }}
            transition={{ duration: dur.md, ease: ease.out, delay: 0.2 }}
          >
            Seven services that work as one system. Every one is planned, run and measured by the same team.
          </motion.p>
        </div>

        <ul className="mt-[clamp(2.5rem,7svh,5rem)] grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {services.map((s, i) => (
            <ServiceCard key={s.key} service={s} index={i} reduce={reduce} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function ServiceCard({ service: s, index, reduce }: { service: Service; index: number; reduce: boolean }) {
  const Icon = ICON[s.key];
  const wide = WIDE.includes(s.key);

  return (
    <motion.li
      className={cn(wide && "md:col-span-2 lg:col-span-2", s.key === "leads" && "md:col-span-1")}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: inViewMargin }}
      transition={{ duration: dur.lg, ease: ease.out, delay: (index % 3) * 0.08 }}
    >
      <article
        className={cn(
          // the whole card lifts on hover/focus-within; colours set on the card itself
          "group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-line bg-surface p-2 transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]",
          "hover:-translate-y-1 hover:border-brand/40 hover:shadow-[var(--shadow-card)] focus-within:-translate-y-1 focus-within:border-brand/40 focus-within:shadow-[var(--shadow-card)]",
          wide && "lg:grid lg:grid-cols-2 lg:gap-2",
        )}
      >
        {/* the live product mock (stays light in night mode, like a screenshot) */}
        <div
          className={cn(
            "keep-light relative overflow-hidden rounded-[22px] bg-mist",
            wide ? "h-[clamp(12rem,24vw,16rem)] lg:h-auto lg:min-h-[19rem]" : "h-[clamp(12rem,22vw,15rem)]",
          )}
        >
          <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.03]">
            <ServiceVisual service={s.key} />
          </div>
        </div>

        <div className={cn("flex flex-1 flex-col px-4 pt-5 pb-4 sm:px-5", wide && "lg:justify-center lg:px-7")}>
          <div className="flex items-center justify-between gap-4">
            <span className="mono-label text-slate">({num(index)})</span>
            <span className="grid size-10 place-items-center rounded-full border border-line text-brand transition-colors duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-white">
              <Icon size={18} aria-hidden />
            </span>
          </div>

          <h3 className="mt-3 font-display text-[clamp(1.6rem,2.2vw,2.1rem)] leading-[1.05] font-medium tracking-[-0.03em]">
            <AccentTitle title={s.title} />
          </h3>
          <p className="mono-label mt-2 text-brand">{s.tag}</p>
          <p className="mt-3 text-[16px] leading-relaxed text-slate">{wide ? s.summary : s.short}</p>

          <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${s.title} includes`}>
            {s.features.map((f) => (
              <li key={f} className="rounded-full border border-line bg-mist px-3 py-1 text-[14px] text-ink">
                {f}
              </li>
            ))}
          </ul>

          <div className="mt-auto pt-5">
            <a
              href={serviceHref[s.key]}
              className="inline-flex items-center gap-2 rounded-full py-1 text-[15px] font-semibold text-ink transition-colors hover:text-brand focus-visible:text-brand after:absolute after:inset-0 after:rounded-[28px] after:content-['']"
            >
              Learn more about {s.title}
              <span className="grid size-8 place-items-center rounded-full bg-ink text-on-ink transition-[transform,background-color] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:rotate-45 group-hover:bg-brand group-hover:text-white">
                <ArrowUpRight size={15} aria-hidden />
              </span>
            </a>
          </div>
        </div>
      </article>
    </motion.li>
  );
}
