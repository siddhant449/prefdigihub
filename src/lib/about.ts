/**
 * About page content. Numbers are the figures published on prefdigihub.com
 * (client decision 2026-12-04); no other counts are claimed.
 */
export const about = {
  meta: {
    title: "About Us",
    description:
      "Pref Digi Hub is a digital growth partner: SEO, AI search visibility, social, performance marketing, email, web and lead generation working as one system.",
  },
  hero: {
    label: "About Pref Digi Hub",
    lines: ["Our story,", "*your growth*"],
    sub: "From vision to victory. We help ambitious businesses build brands that get found, get chosen and keep growing.",
  },
  /** read word by word as you scroll */
  story:
    "We started with a simple belief: *marketing* should be measured by the growth it creates, not the noise it makes. Today we bring search, social, paid media, *email* and *web* together into one system, built around each client's goals and judged by *real results*.",
  stats: [
    { value: 97, suffix: "%", label: "Client growth rate", note: "Clients who grew with us" },
    { value: 22, suffix: "+", label: "Active projects", note: "Since June 2023" },
    { value: 31, suffix: "%", label: "Average traffic growth", note: "Across client websites" },
  ],
  purpose: [
    {
      key: "Mission",
      lead: "Empower businesses of *every size*.",
      text: "Innovative digital marketing strategies that help businesses connect with their audience, achieve measurable results and grow sustainably.",
    },
    {
      key: "Vision",
      lead: "A globally recognized *growth partner*.",
      text: "A full-service digital marketing agency known for exceptional value and long-term partnerships, turning the businesses we work with into industry leaders.",
    },
    {
      key: "Goal",
      lead: "A minimum of *3x ROI*.",
      text: "Exceed expectations with personalized solutions that aim for at least three times return on investment, so every business we partner with thrives.",
    },
  ],
  /** figures drawn beside Mission, Vision and Goal (About "What drives us") */
  purposeVisual: {
    sizes: ["Startup", "Local", "Growing", "Mid-market", "Enterprise"],
    regions: [
      { name: "USA", lon: -98, lat: 39 },
      { name: "UK", lon: -2, lat: 54 },
      { name: "Europe", lon: 12, lat: 48 },
      { name: "Middle East", lon: 50, lat: 25 },
      { name: "Asia-Pacific", lon: 115, lat: 5 },
    ],
    // PLACEHOLDER (user OK'd placeholders, 2026-12-07): replace with the real client average return.
    roi: { target: 3, average: 3.6, placeholder: true },
  },
  values: [
    { title: "Innovation", text: "We test new channels, tools and ideas before they become the norm." },
    { title: "Creativity", text: "Work people remember, built on insight rather than templates." },
    { title: "Transparency", text: "Clear reporting: what changed, why, and what we do next." },
    { title: "Integrity", text: "Honest advice, even when the answer is to spend less." },
    { title: "Collaboration", text: "We work as an extension of your team, not a vendor." },
  ],
  testimonials: [
    { client: "Tanishq USA", quote: "We are truly satisfied with the excellent digital marketing services from Pref Digi Hub. Their fresh marketing approach has transformed our online presence." },
    { client: "Fame Dental", quote: "Our digital presence transformed entirely with Pref Digi Hub's tailored approach. Fully satisfied with their work, and we look forward to a continued partnership." },
    { client: "Papa John's", quote: "Their expertise improved our search visibility, and guests now find us more easily online. We're grateful for their efforts and continued support." },
    { client: "Four Points by Sheraton", quote: "With Pref Digi Hub's guidance, our online presence has grown remarkably. Website traffic and inquiries have surged. Truly satisfied with their exceptional work!" },
  ],
};
