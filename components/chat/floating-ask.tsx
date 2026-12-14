"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { CHAT_PATH, CTA_SECTION_ID, FOOTER_ID, HERO_SECTION_ID } from "@/lib/links";

/**
 * The way to the chat once the hero's own button is out of sight. Steps aside for the
 * contact banner and the footer, whose links it would cover.
 */
export function FloatingAsk() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const inView = new Set<string>();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) inView.add(target.id);
        else inView.delete(target.id);
      }
      setVisible(inView.size === 0);
    });
    for (const id of [HERO_SECTION_ID, CTA_SECTION_ID, FOOTER_ID]) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        // The wrapper centres the button, so the animation is free to use transforms.
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-30 flex justify-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto"
          >
            <Link
              href={CHAT_PATH}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-[#D1D1D1] bg-white px-5 text-[14px] font-semibold text-black shadow-[0_4px_20px_rgba(0,0,0,0.16)] transition-colors hover:bg-[#F5F5F5]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Chat with me
            </Link>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
