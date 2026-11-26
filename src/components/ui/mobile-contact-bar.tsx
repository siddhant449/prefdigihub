"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MessageCircle, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { contact } from "@/lib/content";

/**
 * Phone-first contact bar (below lg): WhatsApp + Call, the two ways people in
 * India and the UAE actually reach a business. Appears once the hero has
 * scrolled away and steps aside when the footer (which has its own contacts)
 * comes into view.
 */
export function MobileContactBar() {
  const reduce = useReducedMotion();
  const [pastHero, setPastHero] = useState(false);
  const [atFooter, setAtFooter] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("top");
    const footer = document.querySelector("footer");
    const observers: IntersectionObserver[] = [];
    if (hero) {
      const io = new IntersectionObserver(([e]) => setPastHero(!e.isIntersecting), { threshold: 0 });
      io.observe(hero);
      observers.push(io);
    }
    if (footer) {
      const io = new IntersectionObserver(([e]) => setAtFooter(e.isIntersecting), { threshold: 0 });
      io.observe(footer);
      observers.push(io);
    }
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const show = pastHero && !atFooter;

  return (
    <AnimatePresence>
      {show && (
        <motion.nav
          aria-label="Quick contact"
          className="fixed inset-x-0 bottom-0 z-[50] px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
          initial={{ y: "110%" }}
          animate={{ y: "0%" }}
          exit={{ y: "110%" }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 34 }}
        >
          <div className="mx-auto grid max-w-md grid-cols-2 gap-2 rounded-[22px] border border-white/10 bg-ink/95 p-2 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)]">
            <a
              href={contact.whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-2xl bg-signal py-3.5 text-[15px] font-semibold text-ink transition-colors active:bg-white hover:bg-white focus-visible:bg-white"
            >
              <MessageCircle size={18} aria-hidden />
              WhatsApp
            </a>
            <a
              href={contact.phoneHref}
              className="flex items-center justify-center gap-2 rounded-2xl border border-white/20 bg-ink py-3.5 text-[15px] font-semibold text-white transition-colors active:bg-white active:text-ink hover:border-white focus-visible:border-white"
            >
              <Phone size={18} aria-hidden />
              Call
            </a>
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
