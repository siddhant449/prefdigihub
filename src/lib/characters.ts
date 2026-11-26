/**
 * Open Peeps by Pablo Stanley — CC0 (openpeeps.com), composed from
 * @opeepsfun/open-peeps (MIT). Each character is split into a body and a head
 * SVG sharing one viewBox (plus a paper "head-edge" silhouette). The sticker
 * edge is baked into the files, so no CSS filters run while heads move; `pivot` is the neck point in % of that box, used as
 * the head's rotation origin.
 */
export type PeepId =
  | "03-shop-owner"
  | "04-business-owner-blazer"
  | "05-chooser-pointing"
  | "07-happy-customer-dancing"
  | "09-walker-tee"
  | "10-walker-pants"
  | "11-casual-hands-in-pockets";

export const peeps: Record<PeepId, { w: number; h: number; pivot: [number, number] }> = {
  "03-shop-owner": { w: 1370, h: 3165, pivot: [58.83, 18.8] },
  "04-business-owner-blazer": { w: 1346, h: 3179, pivot: [52.3, 19.44] },
  "05-chooser-pointing": { w: 1600, h: 2999, pivot: [39.5, 23.01] },
  "07-happy-customer-dancing": { w: 1650, h: 3282, pivot: [46.36, 20.08] },
  "09-walker-tee": { w: 1335, h: 3217, pivot: [51.99, 20.52] },
  "10-walker-pants": { w: 1335, h: 3257, pivot: [51.99, 21.49] },
  "11-casual-hands-in-pockets": { w: 1375, h: 3194, pivot: [64.8, 18.63] },
};
