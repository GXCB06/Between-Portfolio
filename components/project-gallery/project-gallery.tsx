"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { FadeIn } from "@/components/motion/fade-in";
import { InfiniteGallery } from "@/components/project-gallery/gallery-carousel";
import { PORTFOLIO_SECTION_ID, PORTFOLIO_SHELF_PATH } from "@/lib/links";
import type { PortfolioCategory } from "@/lib/portfolio-types";
import { cn } from "@/lib/utils";

/** Remembers the open tab so Back from the viewer returns to it. */
const ACTIVE_TAB_STORAGE_KEY = "between:gallery-tab";

interface ProjectGalleryProps {
  categories: PortfolioCategory[];
}

export function ProjectGallery({ categories }: ProjectGalleryProps) {
  const [activeCategory, setActiveCategory] = useState("portfolio");

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(ACTIVE_TAB_STORAGE_KEY);
      if (saved && categories.some((category) => category.key === saved)) {
        setActiveCategory(saved);
      }
    } catch {
      // Storage can be blocked; the default tab is fine.
    }
  }, [categories]);

  const selectCategory = (key: string) => {
    setActiveCategory(key);
    try {
      sessionStorage.setItem(ACTIVE_TAB_STORAGE_KEY, key);
    } catch {
      // Same as above: remembering the tab is optional.
    }
  };

  const currentCategory =
    categories.find((category) => category.key === activeCategory) ??
    categories[0];

  if (!currentCategory) return null;

  return (
    <section
      id={PORTFOLIO_SECTION_ID}
      aria-labelledby="projects-heading"
      className="scroll-mt-28 overflow-hidden bg-white px-4 py-16 md:py-20"
    >
      <FadeIn className="mx-auto max-w-[464px] text-center">
        <h2
          id="projects-heading"
          className="text-[30px] font-bold leading-[1.15] tracking-[-0.02em] text-black sm:text-[36px] md:text-[48px]"
        >
          Explore my projects
          <br />
          in seconds.
        </h2>
      </FadeIn>

      <div className="mx-auto mt-8 flex justify-center">
        <div
          className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-[26px] bg-[#F0F0F0] p-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Project categories"
        >
          {categories.map((category) => (
            <button
              key={category.key}
              id={`tab-${category.key}`}
              role="tab"
              aria-selected={currentCategory.key === category.key}
              aria-controls={`panel-${category.key}`}
              onClick={() => selectCategory(category.key)}
              className={cn(
                "whitespace-nowrap rounded-[21px] px-3 py-2 text-[12px] font-semibold transition-all duration-300 sm:px-4",
                currentCategory.key === category.key
                  ? "bg-white text-[#494949] shadow-sm"
                  : "text-[#5F5F5F] hover:text-[#333333]"
              )}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className="mt-10 md:mt-12"
        id={`panel-${currentCategory.key}`}
        role="tabpanel"
        aria-labelledby={`tab-${currentCategory.key}`}
      >
        <AnimatePresence mode="popLayout">
          <motion.div
            key={currentCategory.key}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <InfiniteGallery
              items={currentCategory.items}
              categoryKey={currentCategory.key}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-10 flex justify-center">
        <Link
          href={PORTFOLIO_SHELF_PATH}
          className="group inline-flex items-center gap-2 text-[21px] font-semibold text-black"
        >
          View all projects
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
}
