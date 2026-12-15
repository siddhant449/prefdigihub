import type { ServicePage } from "./types";

export const seo: ServicePage = {
  key: "seo",
  meta: {
    title: "SEO Services",
    description:
      "Technical SEO, on-page optimization, useful content, local visibility and authority building. SEO that gets your business found on Google and in AI search.",
  },
  hero: {
    tags: ["SEO", "Technical", "Content", "AI search"],
    lines: ["Rank higher.", "Get found *everywhere*", "your customers search."],
    sub: "Search visibility that goes beyond a handful of keywords: technically sound, aligned with real search intent, trusted by people and visible across Google and AI-powered search.",
    chips: ["Technical SEO", "On-page optimization", "Useful content", "Local visibility", "Authority building"],
    primary: "Talk to an SEO Expert",
  },
  intro: {
    label: "Beyond rankings",
    lines: ["SEO is more than rankings.", "It's about being *found*."],
    body: "Ranking for a few keywords no longer guarantees results. Growth now depends on being technically sound, matching real intent, earning trust and showing up wherever people search.",
    points: [
      { title: "Understand real search intent", text: "We start with what your customers actually search for, not the keywords you assume matter." },
      { title: "Make it technically sound", text: "Mobile friendly, structured data and clean technical SEO, so your site is easy to crawl and index." },
      { title: "Build trust and credibility", text: "Reviews, authority signals and E-E-A-T, so people and search engines trust what you offer." },
      { title: "Be visible across Google and AI", text: "From classic results to AI Overviews and AI Mode, your business gets found." },
    ],
  },
  offerings: {
    label: "What we do",
    lines: ["How we drive leads", "and sales with *SEO*"],
    body: "Technical expertise, strategic optimization, useful content and authority building, combined to attract the right audience and turn organic traffic into growth.",
    items: [
      {
        label: "SEO Audits",
        title: "Find what's holding your website back.",
        text: "We evaluate technical health, on-page optimization, content quality and search performance, then give you a clear roadmap for better rankings and organic growth.",
        points: [
          { title: "Technical health", text: "Crawl errors, indexing and speed issues, listed by impact." },
          { title: "On-page review", text: "Titles, headings and content checked against real searches." },
          { title: "Content quality", text: "What to keep, improve, merge or remove." },
          { title: "A clear roadmap", text: "Priorities in order, so you know what to fix first." },
        ],
      },
      {
        label: "Technical SEO",
        title: "A site search engines can crawl, understand and trust.",
        text: "Crawlability, indexing, site speed, mobile performance, URL structure, schema and Core Web Vitals: the foundation every other SEO effort stands on.",
        points: [
          { title: "Crawling and indexing", text: "Search engines reach every page that matters." },
          { title: "Speed and Core Web Vitals", text: "Faster loading on phones and desktops." },
          { title: "Schema markup", text: "Structured data that explains your pages." },
          { title: "URLs and structure", text: "A logical site that is easy to follow." },
        ],
      },
      {
        label: "On-Page SEO",
        title: "Every important page, relevant to the right searches.",
        text: "Titles, meta descriptions, headings, content structure, internal links and keyword alignment, clearer for search engines and for the people reading.",
        points: [
          { title: "Titles and descriptions", text: "Written to match the search and earn the click." },
          { title: "Headings and structure", text: "Pages that are easy to scan and understand." },
          { title: "Internal links", text: "Visitors and authority guided to key pages." },
          { title: "Keyword alignment", text: "One clear purpose for every page." },
        ],
      },
      {
        label: "Local SEO",
        title: "Get discovered by customers in your area.",
        text: "Location-focused content, local citations, NAP consistency, review signals and local keyword strategy, so nearby customers find you first.",
        points: [
          { title: "Location pages", text: "Useful content for each area you serve." },
          { title: "Local citations", text: "Consistent listings across trusted directories." },
          { title: "NAP consistency", text: "The same name, address and phone everywhere." },
          { title: "Review signals", text: "A steady flow of genuine customer reviews." },
        ],
      },
      {
        label: "Google Business Profile",
        title: "Easier to find, trust and contact.",
        text: "Accurate details, the right categories, services, photos, updates and review improvements that strengthen your local presence.",
        points: [
          { title: "Accurate details", text: "Hours, contacts and categories kept right." },
          { title: "Services and photos", text: "Show what you offer before the first call." },
          { title: "Regular updates", text: "Posts and offers that keep the profile active." },
          { title: "Review improvements", text: "More reviews, and a reply to each one." },
        ],
      },
      {
        label: "eCommerce SEO",
        title: "Help more shoppers find what you sell.",
        text: "Product and category pages, site architecture, internal linking and commercial intent, optimized across the whole buying journey.",
        points: [
          { title: "Category pages", text: "Built for the searches with buying intent." },
          { title: "Product pages", text: "Clear, complete and easy to compare." },
          { title: "Site architecture", text: "Shoppers reach products in fewer clicks." },
          { title: "Internal linking", text: "Related products and guides connected." },
        ],
      },
      {
        label: "Shopify SEO",
        title: "Your store as an organic growth asset.",
        text: "Store structure, collections, product pages, metadata, internal links and technical fixes for a search-friendly shopping experience.",
        points: [
          { title: "Store structure", text: "Menus and collections that make sense." },
          { title: "Collections and products", text: "Pages written for shoppers and search." },
          { title: "Metadata", text: "Unique titles and descriptions at scale." },
          { title: "Technical fixes", text: "Duplicate URLs, speed and schema handled." },
        ],
      },
      {
        label: "Amazon SEO",
        title: "Discoverable where customers are ready to buy.",
        text: "Keywords, titles, descriptions, bullet points and backend search terms that make your listings more relevant to customer searches.",
        points: [
          { title: "Keyword research", text: "The terms buyers type on Amazon." },
          { title: "Titles and bullets", text: "Benefits first, keywords in place." },
          { title: "Descriptions", text: "Answers that remove doubt before buying." },
          { title: "Backend terms", text: "Hidden search terms used fully." },
        ],
      },
      {
        label: "YouTube SEO",
        title: "Videos that bring visibility and traffic.",
        text: "Keyword research, titles, descriptions, tags, playlists and structure aligned with search intent to improve discovery and engagement.",
        points: [
          { title: "Keyword research", text: "Topics your audience already looks for." },
          { title: "Titles and tags", text: "Clear, relevant and made to be clicked." },
          { title: "Descriptions", text: "Context for viewers and for search." },
          { title: "Playlists", text: "Videos grouped to keep people watching." },
        ],
      },
      {
        label: "Link Building",
        title: "Authority from relevant, quality links.",
        text: "Outreach, content-led link acquisition, digital PR and quality placements that build credibility and sustainable organic growth.",
        points: [
          { title: "Relevant outreach", text: "Sites your customers actually read." },
          { title: "Content-led links", text: "Guides and resources worth linking to." },
          { title: "Digital PR", text: "Stories that earn mentions in the press." },
          { title: "Quality placements", text: "Fewer, better links that last." },
        ],
      },
      {
        label: "Topical Authority",
        title: "A connected presence around your expertise.",
        text: "Topic clusters and entity mapping that show search engines the depth of your expertise and connect your content.",
        points: [
          { title: "Topic clusters", text: "Main pages supported by detailed guides." },
          { title: "Entity mapping", text: "Your brand tied to the subjects you know." },
          { title: "Content gaps", text: "Questions competitors answer and you do not." },
          { title: "Connected content", text: "Links that show how topics relate." },
        ],
      },
      {
        label: "E-E-A-T",
        title: "More trustworthy to people and search engines.",
        text: "Experience, expertise, authority and trust signals: credible content, author information, sources and business transparency.",
        points: [
          { title: "Credible content", text: "Written and reviewed by people who know." },
          { title: "Author information", text: "Real names, roles and experience." },
          { title: "Sources", text: "Claims backed by references." },
          { title: "Business transparency", text: "Clear contact, policy and company details." },
        ],
      },
      {
        label: "GEO and AEO",
        title: "Show up in AI-powered and answer-based search.",
        text: "Structured information, clear answers and topical relevance that make your content useful to AI search systems and answer engines.",
        points: [
          { title: "Clear answers", text: "Direct replies to the questions people ask." },
          { title: "Structured information", text: "Content AI systems can read and quote." },
          { title: "Topical relevance", text: "Depth that makes you a source worth citing." },
          { title: "Consistent brand facts", text: "The same details wherever AI looks." },
        ],
      },
      {
        label: "SEO Consulting",
        title: "A clear strategy built around your goals.",
        text: "Expert guidance on technical issues, content, keyword opportunities, architecture and priorities, so effort goes where it pays back.",
        points: [
          { title: "Technical guidance", text: "Answers for your developers and team." },
          { title: "Keyword opportunities", text: "Where demand and value meet." },
          { title: "Content direction", text: "What to publish, and why." },
          { title: "Priorities", text: "Effort spent where it pays back." },
        ],
      },
    ],
  },
  signature: {
    kind: "seo-ai",
    label: "Search is expanding",
    lines: ["Build for Google today.", "Build for *AI search* tomorrow."],
    body: "AI Overviews and AI Mode still rely on the foundations of web search. There is no separate shortcut: the opportunity is content that is genuinely useful, clearly structured, technically accessible and backed by trust.",
    items: [
      { title: "Entity understanding", text: "Help search systems understand who you are, what you offer and where you fit in your market." },
      { title: "Answer-focused content", text: "Useful information that answers real questions along the customer journey." },
      { title: "Information architecture", text: "Important information structured so it can be discovered and interpreted clearly." },
      { title: "Authority and trust", text: "The signals that support your brand's credibility and relevance." },
    ],
    // "Surface: how a brand appears there"
    tokens: ["Google Search: Ranked in the results", "AI Overviews: Cited as a source", "AI Mode: Linked in the answer", "ChatGPT: Named and recommended"],
    link: { label: "Explore AI Search Visibility", href: "/services/ai-search-visibility" },
  },
  process: {
    label: "Our approach",
    lines: ["A structured SEO process", "built around *your business*"],
    body: "Research, technical expertise, content strategy and continuous measurement in one practical process.",
    steps: [
      { title: "Discover", text: "Understand your business, customers, competitors and search landscape." },
      { title: "Diagnose", text: "Identify technical, content, authority and conversion gaps." },
      { title: "Strategize", text: "Prioritize opportunities by search demand, competition and business value." },
      { title: "Execute", text: "Implement technical, content, internal linking and authority improvements." },
      { title: "Improve", text: "Measure, learn from the data and keep refining the strategy." },
    ],
  },
  focus: {
    kind: "measures",
    label: "Measure what matters",
    lines: ["Reporting that shows", "more than *rankings*"],
    body: "We connect SEO reporting to visibility, traffic quality and business outcomes, instead of treating position as the final KPI.",
    items: [
      { title: "Rankings", text: "Movement for priority terms, topic groups and key landing pages, by query and intent." },
      { title: "Clicks", text: "Impressions, clicks and query trends from Search Console: real organic demand." },
      { title: "Leads", text: "Organic sessions connected to forms, calls and enquiries that matter." },
      { title: "Growth", text: "Trends and assisted conversions that show the wider value of organic search." },
    ],
  },
  why: {
    label: "Why Pref Digi Hub",
    lines: ["SEO built around your business,", "not a *fixed checklist*"],
    body: "A strategy shaped by your goals, your audience and your market, that adapts as search changes.",
    items: [
      { title: "Strategy before activity", text: "We prioritize opportunities instead of just completing monthly tasks." },
      { title: "Business-focused SEO", text: "Organic search connected to goals that matter to the business." },
      { title: "Technical, content and authority", text: "SEO works best when the major parts work together." },
      { title: "Transparent reporting", text: "Know what changed, why it changed and what we're doing next." },
      { title: "Continuous optimization", text: "Search evolves. Your strategy evolves with it." },
      { title: "Practical execution", text: "Recommendations are useful. Implementation is what creates change." },
    ],
  },
  faqs: [
    { q: "How long does SEO take to show results?", a: "It depends on your starting point, competition, site quality, content depth and authority. Some technical or low-competition improvements show quickly; meaningful growth on competitive topics takes months. We use the first phase to set a baseline and prioritize, instead of promising an artificial ranking deadline." },
    { q: "Does SEO still matter with AI search?", a: "Yes. Google's guidance is that the same foundational SEO practices apply to AI Overviews and AI Mode. The strongest approach is useful, reliable content on a technically accessible site, not a separate AI shortcut." },
    { q: "Do you guarantee first-page rankings?", a: "No. Rankings depend on many external factors and no responsible agency can guarantee a position. We focus on the improvements we control, measurable visibility and business outcomes." },
    { q: "What makes your SEO approach different?", a: "We connect technical SEO, search intent, content, internal linking, local visibility, authority and conversion thinking, instead of treating them as separate tasks. The result is a search asset that keeps improving." },
    { q: "Can SEO help local and eCommerce businesses?", a: "Yes. Local SEO strengthens visibility for location-based searches; eCommerce SEO focuses on category, product, technical and supporting content. The strategy follows how your customers search and how you make revenue." },
  ],
  cta: {
    lines: ["Ready to build a stronger", "*search presence*?"],
    body: "Tell us where your website is today. We'll find the opportunities, gaps and priorities for sustainable organic growth.",
    primary: "Get my free SEO audit",
    secondary: "Talk to an SEO strategist",
  },
};
