/** v2 motion tokens (spec: docs/v2-design.md). */
export const ease = {
  /** reveals, entrances: the most common curve across the reference sites */
  out: [0.16, 1, 0.3, 1] as const,
  /** curtains, menus, panel swaps */
  inOut: [0.76, 0, 0.24, 1] as const,
  /** gentle settle for hovers */
  soft: [0.25, 1, 0.5, 1] as const,
};

export const dur = { sm: 0.6, md: 0.9, lg: 1.2 } as const;

export const stagger = { words: 0.06, lines: 0.08, items: 0.07 } as const;

/** Shared viewport trigger: fire a little before the element is fully in. */
export const inViewMargin = "0px 0px -12% 0px";
