import type { ServicePage } from "./types";

/**
 * Web Development. Signature "web-chain": `signature.tokens` are
 * "Name: what the website gives it"; the first is the hub (the website), the
 * rest are its connections, the last being the outcome (leads);
 * `signature.items` is the after-launch care list.
 */
export const webdev: ServicePage = {
  key: "webdev",
  meta: {
    title: "Web Development Services",
    description:
      "Fast, responsive, SEO-ready websites built to convert: business sites, WordPress, Shopify and WooCommerce stores, landing pages, redesigns and ongoing maintenance.",
  },
  hero: {
    tags: ["Web", "UX", "Performance", "Growth"],
    lines: ["Websites built to", "perform, convert", "and *grow*."],
    sub: "Fast, responsive and conversion-focused websites designed around your business goals, ready for users, for search and for everything your marketing will ask of them.",
    chips: ["Responsive", "Performance-focused", "SEO-ready", "Conversion-focused"],
    primary: "Get your free website review",
  },
  intro: {
    label: "Why it matters",
    lines: ["A website should do more", "than *look good*."],
    body: "Your website is often the first conversation a customer has with your business. We build it to make a strong first impression and to carry visibility, usability, speed and conversion from day one.",
    points: [
      { title: "Responsive", text: "Works smoothly on phones, tablets and desktops, with touch-friendly layouts that feel native." },
      { title: "Fast", text: "Lean assets and performance-focused implementation, with Core Web Vitals in mind throughout." },
      { title: "SEO-ready", text: "Clean structure, semantic markup and crawlable pages, so search engines understand what you offer." },
      { title: "Conversion-focused", text: "Every page designed around the actions that matter to your business." },
    ],
  },
  offerings: {
    label: "What we build",
    lines: ["Web development built", "around *your business*"],
    body: "From brand websites to online stores and custom functionality, built on the platform that fits how you work.",
    items: [
      { label: "Business Websites", title: "A professional home for your brand.", text: "Websites built around your brand, services, audience and objectives, with a clear path from first visit to enquiry." },
      { label: "WordPress", title: "Flexible sites your team can manage.", text: "Custom WordPress websites with easy content management, responsive design and performance built in." },
      { label: "eCommerce", title: "Stores designed to sell.", text: "Product architecture, checkout flows and scalable functionality for online stores focused on conversion." },
      { label: "WooCommerce", title: "Commerce inside WordPress.", text: "Custom WooCommerce experiences designed for product discovery, conversion and easier store management." },
      { label: "Shopify", title: "Storefronts that show products at their best.", text: "Modern Shopify stores built around user experience, product presentation and a smooth path to checkout." },
      { label: "Custom Development", title: "When off-the-shelf isn't enough.", text: "Tailored functionality, integrations and workflows for businesses that need more than a template can give." },
      { label: "Landing Pages", title: "One page, one goal.", text: "Focused landing pages for products, offers and ad campaigns, built to turn paid traffic into enquiries." },
      { label: "Website Redesign", title: "A modern rebuild of what you have.", text: "Outdated, slow or underperforming sites rebuilt into responsive, conversion-focused experiences around today's business." },
      { label: "Website Maintenance", title: "Care that keeps it running.", text: "Updates, security, backups, technical fixes and ongoing performance improvements after launch." },
    ],
  },
  signature: {
    kind: "web-chain",
    label: "Built for marketing",
    lines: ["Built for marketing", "from *day one*."],
    body: "We build with the rest of your growth stack in mind, so development, SEO, paid ads, analytics and conversion work together instead of as disconnected pieces.",
    tokens: [
      "Website: Where every channel lands",
      "SEO: Clean structure, fast pages and markup search engines can read",
      "Ads: Landing pages that load fast and keep the ad's promise",
      "Social: Pages that share well, with pixels in place from launch",
      "Email: Forms and sign-ups that feed your lists and automations",
      "Analytics: Events and conversions tracked from the first visit",
      "Leads: Enquiries routed to your inbox or CRM, ready for follow-up",
    ],
    items: [
      { title: "Website updates", text: "Content and functionality kept current as your business changes." },
      { title: "Security monitoring", text: "Ongoing security checks and technical hygiene." },
      { title: "Backups", text: "Regular backups that protect your content and data." },
      { title: "Plugin and CMS updates", text: "Your platform kept maintained and compatible." },
      { title: "Performance tuning", text: "Find and fix what slows the experience down." },
      { title: "Fixes and support", text: "Technical issues resolved before they cost you customers." },
    ],
  },
  process: {
    label: "How we build",
    lines: ["From first idea", "to *live website*"],
    body: "A clear scope, a sitemap everyone agrees on and a build that's tested before launch.",
    steps: [
      { title: "Discover", text: "Understand your business, audience, competitors and objectives." },
      { title: "Plan", text: "Define structure, sitemap, content needs and user journeys." },
      { title: "Design", text: "Page layouts, visual direction and the user experience." },
      { title: "Build", text: "Develop, integrate, test and optimize across devices." },
      { title: "Launch and grow", text: "Go live, then keep improving performance and conversion." },
    ],
  },
  focus: {
    kind: "industries",
    label: "Choose your build",
    lines: ["What kind of website", "do you *need*?"],
    body: "Every build starts from what the website has to do for your business.",
    items: [
      { title: "Business website", text: "for service firms" },
      { title: "Corporate website", text: "for growing organizations" },
      { title: "eCommerce store", text: "for selling online" },
      { title: "Landing page", text: "for campaigns" },
      { title: "Service website", text: "for many services" },
      { title: "Web application", text: "for custom workflows" },
    ],
  },
  why: {
    label: "Why Pref Digi Hub",
    lines: ["Built by a team that", "also *markets* it"],
    body: "We run SEO, ads and email too, so we build websites that are ready for the work that comes after launch.",
    items: [
      { title: "Marketing-ready builds", text: "Analytics, conversion tracking and lead forms set up from the start." },
      { title: "SEO foundations", text: "Clean URLs, semantic HTML, heading hierarchy and structured data." },
      { title: "Performance first", text: "Fast loading and Core Web Vitals considered throughout development." },
      { title: "Accessible and responsive", text: "Layouts that work for every visitor on every screen." },
      { title: "Easy to manage", text: "A CMS your team can update without calling a developer." },
      { title: "Support after launch", text: "Maintenance and improvements, not a handover and goodbye." },
    ],
  },
  faqs: [
    { q: "How long does website development take?", a: "It depends on the number of pages, content, functionality, integrations and approval cycles. We define a clear scope and timeline during discovery, before the build starts." },
    { q: "Do you build WordPress websites?", a: "Yes. We build custom WordPress websites with responsive design, flexible content management and performance-conscious implementation." },
    { q: "Can you build an eCommerce website?", a: "Yes. We work with Shopify and WooCommerce, and build custom functionality where a store needs it." },
    { q: "Can you redesign my existing website?", a: "Yes. We audit the current experience, then redesign or rebuild it around today's business, UX, performance and marketing needs." },
    { q: "Will my website work on mobile?", a: "Yes. Responsive behavior is part of design and development from the start, so the experience adapts across modern screen sizes." },
    { q: "Is SEO included with web development?", a: "Every site we build has SEO-ready foundations. Ongoing SEO, such as content and authority building, is available as a separate service." },
    { q: "Can you set up analytics and tracking?", a: "Yes. Analytics, conversion tracking and related measurement tools are integrated based on your requirements." },
    { q: "Do you provide maintenance after launch?", a: "Yes. Maintenance can include updates, backups, security support, bug fixes and ongoing performance improvements." },
  ],
  cta: {
    lines: ["Ready for a website that", "works as hard as *you do*?"],
    body: "Tell us about your business and your current site. We'll show you what a faster, clearer, better-converting website could look like.",
    primary: "Start my website project",
    secondary: "Book a free consultation",
  },
};
