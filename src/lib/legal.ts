import { contact } from "./content";

/**
 * The three legal pages. First drafts (December 2026), written from what the
 * site does today: keep them in step with the forms, the cookies and the
 * services below, and have them checked by a lawyer before relying on them.
 *
 * Text may hold links written as [label](href).
 */
export type LegalBlock =
  | string
  | { list: string[] }
  | { table: { head: string[]; rows: string[][] } }
  /** the visitor's own cookie choice, with a button to change it */
  | { cookieChoice: true };

export type LegalSection = { id: string; title: string; body: LegalBlock[] };
export type LegalPage = {
  slug: string;
  name: string;
  /** heading line; *word* = serif accent */
  heading: string;
  description: string;
  short: string[];
  sections: LegalSection[];
};

export const LEGAL_UPDATED = "16 December 2026";

const mail = `[${contact.email}](${contact.emailHref})`;
const phone = `[${contact.phone}](${contact.phoneHref})`;

const changes = (what: string): LegalSection => ({
  id: "changes",
  title: "Changes to this page",
  body: [
    `We update ${what} when the website or our work changes. The date at the top shows when it was last edited. If a change matters to you in a real way, we will point it out on the website or tell you directly.`,
  ],
});

export const privacy: LegalPage = {
  slug: "privacy-policy",
  name: "Privacy Policy",
  heading: "Privacy *Policy*",
  description: "What personal details Pref Digi Hub collects, why, who handles them and how to have them changed or deleted.",
  short: [
    "We only ask for what we need to reply to you.",
    "Analytics and advertising cookies stay off until you say yes.",
    "We never sell your details.",
    "You can ask to see, correct or delete them at any time.",
  ],
  sections: [
    {
      id: "who-we-are",
      title: "Who we are",
      body: [
        "Pref Digi Hub is a digital marketing agency that works with businesses around the world. On this page, “we”, “us” and “our” mean Pref Digi Hub. We decide how and why the details described here are used.",
        `For anything to do with your personal details, write to ${mail} or call ${phone}.`,
      ],
    },
    {
      id: "what-we-collect",
      title: "What we collect",
      body: [
        "What we hold depends on how you use the website:",
        {
          list: [
            "Asking for a free growth audit: your name, email address, phone number, company or website, the service you picked and any notes you add.",
            "Sending an enquiry from the contact page: your name, email address and phone number, plus anything else you choose to tell us, such as your company, where you are based, your budget and what you need help with.",
            "Joining the newsletter: your email address.",
            "Contacting us by WhatsApp, phone or email: your contact details and what you tell us.",
            "Visiting the website: the technical details every website receives, such as your IP address, your browser and the page you asked for.",
            "Saying yes to cookies: which pages you visit, how you found us and whether an advert led you to get in touch.",
          ],
        },
        "The business name you type into the quick visibility check on our home page stays in your browser. It is not sent to us.",
        "Please don't send sensitive information, such as health or payment details, through our forms.",
      ],
    },
    {
      id: "why-we-use-it",
      title: "Why we use it",
      body: [
        "We use your details for these reasons only:",
        {
          table: {
            head: ["What for", "What we use", "Our reason in law"],
            rows: [
              ["Preparing your audit and replying to you", "The details in the audit form", "You asked us to, before any agreement"],
              ["Answering your enquiry", "The details in the contact form", "You asked us to, before any agreement"],
              ["Sending the newsletter", "Your email address", "Your consent"],
              ["Discussing and delivering our services", "Your contact details and messages", "Our agreement with you, or our interest in running our business"],
              ["Keeping the website safe and working", "Technical details", "Our interest in a secure website"],
              ["Understanding visits and measuring adverts", "Analytics and advertising cookies", "Your consent"],
            ],
          },
        },
        "Where we rely on your consent, you can take it back at any time. That doesn't affect anything we did before.",
      ],
    },
    {
      id: "who-we-share-it-with",
      title: "Who we share it with",
      body: [
        "We don't sell your details, and we don't pass them to other companies for their own marketing. These services help us run the website and answer you:",
        {
          list: [
            "Vercel hosts the website.",
            "Resend delivers what you send through our forms to our inbox.",
            "Google provides our email, the tag manager on this website and, if you agree to cookies, analytics and advertising tools.",
            "WhatsApp, part of Meta, carries your messages if you choose to contact us there.",
          ],
        },
        "We may also have to share details when the law requires it, or to protect our rights or someone's safety.",
      ],
    },
    {
      id: "where-it-is-handled",
      title: "Where it is handled",
      body: [
        "We work internationally, and the services above run in several countries, including the United States. Your details may therefore be handled outside the country you live in. Where the law asks for extra protection, we rely on recognised safeguards, such as the standard contract clauses in our providers' terms.",
      ],
    },
    {
      id: "how-long-we-keep-it",
      title: "How long we keep it",
      body: [
        {
          list: [
            "Audit requests and messages: while we are in touch with you, and afterwards only as long as we need them for our records.",
            "Newsletter: until you unsubscribe or ask us to remove you.",
            "Client records: as long as business and tax law requires.",
            "Cookies: see the [Cookie Policy](/cookie-policy).",
          ],
        },
      ],
    },
    {
      id: "how-we-protect-it",
      title: "How we protect it",
      body: [
        "The website uses an encrypted connection. What you send through a form goes to our inbox and is not stored on the website itself.",
        "No system is perfectly secure. If something goes wrong that puts your details at risk, we will tell you and the authorities where the law requires it.",
      ],
    },
    {
      id: "your-rights",
      title: "Your rights",
      body: [
        "Depending on where you live, you can ask us to:",
        {
          list: [
            "show you the details we hold about you, or send you a copy",
            "correct anything that is wrong",
            "delete your details",
            "stop or limit how we use them, including for marketing",
            "pass them to another company in a usable format",
          ],
        },
        `Write to ${mail} and we will reply within one month. We may ask you to confirm who you are first. If you are unhappy with our answer, you can complain to the data protection authority where you live.`,
      ],
    },
    {
      id: "children",
      title: "Children",
      body: [
        "Our website and services are meant for businesses. We don't knowingly collect details from anyone under 18. If you think a child has sent us theirs, tell us and we will delete them.",
      ],
    },
    {
      id: "other-websites",
      title: "Other websites",
      body: [
        "Some links lead to websites and apps we don't run, such as WhatsApp or the AI assistants in our footer. Their own privacy policies apply there.",
      ],
    },
    changes("this policy"),
  ],
};

export const terms: LegalPage = {
  slug: "terms-and-conditions",
  name: "Terms & Conditions",
  heading: "Terms & *Conditions*",
  description: "The terms for using the Pref Digi Hub website and asking for a free growth audit.",
  short: [
    "This website explains what we do and helps you get in touch.",
    "The growth audit is free and comes with no obligation.",
    "We aim high, but nobody can guarantee rankings or sales.",
    "Paid work always has its own written agreement.",
  ],
  sections: [
    {
      id: "about-these-terms",
      title: "About these terms",
      body: [
        "These terms cover your use of this website and the free growth audit. “We”, “us” and “our” mean Pref Digi Hub. By using the website you accept these terms. If you don't agree with them, please don't use it.",
      ],
    },
    {
      id: "using-the-website",
      title: "Using the website",
      body: [
        "You are welcome to browse the website and share links to it. Please don't:",
        {
          list: [
            "break the law or anyone else's rights while using it",
            "try to get into parts of it that aren't public, or disturb how it works",
            "send spam, harmful code or false details through our forms",
            "copy large parts of it, by hand or with automated tools, for your own commercial use",
          ],
        },
      ],
    },
    {
      id: "free-growth-audit",
      title: "The free growth audit",
      body: [
        "The audit is free, and asking for one doesn't commit either of us to anything more. We need correct contact details to send it to you.",
        "What it covers depends on your business and on what we can see from the outside. It is general guidance based on the information we had at the time, not a promise of results. We may turn down a request, for example when we can't confirm who sent it.",
      ],
    },
    {
      id: "examples-and-results",
      title: "Examples and results",
      body: [
        "Some screens, names and figures on this website are illustrations that show how our work looks. They are not the results of a real client.",
        "Search engines, AI assistants, social networks and advertising platforms make their own decisions and change often. Past results and goals we mention don't guarantee the same outcome for you.",
      ],
    },
    {
      id: "working-with-us",
      title: "Working with us",
      body: [
        "Nothing on this website is a binding offer. If we work together, a separate written agreement will set out the work, the price, the timing and who owns what. If that agreement and these terms disagree, the agreement counts.",
      ],
    },
    {
      id: "our-content",
      title: "Our content",
      body: [
        "The text, design, graphics, video and code on this website belong to us or to the people who licensed them to us. You may view them and share links, but please ask before using them anywhere else.",
        "Other companies' names and logos belong to their owners. Showing them here doesn't mean they sponsor or endorse us.",
      ],
    },
    {
      id: "other-websites",
      title: "Other websites",
      body: [
        "We link to websites and tools run by others, including WhatsApp and AI assistants. We don't control them and aren't responsible for what they say or do. Answers from AI assistants about us can be wrong.",
      ],
    },
    {
      id: "availability",
      title: "Accuracy and availability",
      body: [
        "We try to keep the website correct and online, but we can't promise that it will always be available, complete or free of mistakes. We may change or remove any part of it. What you read here is general information, not professional advice for your situation.",
      ],
    },
    {
      id: "our-responsibility",
      title: "Our responsibility to you",
      body: [
        "As far as the law allows, we are not responsible for loss that comes from using this website or relying on what it says, including lost profit, lost business or lost data.",
        "Nothing in these terms limits responsibility that the law doesn't let us limit, such as for fraud or for death or injury caused by negligence.",
      ],
    },
    {
      id: "privacy-and-cookies",
      title: "Privacy and cookies",
      body: [
        "Our [Privacy Policy](/privacy-policy) explains how we handle your details, and our [Cookie Policy](/cookie-policy) covers what is stored on your device.",
      ],
    },
    {
      id: "which-law-applies",
      title: "Which law applies",
      body: [
        "These terms follow the law of the country where Pref Digi Hub is registered, and its courts settle disputes we can't solve together. If you are a consumer, you keep the protection that the law of your own country gives you.",
      ],
    },
    changes("these terms"),
    {
      id: "contact",
      title: "Questions",
      body: [`Write to ${mail} or call ${phone}.`],
    },
  ],
};

export const cookies: LegalPage = {
  slug: "cookie-policy",
  name: "Cookie Policy",
  heading: "Cookie *Policy*",
  description: "What the Pref Digi Hub website stores on your device, why, and how to change your cookie choice.",
  short: [
    "Nothing optional is switched on until you say yes.",
    "The website works the same if you say no.",
    "You can change your mind at any time, right here.",
  ],
  sections: [
    {
      id: "your-choice",
      title: "Your choice on this device",
      body: [{ cookieChoice: true }],
    },
    {
      id: "what-cookies-are",
      title: "What cookies are",
      body: [
        "Cookies are small text files a website saves in your browser. Websites can also save small notes in your browser's own storage, which works in a similar way. This page covers both.",
      ],
    },
    {
      id: "always-stored",
      title: "What we always store",
      body: [
        "These notes make the website work the way you left it. They stay on your device and are not used to follow you.",
        {
          table: {
            head: ["Name", "What it does", "How long"],
            rows: [
              ["pdh-theme", "Remembers light or dark mode, if you pick one", "Until you clear your browser"],
              ["pdh-consent", "Remembers your cookie choice", "Six months, then we ask again"],
              ["pdh-intro-seen", "Stops the opening animation from playing twice", "Until you close the tab"],
            ],
          },
        },
      ],
    },
    {
      id: "only-with-your-yes",
      title: "What we store only if you agree",
      body: [
        "Analytics cookies show us which pages people visit and how they found us. Advertising cookies show us whether our adverts lead to enquiries. These are the cookies Google's tools set when they are in use:",
        {
          table: {
            head: ["Name", "What it does", "How long"],
            rows: [
              ["_ga", "Analytics: tells one visitor from another, without your name", "Up to two years"],
              ["_ga_ plus an ID", "Analytics: keeps track of a visit", "Up to two years"],
              ["_gcl_au", "Advertising: links an advert click to an enquiry", "Up to 90 days"],
            ],
          },
        },
        "If we start using a tool that sets other cookies, we will add it here.",
      ],
    },
    {
      id: "if-you-say-no",
      title: "What happens if you say no",
      body: [
        "None of the optional cookies are set, and any that were set before are removed.",
        "Google Tag Manager still loads, because it is the part that respects your choice. Google's tools may then send basic signals, such as that a page was opened, without saving anything on your device.",
      ],
    },
    {
      id: "changing-your-mind",
      title: "Changing your mind",
      body: [
        "Use the button at the top of this page, or Cookie settings at the bottom of any page. You can also delete or block cookies in your browser's settings. If you clear everything, we will ask you again on your next visit.",
      ],
    },
    changes("this policy"),
    {
      id: "contact",
      title: "Questions",
      body: [
        `Write to ${mail}. Our [Privacy Policy](/privacy-policy) explains how we handle your personal details in general.`,
      ],
    },
  ],
};

export const legalPages = [privacy, terms, cookies];
