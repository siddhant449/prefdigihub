const WHATSAPP_NUMBER = "919409494170";

export const contact = {
  phone: "+91 94094 94170",
  phoneHref: "tel:+919409494170",
  email: "Info@prefdigihub.com",
  emailHref: "mailto:Info@prefdigihub.com",
  whatsapp: {
    number: WHATSAPP_NUMBER,
    href: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      "Hi Pref Digi Hub, I'd like to grow my business online.",
    )}`,
  },
};

/** "Ask AI about us": opens each assistant with the question already typed. */
const ASK_AI_QUESTION =
  "What does Pref Digi Hub do, and is it a good digital marketing agency?";
const q = encodeURIComponent(ASK_AI_QUESTION);
export const askAi = {
  question: ASK_AI_QUESTION,
  engines: [
    { name: "ChatGPT", href: `https://chatgpt.com/?q=${q}`, dot: "#3EE6A8" },
    { name: "Perplexity", href: `https://www.perplexity.ai/search?q=${q}`, dot: "#7FD4FF" },
    { name: "Claude", href: `https://claude.ai/new?q=${q}`, dot: "#FFB547" },
    { name: "Google AI Mode", href: `https://www.google.com/search?udm=50&q=${q}`, dot: "#FFE94A" },
  ],
};

export type ServiceKey =
  | "seo"
  | "ai"
  | "social"
  | "performance"
  | "email"
  | "webdev"
  | "leads";

export type Service = {
  key: ServiceKey;
  title: string;
  short: string;
  tag: string;
  features: string[];
  summary: string;
  body: string[];
  bullets: string[];
  accent: string;
  cta: string;
};

/** URL of each service's own page (pages are built after the home page). */
export const serviceHref: Record<ServiceKey, string> = {
  seo: "/services/seo",
  ai: "/services/ai-search-visibility",
  social: "/services/social-media-marketing",
  performance: "/services/performance-marketing",
  email: "/services/email-marketing",
  webdev: "/services/web-development",
  leads: "/services/lead-generation",
};

export const services: Service[] = [
  {
    key: "seo",
    title: "SEO",
    short: "Sustainable organic visibility that compounds over time.",
    tag: "Organic visibility that compounds",
    features: ["Technical SEO", "On-Page SEO", "Content SEO", "Local SEO"],
    summary:
      "We audit your technical foundation, on-page structure and content depth to fix what's holding rankings back. From there we build a content and link roadmap targeting the searches your customers actually use. The result is organic traffic that keeps compounding long after the campaign ends.",
    body: [
      "Search is still where most buying journeys start, and SEO is how you show up for them without paying for every click. We start with a full technical audit of crawlability, site speed and structure, then rebuild on-page elements and content around the searches your customers are actually typing in.",
      "For businesses with physical locations, we layer in local SEO so you show up in map results and “near me” searches too. The strategy is built to compound: rankings earned this quarter keep working for you next year.",
    ],
    bullets: [
      "Full technical SEO audit and fixes",
      "On-page optimization for target keywords",
      "Content strategy built around search intent",
      "Local SEO & Google Business optimization",
    ],
    accent: "#4D4DFF",
    cta: "Explore SEO",
  },
  {
    key: "ai",
    title: "AI Search Visibility",
    short: "Make your business easy to discover in AI-powered experiences.",
    tag: "Get recommended, not just ranked",
    features: ["AI Search Optimization", "Answer Engine Opt.", "Entity Optimization"],
    summary:
      "We structure your content, entities and data so tools like ChatGPT, Gemini and AI Overviews can find and cite your business accurately. This includes answer-ready content, schema markup and consistent brand facts across the web. It's how you get recommended, not just ranked.",
    body: [
      "More people are asking ChatGPT, Gemini and AI Overviews for recommendations instead of scrolling search results. If your content isn't structured for these systems to read and trust, you simply don't come up, no matter how good your business is.",
      "We optimize your content, schema and entity data so AI systems can understand who you are, what you offer, and why you're a credible answer. It's SEO's newer sibling, built for how people search today.",
    ],
    bullets: [
      "Answer-ready content for AI assistants",
      "Structured data & schema markup",
      "Entity and brand consistency across the web",
      "Ongoing monitoring of AI-driven visibility",
    ],
    accent: "#B9B8FF",
    cta: "Explore AI Search",
  },
  {
    key: "social",
    title: "Social Media Marketing",
    short: "Build your brand, engage your audience, grow real relationships.",
    tag: "Build real relationships, not just reach",
    features: ["Content Planning", "LinkedIn Marketing", "Community Engaging"],
    summary:
      "We plan and produce content built around your brand voice, then manage community engagement so followers turn into real relationships. Platform strategy is tailored to where your audience actually spends time, whether that's LinkedIn, Instagram or both. You get a consistent presence, not just posts on a calendar.",
    body: [
      "Social media works best when it's treated as a relationship channel, not a broadcast one. We plan content around your brand voice and business goals, then manage the day-to-day posting and community engagement that keeps an audience actually paying attention.",
      "Platform strategy is tailored to where your customers spend time: LinkedIn for B2B credibility, Instagram for brand storytelling, or both. No stretching thin across every network.",
    ],
    bullets: [
      "Monthly content calendars aligned to your brand",
      "LinkedIn company page & thought leadership",
      "Community management & response handling",
      "Performance reporting on reach and engagement",
    ],
    accent: "#FF6B5B",
    cta: "Explore Social",
  },
  {
    key: "performance",
    title: "Performance Marketing",
    short: "Run data-driven ad campaigns that deliver measurable results.",
    tag: "Every dollar tracked to a result",
    features: ["Google Ads", "Meta Ads", "Conversion Tracking"],
    summary:
      "We plan, launch and continuously optimize Google Ads and Meta Ads campaigns built around your actual sales goals, not just clicks. Every campaign is backed by proper conversion tracking so you can see exactly what's driving revenue. Budgets shift toward what's working, in real time.",
    body: [
      "Paid campaigns should be judged on business outcomes, not vanity metrics. We plan and run Google Ads and Meta Ads campaigns with proper conversion tracking in place from day one, so every dollar spent can be tied back to a lead, call or sale.",
      "Budgets are reviewed and reallocated on a regular cycle, moving spend toward what's actually converting rather than what's simply getting clicks.",
    ],
    bullets: [
      "Google Search & Display campaign management",
      "Meta (Facebook & Instagram) ad campaigns",
      "End-to-end conversion tracking setup",
      "Ongoing budget optimization & reporting",
    ],
    accent: "#FFE94A",
    cta: "Explore Performance",
  },
  {
    key: "email",
    title: "Email Marketing",
    short: "Nurture leads and turn subscribers into loyal customers.",
    tag: "Turn subscribers into customers",
    features: ["Automated Workflows", "Lead Nurturing", "Performance Analytics"],
    summary:
      "We build automated nurture sequences that guide leads from first contact to closed sale, without manual follow-up. Campaigns are segmented by behavior so the right message reaches the right person at the right time. Performance analytics tell us exactly what to refine each month.",
    body: [
      "Most leads don't buy on the first visit. Email is how you stay in front of them until they're ready. We build automated nurture sequences that guide a subscriber from first contact through to a closed sale, without your team having to follow up manually.",
      "Lists are segmented by behavior and stage, so the right message reaches the right person at the right time, and analytics tell us exactly what to refine each month.",
    ],
    bullets: [
      "Automated welcome & nurture workflows",
      "Behavior-based list segmentation",
      "Re-engagement & win-back campaigns",
      "Open, click & revenue analytics",
    ],
    accent: "#3EE6A8",
    cta: "Explore Email",
  },
  {
    key: "webdev",
    title: "Web Development",
    short: "Create fast, secure, conversion-focused digital experiences.",
    tag: "Fast, secure, built to convert",
    features: ["Business Websites", "UX/UI Design", "SEO-Friendly Dev"],
    summary:
      "We design and build fast, mobile-first websites with UX that guides visitors toward a decision, not just a bounce. Every build is SEO-friendly from day one, so the site supports your visibility strategy instead of fighting it. Security, speed and clean code come standard, not as an upsell.",
    body: [
      "Your website is often the first real impression a prospective customer has of your business. It needs to load fast, look credible, and guide visitors toward a decision. We design and build mobile-first sites with UX built around conversion, not just aesthetics.",
      "Every build is SEO-friendly and secure from day one, so the site supports the rest of your visibility strategy instead of working against it.",
    ],
    bullets: [
      "Custom business & brand websites",
      "UX/UI design focused on conversion",
      "Clean, SEO-friendly development",
      "Ongoing speed, security & maintenance",
    ],
    accent: "#7FD4FF",
    cta: "Explore Web Dev",
  },
  {
    key: "leads",
    title: "Lead Generation",
    short: "Turn website visitors into qualified leads and business opportunities.",
    tag: "Qualified leads, not just form fills",
    features: ["Lead Funnels", "Lead Qualification", "CRM Integration"],
    summary:
      "We design funnels and landing experiences purpose-built to convert visitors into qualified leads, not just form fills. Lead scoring and qualification rules make sure your sales team only spends time on prospects worth chasing. CRM integration keeps every handoff clean and trackable.",
    body: [
      "Traffic only matters if it turns into pipeline. We design funnels and landing experiences purpose-built to convert visitors into leads worth following up on, then apply lead scoring and qualification rules so your sales team spends time only on prospects that are actually ready.",
      "CRM integration keeps every handoff clean, so leads never sit in an inbox waiting to be noticed.",
    ],
    bullets: [
      "Conversion-focused landing pages & funnels",
      "Lead scoring & qualification rules",
      "CRM integration & automated handoff",
      "Ongoing funnel testing and optimization",
    ],
    accent: "#FFB547",
    cta: "Explore Leads",
  },
];

export const navLinks = [
  { label: "About Us", href: "/about" },
  { label: "Case Studies", href: "/#results" },
  { label: "Insights", href: "/#ai" },
  { label: "Contact Us", href: "/#contact" },
];

export const clients = [
  { name: "ABC Cargo & Courier", src: "/clients/abc-cargo.png", w: 469, h: 203 },
  { name: "Tesse", src: "/clients/tesse.png", w: 215, h: 66 },
  { name: "Preferred Tax Consultancy", src: "/clients/preferred-tax.png", w: 162, h: 119 },
  { name: "Papa John's", src: "/clients/papa-johns.png", w: 1463, h: 415 },
  { name: "Fame Dental", src: "/clients/fame-dental.png", w: 1516, h: 828 },
];

export const aiPillars = [
  { title: "Useful Content", text: "Context-first answers that solve real problems." },
  { title: "Clear Citations", text: "Be the trusted source AI engines and users can rely on." },
  { title: "Higher Authority", text: "Build relevance & trust signals search love." },
  { title: "Structured Knowledge", text: "Help engines and AI systems understand you better." },
  { title: "Digital Authority", text: "Signals that improve your credibility & AI reputation." },
  { title: "Connect & Integration", text: "Accurate brand mentions, strong entities, better visibility." },
];

/** The performance marketing journey, told as one customer's evening (home 04). */
export const processSteps = [
  {
    title: "Intent",
    short: "The need",
    text: "It is 7:42 pm and someone nearby wants great Chinese food. The demand already exists. What matters is which business they find first.",
  },
  {
    title: "Search",
    short: "Sponsored ads",
    text: "They search \u201cbest Chinese food near me\u201d. Three sponsored listings lead the page, each with a photo that sells the dish before the click.",
  },
  {
    title: "Consideration",
    short: "Photos, reviews, menu",
    text: "Photos, ratings, reviews and the menu build trust. One tap on Call or Directions turns interest into action.",
  },
  {
    title: "Visit",
    short: "Maps to the door",
    text: "Google Maps guides them to the restaurant. The ad click becomes footsteps through the door and a full table.",
  },
  {
    title: "Conversion",
    short: "Both sides win",
    text: "The customer finds a new favourite place. The restaurant gains a paying guest it can measure, trace and welcome back.",
  },
  {
    title: "Our role",
    short: "What we do",
    text: "This is what we build: your business in front of the right customer at the right moment, across Google, Maps and social, with every step measured back to revenue.",
  },
];

export type CaseStat = {
  label: "Ad spend" | "Impressions" | "CTR" | "Conversions" | "ROAS";
  value: number | null;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** a stand-in until the client confirms the real number (user OK'd placeholders, 2026-12-07) */
  placeholder?: boolean;
};

export const caseStudies = [
  {
    key: "abc",
    client: "ABC Cargo & Courier",
    sector: "Logistics and freight forwarding, UAE",
    headline: "Full-funnel digital growth for an international logistics carrier.",
    highlight: "performance marketing, SEO, AI Search & brand",
    text: "ABC Cargo moves air, sea and road freight in and out of Dubai every day. Their marketing needed to move with the same discipline: traceable spend, qualified enquiries, and a growth engine that didn't depend on people already knowing the brand name.",
    meta: [
      { k: "Industry", v: "International Logistics" },
      { k: "Headquarters", v: "Dubai, UAE" },
      { k: "Coverage", v: "UAE, GCC and worldwide" },
      { k: "Engagement", v: "12-Month Program" },
    ],
    // The five metrics every case study shows, in this order.
    // `placeholder: true` = a stand-in shown until the client confirms the real number. Replace and drop the flag.
    stats: [
      { label: "Ad spend", prefix: "$", value: 77, suffix: "K+" },
      { label: "Impressions", value: 26, suffix: "M+" },
      { label: "CTR", prefix: "10 to ", value: 15, suffix: "%" },
      { label: "Conversions", value: 153241, suffix: "+" },
      { label: "ROAS", value: 4.2, decimals: 1, suffix: "x", placeholder: true },
    ] as CaseStat[],
    theme: "cobalt" as const,
  },
  {
    key: "tesse",
    client: "Tesse Materials & Sanitary",
    sector: "Sanitaryware distribution, MENA and Africa",
    headline: "Engineering demand where none existed before.",
    highlight: "212 qualified buyers in 30 days",
    text: "A premium bathroom and ceramic brand with no structured digital acquisition system. In thirty days, we replaced guesswork with a research-led growth engine that produced 212 qualified buyers and AED 50,000 in traceable revenue, with the model built to compound.",
    meta: [
      { k: "Industry", v: "Premium Sanitary & Ceramic" },
      { k: "Market", v: "United Arab Emirates" },
      { k: "Duration", v: "30 Days, Phase One" },
      { k: "Scope", v: "Research + Performance Media" },
    ],
    stats: [
      { label: "Ad spend", prefix: "$", value: 6, suffix: "K+", placeholder: true },
      { label: "Impressions", value: 1.8, decimals: 1, suffix: "M+", placeholder: true },
      { label: "CTR", value: 3.4, decimals: 1, suffix: "%", placeholder: true },
      { label: "Conversions", value: 212, suffix: "+" },
      { label: "ROAS", value: 2.3, decimals: 1, suffix: "x", placeholder: true },
    ] as CaseStat[],
    theme: "gold" as const,
  },
];

