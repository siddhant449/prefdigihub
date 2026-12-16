"use client";

import { AnimatePresence, motion } from "motion/react";
import { Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useConsent } from "@/lib/consent";
import { contact } from "@/lib/content";
import { WhatsAppButton, WhatsAppIcon } from "@/components/ui/whatsapp-button";
import { useSafeReducedMotion } from "@/components/ui/use-safe-reduced-motion";

/**
 * Always-there contact. Everywhere: the floating WhatsApp button. Below lg also
 * a bar with WhatsApp + Call, which appears once the hero has scrolled away and
 * steps aside at the footer (which has its own contacts); the floating button
 * makes way for it, so phones never show two WhatsApp buttons at once.
 */
export function QuickContact() {
  const reduce = useSafeReducedMotion();
  const [pastHero, setPastHero] = useState(false);
  const [atFooter, setAtFooter] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const pathname = usePathname();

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
    // a long form asks for room: no bar between the fields and the keyboard
    const form = document.querySelector("[data-quiet-contact]");
    if (form) {
      const io = new IntersectionObserver(([e]) => setQuiet(e.isIntersecting), { rootMargin: "-30% 0px -30% 0px" });
      io.observe(form);
      observers.push(io);
    }
    return () => {
      observers.forEach((o) => o.disconnect());
      setQuiet(false);
    };
  }, [pathname]); // every page's hero is #top; re-observe after a route change

  // the cookie card uses the same corner: contacts wait until it has been answered
  const asking = useConsent().view !== "closed";
  const show = pastHero && !atFooter && !quiet && !asking;

  return (
    <>
      <WhatsAppButton hidden={asking} hiddenOnPhones={show} />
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
            <div className="mx-auto grid max-w-md grid-cols-2 gap-2 rounded-[22px] border border-line bg-surface p-2 shadow-[0_20px_50px_-20px_rgba(6,22,63,0.35)]">
              <a
                href={contact.whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-2xl bg-brand py-3.5 text-[16px] font-semibold text-white transition-colors hover:bg-navy focus-visible:bg-navy active:bg-navy"
              >
                <WhatsAppIcon className="size-[18px]" />
                WhatsApp
              </a>
              <a
                href={contact.phoneHref}
                className="flex items-center justify-center gap-2 rounded-2xl bg-ink py-3.5 text-[16px] font-semibold text-on-ink transition-colors hover:bg-brand focus-visible:bg-brand active:bg-brand"
              >
                <Phone size={18} aria-hidden />
                Call
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
