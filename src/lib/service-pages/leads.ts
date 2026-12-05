import type { ServicePage } from "./types";

/**
 * Lead Generation. Signature "lead-funnel": `signature.items` are the funnel
 * stages, widest first; `signature.tokens` is the "what's included" checklist.
 */
export const leads: ServicePage = {
  key: "leads",
  meta: {
    title: "Lead Generation Services",
    description:
      "Lead generation across Google, Meta and LinkedIn: audience research, campaigns, landing pages, lead capture, conversion tracking and lead quality analysis.",
  },
  hero: {
    tags: ["Leads", "Paid acquisition", "Landing pages", "Tracking"],
    lines: ["Turn your marketing", "into a steady flow", "of *qualified leads*."],
    sub: "Targeted campaigns built to attract the right audience, capture demand and turn interest into real conversations with your sales team.",
    chips: ["Google Ads", "Meta Ads", "LinkedIn Ads", "Landing pages", "Lead quality"],
    primary: "Get your free lead gen audit",
  },
  intro: {
    label: "The foundation",
    lines: ["Leads aren't clicks.", "They're *conversations*."],
    body: "Lead generation turns attention into an enquiry, a call, a form, a WhatsApp chat or a demo request: a real opportunity your team can follow up. We build the whole path, not just the ad.",
    points: [
      { title: "Attract", text: "Reach audiences relevant to your products, services and goals." },
      { title: "Engage", text: "Messaging and offers that give prospects a clear reason to take the next step." },
      { title: "Capture", text: "Landing pages, forms, calls and demos that turn interest into enquiries." },
      { title: "Qualify", text: "Lead quality measured against what your sales team actually closes." },
    ],
  },
  offerings: {
    label: "What we do",
    lines: ["A lead generation", "*engine*, end to end"],
    body: "Strategy, channels, landing pages and tracking combined around your business model and sales process.",
    items: [
      { label: "Audience Research", title: "Know exactly who you're looking for.", text: "Audiences built around intent, demographics, interests and business characteristics, so budget goes to people likely to buy." },
      { label: "Lead Gen Strategy", title: "A plan built around your sales process.", text: "Offers, channels, conversion points and campaign structure defined before a single ad goes live." },
      { label: "Google Ads", title: "Capture demand that's already searching.", text: "Search and paid campaigns aligned to your offers and conversion goals, focused on high-intent queries." },
      { label: "Meta Ads", title: "Reach people before they search.", text: "Facebook and Instagram campaigns with creative and targeting built around enquiry generation." },
      { label: "LinkedIn Ads", title: "Reach decision-makers directly.", text: "B2B campaigns that target professionals by role, industry and company, built for qualified business enquiries." },
      { label: "Landing Pages", title: "Pages designed for one action.", text: "Landing page recommendations and builds with focused messaging, clear offers and frictionless forms." },
      { label: "Lead Capture", title: "Every enquiry caught and routed.", text: "Forms, calls, WhatsApp and demo requests set up so no opportunity slips through." },
      { label: "Conversion Tracking", title: "Know which campaign brought which lead.", text: "Tracking configured around the conversion actions that matter, so every decision is based on clean data." },
      { label: "Lead Quality Analysis", title: "Better leads, not just more leads.", text: "Campaign and sales feedback used to refine targeting, offers and qualification criteria over time." },
      { label: "Reporting", title: "Performance you can read at a glance.", text: "Leads, cost per lead, conversion and channel performance reported clearly, with what we're changing next." },
    ],
  },
  signature: {
    kind: "lead-funnel",
    label: "The lead funnel",
    lines: ["From a stranger", "to a *sales conversation*"],
    body: "Every stage narrows the audience and raises the intent. We build and measure each one, so you can see where leads come from and where they drop off.",
    items: [
      { title: "Attract", text: "The right audience sees you on the channels they use." },
      { title: "Engage", text: "A relevant offer gives them a reason to click." },
      { title: "Capture", text: "A focused page turns the click into an enquiry." },
      { title: "Qualify", text: "Lead quality is checked against what sales closes." },
      { title: "Convert", text: "Your team picks up a warm, qualified conversation." },
    ],
    tokens: [
      "Audience research",
      "Lead generation strategy",
      "Campaign structure",
      "Google Ads campaigns",
      "Meta Ads campaigns",
      "LinkedIn Ads campaigns",
      "Ad creative direction",
      "Landing page recommendations",
      "Lead capture setup",
      "Conversion tracking",
      "Performance monitoring",
      "Campaign optimization",
      "Lead quality analysis",
      "Reporting and insights",
    ],
  },
  process: {
    label: "How it works",
    lines: ["A system that gets", "*sharper* every week"],
    body: "Set up properly, launch with intent, then let real data guide every improvement.",
    steps: [
      { title: "Research", text: "Understand your business, audience, offer, sales process and conversion points." },
      { title: "Set up", text: "Campaign structure, landing pages, lead capture and tracking built before launch." },
      { title: "Launch", text: "Targeted campaigns go live with conversion-focused messaging and creative." },
      { title: "Optimize", text: "Targeting, creative, pages and budget refined using performance and sales feedback." },
    ],
  },
  focus: {
    kind: "industries",
    label: "Who it's for",
    lines: ["Built for businesses that", "run on *enquiries*"],
    body: "Different industries need different audiences, offers and journeys. We adapt the approach to yours.",
    items: [
      { title: "Real estate", text: "viewings and buyer enquiries" },
      { title: "Healthcare", text: "appointment requests" },
      { title: "Education", text: "course and admission enquiries" },
      { title: "Logistics and freight", text: "quote requests" },
      { title: "Professional services", text: "consultations" },
      { title: "Home services", text: "service calls and quotes" },
      { title: "Beauty and wellness", text: "bookings" },
      { title: "B2B and SaaS", text: "demos and trials" },
    ],
  },
  why: {
    label: "Why Pref Digi Hub",
    lines: ["Leads your sales team", "will *thank* you for"],
    body: "We measure success by the quality of the conversations we create, not the volume of form fills.",
    items: [
      { title: "More qualified enquiries", text: "Acquisition focused on relevant audiences and real intent." },
      { title: "Sharper targeting", text: "Audiences built from intent, demographics, interests and business data." },
      { title: "A consistent flow", text: "A repeatable system, instead of relying on referrals alone." },
      { title: "Pages built to convert", text: "Landing pages, offers and messaging aligned around one action." },
      { title: "Measurable performance", text: "Leads, conversions and cost per lead tracked with clean data." },
      { title: "Continuous optimization", text: "Targeting, creative and budget improved as the data comes in." },
    ],
  },
  proof: "tesse",
  faqs: [
    { q: "How does your lead generation service work?", a: "We start with strategy and audience research, build the campaign structure, landing pages and tracking, launch on the right channels, then optimize based on performance and sales feedback." },
    { q: "Which platforms do you use?", a: "Depending on your audience and goals, Google Ads, Meta Ads and LinkedIn Ads, supported by landing pages and conversion tracking." },
    { q: "Can you generate B2B leads?", a: "Yes. B2B campaigns can target business audiences and decision-makers by role, industry and company, with offers built around your sales cycle." },
    { q: "Do you create landing pages?", a: "Yes. Landing page recommendations and conversion-focused page builds are part of the wider lead generation approach." },
    { q: "How do you improve lead quality?", a: "We refine audience targeting, search intent, creative, offers, landing page messaging and conversion criteria, using campaign data and feedback from your sales team." },
    { q: "How long does it take to start getting leads?", a: "It varies by market, offer, audience, budget and platform. Early campaign data shows where to optimize; we don't promise a fixed timeline." },
    { q: "How much should I spend on lead generation?", a: "There's no single right budget. It depends on your market, customer value, competition, platform costs and sales capacity. We start with a sensible test budget and scale what's measurably working." },
  ],
  cta: {
    lines: ["Ready for leads that", "turn into *revenue*?"],
    body: "Tell us about your business and your sales process. We'll show you where qualified leads are being missed and how to capture them.",
    primary: "Get my free lead gen audit",
    secondary: "Talk to a lead gen strategist",
  },
};
