import type { ReactNode } from "react";

/**
 * "Get found *everywhere*" -> Get found <serif italic brand>everywhere</serif>.
 * Content files mark the accent with asterisks so copy stays plain strings.
 */
export function accent(text: string, className = "em-serif text-brand"): ReactNode {
  const parts = text.split(/\*([^*]+)\*/g);
  if (parts.length === 1) return text;
  return parts.map((p, i) =>
    i % 2 ? (
      <span key={i} className={className}>
        {p}
      </span>
    ) : (
      p
    ),
  );
}

/** the same text without the markers (titles, aria labels, metadata) */
export const plain = (text: string) => text.replace(/\*/g, "");
