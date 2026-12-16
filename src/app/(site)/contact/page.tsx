import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Suspense } from "react";
import { ContactOpening } from "@/components/contact/opening";
import { emailText, questions } from "@/lib/contact-page";
import { contact } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

const description =
  "Tell Pref Digi Hub what you're working towards. Real people, clear advice and no pressure to commit. Send an enquiry, call, email or message us on WhatsApp.";

export const metadata: Metadata = {
  title: "Contact Us | Pref Digi Hub",
  description,
  alternates: { canonical: "/contact" },
  openGraph: { title: "Contact Pref Digi Hub", description, url: "/contact" },
};

const ContactEnquiry = dynamic(() => import("@/components/contact/enquiry").then((m) => m.ContactEnquiry));
const ContactNextSteps = dynamic(() => import("@/components/contact/next-steps").then((m) => m.ContactNextSteps));
const ContactDirect = dynamic(() => import("@/components/contact/direct").then((m) => m.ContactDirect));
const ContactQuestions = dynamic(() => import("@/components/contact/questions").then((m) => m.ContactQuestions));

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      name: "Contact Pref Digi Hub",
      url: `${SITE_URL}/contact`,
      mainEntity: {
        "@type": "Organization",
        name: "Pref Digi Hub",
        url: SITE_URL,
        email: emailText,
        telephone: contact.phone,
        address: {
          "@type": "PostalAddress",
          streetAddress: "705, Merlin Pentagon, Mahalaxmi Cross Roads",
          addressLocality: "Ahmedabad",
          postalCode: "380007",
          addressCountry: "IN",
        },
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: questions.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export default function ContactPage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ContactOpening />
      <Suspense>
        <ContactEnquiry />
      </Suspense>
      <Suspense>
        <ContactNextSteps />
      </Suspense>
      <Suspense>
        <ContactDirect />
      </Suspense>
      <Suspense>
        <ContactQuestions />
      </Suspense>
    </main>
  );
}
