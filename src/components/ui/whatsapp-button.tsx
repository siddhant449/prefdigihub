"use client";

import { motion } from "motion/react";
import { contact } from "@/lib/content";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/** WhatsApp glyph (Simple Icons, CC0). */
export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

const RING = "absolute inset-0 rounded-full bg-[#25D366] opacity-0 will-change-transform";

/**
 * Floating WhatsApp button, bottom right on every page. Every seven seconds it
 * sends out two rings and gives a small nudge (CSS, transform and opacity only).
 * On phones it makes way while the contact bar, which has WhatsApp too, is up.
 */
export function WhatsAppButton({ hidden, hiddenOnPhones }: { hidden: boolean; hiddenOnPhones: boolean }) {
  const reduce = useSafeReducedMotion();
  return (
    <motion.div
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[50] lg:right-7 lg:bottom-7"
      initial={reduce ? false : { scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 20, delay: 1.4 }}
    >
      <a
        href={contact.whatsapp.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp (opens in a new tab)"
        className={cn(
          "group relative grid size-14 place-items-center rounded-full outline-none transition-[scale,opacity,visibility] duration-300 focus-visible:ring-4 focus-visible:ring-[#25D366]/50 lg:size-[60px]",
          hidden && "invisible scale-50 opacity-0",
          hiddenOnPhones && "max-lg:invisible max-lg:scale-50 max-lg:opacity-0",
        )}
      >
        <span aria-hidden className={RING} style={{ animation: "wa-ring 7s ease-out 3s infinite" }} />
        <span aria-hidden className={RING} style={{ animation: "wa-ring 7s ease-out 3.35s infinite" }} />
        <span className="relative grid size-full place-items-center rounded-full bg-[#25D366] text-white shadow-[0_14px_34px_-10px_rgba(6,22,63,0.6)] transition-colors duration-300 group-hover:bg-[#1EBE5A]">
          <span style={{ animation: "wa-nudge 7s ease-in-out 3s infinite" }}>
            <WhatsAppIcon className="size-[30px] lg:size-8" />
          </span>
        </span>
        {/* name, on hover and keyboard focus */}
        <span
          aria-hidden
          className="pointer-events-none absolute right-full mr-3 hidden translate-x-2 rounded-full bg-ink px-4 py-2 text-[15px] font-medium whitespace-nowrap text-on-ink opacity-0 shadow-[var(--shadow-soft)] transition-[translate,opacity] duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 lg:block"
        >
          Chat on WhatsApp
        </span>
      </a>
    </motion.div>
  );
}
