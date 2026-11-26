/**
 * Hero "Your business" card: the industries a visitor can pick and the
 * questions people ask in each one. Location-free on purpose: the agency
 * targets businesses globally.
 */

import { contact } from "@/lib/content";

export type IndustryKey = "dental" | "logistics" | "realestate" | "store" | "education";

export const industries: Record<IndustryKey, { label: string; business: string; queries: string[] }> = {
  dental: {
    label: "Dental clinic",
    business: "Your dental clinic",
    queries: [
      "Best dentist near me?",
      "Who does painless root canals?",
      "Dental clinic open on Sunday",
      "Saw your reel. Do you do braces?",
      "Teeth whitening that actually lasts",
      "How much do dental implants cost?",
    ],
  },
  logistics: {
    label: "Logistics",
    business: "Your logistics company",
    queries: [
      "Best freight forwarder for small businesses?",
      "Who ships internationally the fastest?",
      "Freight forwarder near me",
      "Saw your reel. Do you ship overseas?",
      "Door to door cargo with tracking",
      "Who handles customs clearance?",
    ],
  },
  realestate: {
    label: "Real estate",
    business: "Your real estate firm",
    queries: [
      "Best real estate agent near me?",
      "Which developer has the best payment plan?",
      "Ready to move apartments for sale",
      "Saw your reel. Is the villa still available?",
      "Two bedroom flats with a good view",
      "Off plan projects worth buying",
    ],
  },
  store: {
    label: "Online store",
    business: "Your online store",
    queries: [
      "Best online gifting store?",
      "Which brand has the best reviews?",
      "Same day gift delivery near me",
      "Saw your reel. Is this in stock?",
      "Handmade jewellery I can order online",
      "Gift hampers delivered to the door",
    ],
  },
  education: {
    label: "Education",
    business: "Your academy",
    queries: [
      "Best IELTS coaching online?",
      "Which institute has weekend classes?",
      "Coding classes for kids near me",
      "Saw your reel. When is the next batch?",
      "Study abroad consultant with good reviews",
      "Which academy has the best results?",
    ],
  },
};

// One source of truth for the WhatsApp link.
export const whatsapp = contact.whatsapp;
