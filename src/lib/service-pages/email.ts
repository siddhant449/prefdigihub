import type { ServicePage } from "./types";

/**
 * Email Marketing. Signature "email-programs": `signature.items` are the six
 * lifecycle programs; `signature.tokens` holds each program's three-step path,
 * index-aligned with items, written "Trigger > Step > Step".
 */
export const email: ServicePage = {
  key: "email",
  meta: {
    title: "Email Marketing Services",
    description:
      "Email strategy, automation, segmentation, template design and testing. Lifecycle email programs that nurture leads, keep customers close and drive repeat revenue.",
  },
  hero: {
    tags: ["Email", "Automation", "Retention", "Growth"],
    lines: ["Emails that convert.", "Relationships", "that *grow*."],
    sub: "Strategic email built around your audience, your data and your goals: nurture leads, strengthen customer relationships and turn every inbox into a reason to come back.",
    chips: ["Campaign strategy", "Smart automation", "Audience segmentation", "Template design", "Performance tracking"],
    primary: "Get your free email audit",
  },
  intro: {
    label: "More than a broadcast",
    lines: ["Email isn't a newsletter.", "It's a *relationship*."],
    body: "The inbox is one of the few channels you own. Used well, email nurtures prospects, supports retention and keeps every message relevant to where each person is in their journey.",
    points: [
      { title: "Know who you're writing to", text: "Segments built from real customer and engagement signals, not one list for everyone." },
      { title: "Say something worth opening", text: "Clear, useful content and offers matched to each stage of the relationship." },
      { title: "Land at the right moment", text: "Automated journeys that respond to what people do, not a fixed send calendar." },
      { title: "Learn from every send", text: "Clicks, conversions and deliverability tracked so each campaign improves the next." },
    ],
  },
  offerings: {
    label: "What we do",
    lines: ["Email marketing that", "moves people to *act*"],
    body: "Planning, audience, content, automation and measurement, connected so every message has a job and every result feeds the next decision.",
    items: [
      { label: "Campaign Strategy", title: "Campaigns planned around real goals.", text: "We plan campaigns around business objectives, audience intent and lifecycle stages, so each send has a clear purpose and a next step." },
      { label: "Email Automation", title: "Journeys that run while you work.", text: "Welcome, nurture, follow-up, re-engagement and lifecycle journeys triggered by what your customers actually do." },
      { label: "Audience Segmentation", title: "The right message for each group.", text: "Subscribers grouped by meaningful characteristics and engagement signals, so communication stays relevant instead of generic." },
      { label: "Template Design", title: "Templates that look like your brand.", text: "Responsive, brand-aligned email templates designed for clarity on every screen and a single focused call to action." },
      { label: "A/B Testing", title: "Learn what resonates, then do more of it.", text: "Subject lines, messaging, layouts and calls to action tested methodically, so decisions come from evidence instead of guesswork." },
      { label: "List Management", title: "A healthy list is a responsive list.", text: "Subscriber data organized, cleaned and maintained for better targeting, better hygiene and better engagement." },
      { label: "List Building", title: "Grow your list the right way.", text: "Permission-based acquisition through forms, landing pages, lead magnets and relevant channels, built to keep growing sustainably." },
      { label: "Deliverability", title: "Make it to the inbox, not the spam folder.", text: "Authentication, sending patterns, list quality and engagement practices reviewed so your emails reach the people who asked for them." },
      { label: "CRM Integration", title: "Email connected to the rest of your data.", text: "Customer and marketing data connected where your technology stack supports it, so automations can respond to real signals." },
      { label: "Performance Analytics", title: "Signals turned into next steps.", text: "Engagement, conversion and list health tracked and translated into practical opportunities for improvement." },
    ],
  },
  signature: {
    kind: "email-programs",
    label: "Email programs",
    lines: ["One relationship,", "six *conversations*"],
    body: "Every stage of the customer relationship needs a different message. These are the programs we build, each started by something your customer does.",
    items: [
      { title: "Welcome series", text: "Introduce new subscribers to your brand and guide them to a relevant first action." },
      { title: "Lead nurturing", text: "Educate prospects with useful content until they're ready for a conversation." },
      { title: "Promotional emails", text: "Offers, launches and seasonal moments sent to the people they're relevant to." },
      { title: "Product updates", text: "Keep customers informed about new services, changes and improvements." },
      { title: "Re-engagement", text: "Reconnect with inactive subscribers through carefully planned messages." },
      { title: "Customer retention", text: "Lifecycle communication that strengthens relationships and encourages repeat business." },
    ],
    tokens: [
      "Subscribes > Welcome > Engage",
      "Becomes a lead > Educate > Act",
      "Sees an offer > Click > Buy",
      "Product changes > Inform > Return",
      "Goes quiet > Reconnect > Engage",
      "Buys > Value > Retain",
    ],
  },
  process: {
    label: "How we work",
    lines: ["From first signup", "to *loyal customer*"],
    body: "A connected process from acquisition to segmentation, automation and follow-up.",
    steps: [
      { title: "Audit", text: "Review your campaigns, automations, list, templates and data to find what's working and what isn't." },
      { title: "Acquire", text: "Build permission-based signup points through forms, landing pages and relevant channels." },
      { title: "Segment", text: "Group subscribers by characteristics and engagement so each message fits." },
      { title: "Automate", text: "Build timely journeys for every lifecycle stage, from welcome to win-back." },
      { title: "Improve", text: "Test, measure and refine content, timing and targeting with every send." },
    ],
  },
  focus: {
    kind: "measures",
    label: "Measure what matters",
    lines: ["Reporting beyond", "the *open rate*"],
    body: "Opens are a signal, not the goal. We connect email reporting to the actions and revenue it drives.",
    items: [
      { title: "Clicks", text: "Which messages, links and offers actually move people to act." },
      { title: "Conversions", text: "Purchases, bookings and enquiries traced back to the emails that started them." },
      { title: "Deliverability", text: "Inbox placement, bounces and complaints, watched before they become a problem." },
      { title: "List health", text: "Growth, engagement and unsubscribes, so the list stays responsive over time." },
    ],
  },
  why: {
    label: "Why Pref Digi Hub",
    lines: ["Email that feels personal,", "run like a *system*"],
    body: "Strategy, content and automation working together, measured against outcomes that matter to your business.",
    items: [
      { title: "Targeted campaigns", text: "Built around clear audiences, customer intent and business objectives." },
      { title: "Real personalization", text: "Relevant customer context that makes each message more useful." },
      { title: "Automation that fits", text: "Lifecycle journeys that cut repetitive manual work without losing the human tone." },
      { title: "Clear analytics", text: "Campaign signals turned into practical insight for the next decision." },
      { title: "Focused content", text: "Clear, useful emails with one call to action that matters." },
      { title: "Careful list management", text: "Subscriber data kept organized, permission-based and healthy." },
    ],
  },
  faqs: [
    { q: "What makes your email marketing effective?", a: "We combine strategy, audience segmentation, relevant content, automation and measurement, and build each program around a business goal instead of a send schedule." },
    { q: "How do you improve deliverability?", a: "We look at permission-based list practices, list quality, sending patterns, authentication and engagement. Most deliverability problems come from a combination of these, so we review them together." },
    { q: "Can you automate our email campaigns?", a: "Yes. Automation can include welcome, nurture, follow-up, re-engagement and lifecycle journeys, depending on your customer journey and the platform you use." },
    { q: "Can you work with our existing email platform?", a: "Usually, yes. We review your current setup and requirements first, then recommend whether to build on it or change approach." },
    { q: "Can you help us grow our email list?", a: "Yes, through permission-based approaches: forms, landing pages, lead magnets and relevant acquisition channels. We don't use purchased lists." },
    { q: "How do you measure campaign success?", a: "Depending on the campaign, we track clicks, conversions, engagement, unsubscribes and deliverability indicators, and tie them back to the business goal the campaign was built for." },
    { q: "How long does it take to see results?", a: "It depends on your list, audience, offer, sending history and current setup. We set a measurable baseline first and improve from there, rather than promise a fixed timeline." },
  ],
  cta: {
    lines: ["Ready to turn subscribers", "into *customers*?"],
    body: "Tell us about your list and your goals. We'll review your email program and show you where the opportunities are.",
    primary: "Get my free email audit",
    secondary: "Talk to an email strategist",
  },
};
