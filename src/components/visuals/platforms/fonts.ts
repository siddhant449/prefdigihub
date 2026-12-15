import { Google_Sans, Source_Serif_4 } from "next/font/google";

/**
 * Typefaces of the platforms being shown (Google's own Google Sans; an open
 * serif close to the one Claude and Perplexity set their answers in). Not
 * preloaded: the variables are only applied once a demo is near the screen, so
 * the first paint never waits for them.
 */
const google = Google_Sans({ variable: "--font-pf-google", subsets: ["latin"], weight: "variable", display: "swap", preload: false });
const serif = Source_Serif_4({ variable: "--font-pf-serif", subsets: ["latin"], weight: "variable", display: "swap", preload: false });

export const platformFonts = `${google.variable} ${serif.variable}`;
