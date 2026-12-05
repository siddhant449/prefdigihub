"use client";

import { ArrowUpRight, Phone } from "lucide-react";
import type { Service } from "@/lib/content";
import type { ServicePage } from "@/lib/service-pages";
import { contact } from "@/lib/content";
import { useAudit } from "@/components/providers/audit-modal";
import { Button } from "@/components/ui/button";
import { Heading, Rise } from "./parts";

/** Service page close: the page's own question. */
export function ServiceCta({ service, page }: { service: Service; page: ServicePage }) {
  return <PageCta {...page.cta} topic={service.title} />;
}

/**
 * Inner-page closing call (About, Services, each service): the page's question
 * in giant centered type and two ways to answer it. Separate from the home
 * page's closing section on purpose.
 */
export function PageCta({
  lines,
  body,
  primary,
  secondary,
  topic,
}: {
  lines: string[];
  body: string;
  primary: string;
  secondary: string;
  /** preselects the audit form's service; omit for a general enquiry */
  topic?: string;
}) {
  const { open } = useAudit();
  const cta = { lines, body, primary, secondary };
  return (
    <section id="contact" className="relative overflow-hidden bg-mist py-[clamp(5rem,15svh,10rem)] text-ink">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%]"
        style={{ background: "radial-gradient(60% 60% at 50% 100%, rgba(167,227,242,0.45), transparent 70%)" }}
      />
      <div className="container-x relative flex flex-col items-center text-center">
        <Rise>
          <p className="mono-label flex items-center gap-2 text-slate">
            <span aria-hidden className="size-1.5 rounded-full bg-teal" />
            Next step
          </p>
        </Rise>
        <Heading
          lines={cta.lines}
          className="mt-5 text-[clamp(2.6rem,min(6.6vw,10svh),7.5rem)] leading-[0.96] tracking-[-0.05em]"
        />
        <Rise delay={0.2}>
          <p className="mx-auto mt-6 max-w-[36rem] text-[17px] leading-relaxed text-slate">{cta.body}</p>
        </Rise>
        <Rise delay={0.3} className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Button variant="dark" icon={<ArrowUpRight size={18} />} onClick={() => open(topic)}>
            {cta.primary}
          </Button>
          <Button variant="outline" href={contact.phoneHref} icon={<Phone size={16} />}>
            {cta.secondary}
          </Button>
        </Rise>
        <Rise delay={0.4}>
          <p className="mono-label mt-8 text-slate">Working with businesses globally</p>
        </Rise>
      </div>
    </section>
  );
}
