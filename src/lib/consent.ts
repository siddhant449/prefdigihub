import { useSyncExternalStore } from "react";
import { CONSENT_KEY, CONSENT_MAX_AGE } from "./consent-script";
import { track } from "./track";

export type Choice = { analytics: boolean; ads: boolean };
/** ask: no choice yet. settings: opened again from the footer. */
type State = { view: "closed" | "ask" | "settings"; choice: Choice | null };

const CLOSED: State = { view: "closed", choice: null };
const listeners = new Set<() => void>();
let state: State | null = null;

function load(): State {
  try {
    const c = JSON.parse(localStorage.getItem(CONSENT_KEY) ?? "null");
    if (c && Date.now() - c.at < CONSENT_MAX_AGE)
      return { view: "closed", choice: { analytics: c.analytics === true, ads: c.ads === true } };
  } catch {
    // storage blocked or unreadable: ask again
  }
  return { view: "ask", choice: null };
}

const read = () => (state ??= load());
function set(next: State) {
  state = next;
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  return () => void listeners.delete(l);
}

/** The cookie choice and whether the panel is up. Closed on the server and while hydrating. */
export const useConsent = () => useSyncExternalStore(subscribe, read, () => CLOSED);

/** the button that opened the settings: the keyboard goes back there afterwards */
let opener: HTMLElement | null = null;
export function openConsent() {
  opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  set({ ...read(), view: "settings" });
}
export const returnFocus = () => opener?.focus({ preventScroll: true });
export const closeConsent = () => set({ ...read(), view: "closed" });

/** Removes cookies Google and Meta set earlier, for someone who takes their yes back. */
function forget(names: RegExp) {
  const parts = location.hostname.split(".");
  const domains = ["", ...parts.slice(0, -1).map((_, i) => `; domain=.${parts.slice(i).join(".")}`)];
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0];
    if (names.test(name)) domains.forEach((d) => (document.cookie = `${name}=; path=/; max-age=0${d}`));
  }
}

export function saveConsent(choice: Choice) {
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ ...choice, at: Date.now() }));
  } catch {
    // storage blocked: the choice still holds for this visit
  }
  const ads = choice.ads ? "granted" : "denied";
  window.gtag?.("consent", "update", {
    analytics_storage: choice.analytics ? "granted" : "denied",
    ad_storage: ads,
    ad_user_data: ads,
    ad_personalization: ads,
  });
  track("consent_update");
  if (!choice.analytics) forget(/^_(ga|gid|gat)/);
  if (!choice.ads) forget(/^_(gcl|fbp|fbc)/);
  set({ view: "closed", choice });
}
