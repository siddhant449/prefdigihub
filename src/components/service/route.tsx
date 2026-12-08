import type { Metadata } from "next";
import { services, type ServiceKey } from "@/lib/content";
import { servicePages, slugOf } from "@/lib/service-pages";
import { SITE_URL } from "@/lib/site";
import type { ServicePageProps } from "./pages/types";

/**
 * Shared body of the seven service routes (app/(site)/services/<slug>). Each
 * service has its own route file rather than one /services/[slug] catch-all,
 * so every page's client bundle holds only that service's sections instead
 * of all seven.
 */
function lookup(key: ServiceKey) {
  const service = services.find((s) => s.key === key)!;
  const page = servicePages[key]!;
  return { service, page, slug: slugOf(key) };
}

export function serviceMetadata(key: ServiceKey): Metadata {
  const { page, slug } = lookup(key);
  const { meta } = page;
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `/services/${slug}` },
    openGraph: { title: `${meta.title} | Pref Digi Hub`, description: meta.description, url: `/services/${slug}` },
  };
}

export function ServiceRoute({ serviceKey, Page }: { serviceKey: ServiceKey; Page: (p: ServicePageProps) => React.JSX.Element }) {
  const { service, page, slug } = lookup(serviceKey);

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
      <Page service={service} page={page} />
    </>
  );
}
