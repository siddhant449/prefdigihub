import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { builtSlugs, serviceBySlug } from "@/lib/service-pages";
import { ServicePageView } from "@/components/service/service-page";
import { SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return builtSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const found = serviceBySlug(slug);
  if (!found) return {};
  const { meta } = found.page;
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `/services/${slug}` },
    openGraph: { title: `${meta.title} | Pref Digi Hub`, description: meta.description, url: `/services/${slug}` },
  };
}

export default async function ServiceRoute({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const found = serviceBySlug(slug);
  if (!found) notFound();
  const { service, page } = found;

  // FAQ + service structured data for search and AI answers
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: service.title,
        description: page.meta.description,
        provider: { "@type": "Organization", name: "Pref Digi Hub", url: SITE_URL },
        areaServed: "Worldwide",
        url: `${SITE_URL}/services/${slug}`,
      },
      {
        "@type": "FAQPage",
        mainEntity: page.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ServicePageView serviceKey={service.key} />
    </>
  );
}
