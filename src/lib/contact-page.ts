/** Contact page content, and the enquiry form's choices (the server checks against the same lists). */

export const office = {
  city: "Ahmedabad, India",
  timeZone: "Asia/Kolkata",
  lines: ["705, Merlin Pentagon,", "Mahalaxmi Cross Roads,", "Ahmedabad 380007, India"],
  directions: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    "Merlin Pentagon, Mahalaxmi Cross Roads, Ahmedabad 380007",
  )}`,
};

/** as people read it: lower case, unlike the mailto address */
export const emailText = "info@prefdigihub.com";

/** "Let's talk", the way clients around the world would say it */
export const greetings = [
  "Let's talk",
  "Hablemos",
  "Discutons",
  "Parliamone",
  "Reden wir",
  "Vamos conversar",
];

export const topics = [
  "SEO",
  "AI Search Visibility",
  "Google Ads",
  "Meta Ads",
  "Social Media",
  "Email Marketing",
  "Website Development",
  "Lead Generation",
  "Not sure yet",
] as const;

export const budgets = [
  "Under $1,000",
  "$1,000 to $3,000",
  "$3,000 to $7,500",
  "$7,500 to $15,000",
  "$15,000 or more",
  "Need guidance",
] as const;

/** What happens after the form, told by who does what: the first words are muted. */
export const nextSteps = [
  {
    who: "You",
    what: "share what you need",
    text: "Tell us about your business, your goals and what's not working as well as you'd like.",
  },
  {
    who: "We",
    what: "understand the picture",
    text: "We'll review your enquiry and get in touch to understand the details that matter.",
  },
  {
    who: "Together",
    what: "we find the right next step",
    text: "We'll discuss practical opportunities and whether our team is the right fit.",
  },
];

export const questions = [
  {
    q: "What happens after I submit the form?",
    a: "Our team reviews your enquiry and contacts you using the details you provide. We can then understand your goals and discuss the most relevant next step.",
  },
  {
    q: "Do I need to know which service I need?",
    a: "Not at all. Share the challenge you're facing or the outcome you're aiming for. We can help identify whether SEO, paid advertising, social media, web development or a combination makes sense.",
  },
  {
    q: "Can I discuss my current marketing campaigns?",
    a: "Absolutely. Tell us what you're currently doing, what's working and where you'd like better results. If useful, we can discuss potential areas for improvement.",
  },
  {
    q: "Is the first conversation a commitment?",
    a: "No. It's an opportunity to understand your requirements, ask questions and decide whether working together makes sense.",
  },
];
