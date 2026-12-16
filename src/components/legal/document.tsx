import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { SmartLink } from "@/components/ui/smart-link";
import { accent, plain } from "@/components/ui/text/accent";
import { LEGAL_UPDATED, legalPages, type LegalBlock, type LegalPage } from "@/lib/legal";
import { CookieChoice } from "./cookie-choice";
import { Contents } from "./contents";

/**
 * Legal pages: made for reading, so nothing moves. The title, then the whole
 * document in a few plain sentences set large, then the full text at a
 * comfortable width with its contents alongside.
 */
export function LegalDocument({ page }: { page: LegalPage }) {
  const toc = page.sections.map(({ id, title }) => ({ id, title }));
  const others = legalPages.filter((p) => p.slug !== page.slug);
  return (
    <main className="bg-mist text-ink">
      <header id="top" className="container-x pt-[clamp(7rem,18svh,10.5rem)] max-md:pt-28">
        <h1 aria-label={plain(page.heading)} className="text-[clamp(2.75rem,8.4vw,8.5rem)] leading-[0.95] tracking-[-0.05em]">
          {accent(page.heading)}
        </h1>
        <p className="mt-5 text-[17px] text-slate">Last updated {LEGAL_UPDATED}</p>
      </header>

      <section aria-labelledby="in-short" className="container-x mt-[clamp(2.5rem,8svh,5rem)] grid gap-x-12 gap-y-4 lg:grid-cols-12">
        <h2 id="in-short" className="text-[17px] font-medium text-brand lg:col-span-3 lg:pt-2">
          In short
        </h2>
        <ul className="lg:col-span-9">
          {page.short.map((s) => (
            <li key={s} className="py-1.5 text-[clamp(1.375rem,2.5vw,2.375rem)] leading-[1.2] tracking-[-0.025em] max-md:py-2">
              {s}
            </li>
          ))}
        </ul>
      </section>

      <div className="container-x mt-[clamp(3rem,10svh,6.5rem)] grid gap-x-12 gap-y-8 border-t border-line pt-[clamp(2rem,6svh,4rem)] pb-[clamp(4rem,12svh,8rem)] max-md:pb-14 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <Contents items={toc} />
        </div>
        <div className="min-w-0 lg:col-span-9 xl:col-span-7">
          {page.sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-6 not-first:mt-[clamp(2.25rem,6svh,3.5rem)]">
              <h2 id={`${s.id}-title`} className="text-[clamp(1.5rem,2.1vw,2rem)] leading-[1.15] font-medium tracking-[-0.025em]">
                {s.title}
              </h2>
              <div className="mt-4 grid gap-4 text-[18px] leading-[1.65] text-slate max-md:text-[17px]">
                {s.body.map((b, i) => (
                  <Block key={i} block={b} />
                ))}
              </div>
            </section>
          ))}

          <nav aria-label="Other policies" className="mt-[clamp(3rem,9svh,5rem)] border-t border-line">
            {others.map((p) => (
              <SmartLink
                key={p.slug}
                href={`/${p.slug}`}
                className="group flex items-center justify-between gap-4 border-b border-line py-5 text-[clamp(1.25rem,1.8vw,1.625rem)] font-medium tracking-[-0.02em] transition-colors hover:text-brand focus-visible:text-brand"
              >
                {p.name}
                <ArrowRight size={22} aria-hidden className="shrink-0 transition-transform duration-300 group-hover:translate-x-1.5" />
              </SmartLink>
            ))}
          </nav>
        </div>
      </div>
    </main>
  );
}

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === "string") return <p>{linked(block)}</p>;
  if ("cookieChoice" in block) return <CookieChoice />;
  if ("list" in block)
    return (
      <ul className="grid list-disc gap-2 pl-5 marker:text-brand">
        {block.list.map((l) => (
          <li key={l} className="pl-1">
            {linked(l)}
          </li>
        ))}
      </ul>
    );
  const { head, rows } = block.table;
  return (
    // phones: every row becomes a short stack with its own labels, so nothing scrolls sideways
    <table className="w-full border-t border-line text-left text-[17px] leading-[1.5] max-md:block">
      <thead className="max-md:sr-only">
        <tr>
          {head.map((h) => (
            <th key={h} scope="col" className="border-b border-line py-3 pr-5 text-[16px] font-medium text-ink">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="max-md:block">
        {rows.map((r) => (
          <tr key={r[0]} className="align-top max-md:grid max-md:gap-1 max-md:border-b max-md:border-line max-md:py-4">
            {r.map((c, i) => (
              <td key={i} className="max-md:block md:border-b md:border-line md:py-3.5 md:pr-5 md:first:w-[30%] md:first:font-medium md:first:text-ink max-md:first:font-medium max-md:first:text-ink">
                {i > 0 && <span className="text-ink md:hidden">{head[i]}: </span>}
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** "[label](href)" becomes a link. */
function linked(text: string): ReactNode[] {
  return text.split(/(\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (!m) return part;
    return (
      <SmartLink
        key={i}
        href={m[2]}
        className="font-medium text-ink underline decoration-brand/50 decoration-1 underline-offset-4 transition-colors hover:text-brand hover:decoration-brand focus-visible:text-brand"
      >
        {m[1]}
      </SmartLink>
    );
  });
}
