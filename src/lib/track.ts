declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Tells Google Tag Manager that something happened (Custom Event triggers pick
 * it up by name). Never pass names, emails, phone numbers or anything a person
 * typed in: the cookie choice decides what Google may do with the rest.
 */
export function track(event: "audit_request" | "contact_enquiry" | "newsletter_signup" | "consent_update", data?: Record<string, string>) {
  (window.dataLayer ??= []).push({ event, ...data });
}
