"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useIntroReady } from "@/components/providers/intro";
import { serviceHref } from "@/lib/content";

/**
 * Gets pages and pictures ready before they are needed, so moving around the
 * site feels instant and photos are already there when they scroll into view:
 * - the current page: once it has loaded (on a first visit, while the intro is
 *   still playing), its lazy images are fetched too, in page order
 * - every other page: once the intro is gone and the browser is idle, its route
 *   is prefetched and its images are fetched in the background (all of them on
 *   desktop, the first few on phones or slow connections)
 * - intent: hovering, touching or focusing a link fetches that page's images
 *   straight away
 * The images are found in each page's own static HTML, so the browser picks the
 * exact same file (srcset and sizes) the page will ask for, and it comes from
 * cache. Nothing is fetched in the background when the browser asks to save
 * data. Delivery only: what is shown and how it animates does not change.
 */
const ROUTES = ["/", "/about", "/services", ...Object.values(serviceHref)];

type Connection = { saveData?: boolean; effectiveType?: string };
const connection = () => (navigator as Navigator & { connection?: Connection }).connection;
const saveData = () => connection()?.saveData === true;
const constrained = () =>
  window.matchMedia("(max-width: 767px)").matches || /2g|3g/.test(connection()?.effectiveType ?? "");

type Asset = { src: string; srcset: string; sizes: string };

/** Runs `cb` after the window has loaded and the main thread is idle. Returns a cancel function. */
function afterLoadIdle(cb: () => void, timeout = 2000) {
  let id = 0;
  const ric = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 250));
  const cic = window.cancelIdleCallback ?? window.clearTimeout;
  const go = () => (id = ric(cb, { timeout }));
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
  return () => {
    window.removeEventListener("load", go);
    if (id) cic(id);
  };
}

const idle = () => new Promise<void>((r) => afterLoadIdle(r, 1500));

/** The images (and video posters) a page shows, read from its static HTML. */
const pageAssets = new Map<string, Promise<Asset[]>>();
function assetsOf(route: string) {
  let found = pageAssets.get(route);
  if (!found) {
    found = fetch(route, { credentials: "same-origin" })
      .then((r) => (r.ok ? r.text() : ""))
      .then(scanAssets)
      .catch(() => []);
    pageAssets.set(route, found);
  }
  return found;
}

const entities: Record<string, string> = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", "#39": "'", "#x27": "'" };
const decode = (v: string) => v.replace(/&(amp|quot|apos|lt|gt|#39|#x27);/g, (_, k: string) => entities[k]);
const attr = (tag: string, name: string) => {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`, "i"));
  return m ? decode(m[1]) : "";
};

/**
 * Finds the <img> and <video poster> tags in a page's HTML with a light text
 * scan instead of building a whole document (DOMParser on a full page is a
 * long main-thread task). The whole body counts: sections below the fold are
 * streamed in hidden blocks after <main>. The navbar and footer logos are
 * already loaded, so those blocks are skipped.
 */
function scanAssets(html: string): Asset[] {
  const body = html.replace(/<(header|nav|footer)\b[\s\S]*?<\/\1>/g, "");
  const list: Asset[] = [];
  for (const [tag] of body.matchAll(/<(?:img|video)\b[^>]*>/g)) {
    if (tag.startsWith("<video")) {
      const poster = attr(tag, "poster");
      if (poster) list.push({ src: poster, srcset: "", sizes: "" });
    } else {
      const src = attr(tag, "src");
      if (src) list.push({ src, srcset: attr(tag, "srcset"), sizes: attr(tag, "sizes") });
    }
  }
  return list;
}

// Detached images keep loading only while referenced; hold them until done.
const loading = new Set<HTMLImageElement>();
const warmed = new Set<string>();
function warm({ src, srcset, sizes }: Asset, priority: "high" | "low") {
  const key = `${src}|${srcset}|${sizes}`;
  if (warmed.has(key)) return;
  warmed.add(key);
  const img = new Image();
  img.decoding = "async";
  img.fetchPriority = priority;
  // same srcset and sizes as the page's <img>: the browser picks the same file
  if (sizes) img.sizes = sizes;
  if (srcset) img.srcset = srcset;
  img.src = src;
  loading.add(img);
  img.onload = img.onerror = () => loading.delete(img);
}

/**
 * Fetches the current page's lazy images, top to bottom, at low priority,
 * through detached copies: the page's own <img> elements are left untouched
 * (React may not have hydrated them yet) and find the file in the cache.
 */
function loadCurrentPage() {
  document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => {
    if (img.complete) return;
    warm({ src: img.getAttribute("src") ?? "", srcset: img.getAttribute("srcset") ?? "", sizes: img.getAttribute("sizes") ?? "" }, "low");
  });
}

const routeOf = (target: EventTarget | null) => {
  const a = target instanceof Element ? target.closest("a[href]") : null;
  if (!(a instanceof HTMLAnchorElement)) return null;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || url.pathname === location.pathname) return null;
  return ROUTES.includes(url.pathname) ? url.pathname : null;
};

export function Warmup() {
  const router = useRouter();
  const pathname = usePathname();
  const ready = useIntroReady();

  // the page being shown (again after each navigation, once the new page is in)
  useEffect(() => {
    if (saveData()) return;
    return afterLoadIdle(loadCurrentPage);
  }, [pathname]);

  // every other page, in navigation order, after the intro and when idle
  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const cancel = afterLoadIdle(async () => {
      const few = constrained();
      for (const route of ROUTES) {
        if (cancelled) return;
        if (route === location.pathname) continue;
        router.prefetch(route);
        if (!saveData()) {
          const assets = await assetsOf(route);
          (few ? assets.slice(0, 6) : assets).forEach((a) => warm(a, "low"));
        }
        await idle();
      }
    });
    return () => {
      cancelled = true;
      cancel();
    };
  }, [ready, router]);

  // intent: the page a visitor is about to open gets its images first
  useEffect(() => {
    const onIntent = (e: Event) => {
      const route = routeOf(e.target);
      if (!route) return;
      router.prefetch(route);
      if (!saveData()) assetsOf(route).then((list) => list.forEach((a) => warm(a, "high")));
    };
    const opts = { passive: true, capture: true };
    document.addEventListener("pointerover", onIntent, opts);
    document.addEventListener("touchstart", onIntent, opts);
    document.addEventListener("focusin", onIntent, opts);
    return () => {
      document.removeEventListener("pointerover", onIntent, opts);
      document.removeEventListener("touchstart", onIntent, opts);
      document.removeEventListener("focusin", onIntent, opts);
    };
  }, [router]);

  return null;
}
