/** Shared by the server layout (inline script) and the client toggle. */
export const THEME_KEY = "pdh-theme";

/** Inline, render-blocking: pick the theme before the first paint (saved choice, else device preference). */
export const nightScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="night"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("night")}catch(e){}`;
