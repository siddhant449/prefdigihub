"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";

/**
 * One link for the whole site:
 * - "/about", "/services/seo": client-side navigation (next/link)
 * - "/#results" while already on the home page: a plain "#results" anchor, so
 *   Lenis smooth-scrolls to it instead of a route change
 * - "#x", "tel:", "mailto:", "https://": a plain <a>
 */
export function SmartLink({ href = "", ...props }: ComponentProps<"a">) {
  const path = usePathname();
  let h = href;
  if (h.startsWith("/#") && path === "/") h = h.slice(1);
  if (h.startsWith("/")) return <Link href={h} {...(props as Omit<ComponentProps<typeof Link>, "href">)} />;
  return <a href={h} {...props} />;
}
