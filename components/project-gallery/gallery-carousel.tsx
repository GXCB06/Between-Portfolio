"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValue } from "framer-motion";
import type { PortfolioItem } from "@/lib/portfolio-types";
import { cn } from "@/lib/utils";

const CARD_WIDTH = 277;
const CARD_HEIGHT = 392;
const CARD_GAP = 24;
const CARD_WIDTH_MOBILE = 200;
const CARD_HEIGHT_MOBILE = 284;
const SCROLL_SPEED = 0.55;
const WIDEST_SCREEN = 2600;
const DESKTOP_QUERY = "(min-width: 768px)";
/** A drag longer than this is a swipe, not a click on a card. */
const CLICK_TOLERANCE = 6;

/** Remembers which cards were in view when one was opened, so Back shows them again. */
const POSITION_STORAGE_KEY = "between:gallery-position";

/** How far along the loop `categoryKey` was, from 0 to 1. */
function readPosition(categoryKey: string): number {
  try {
    const [key, position] = (sessionStorage.getItem(POSITION_STORAGE_KEY) ?? "").split("|");
    return key === categoryKey ? Number(position) || 0 : 0;
  } catch {
    // Storage can be blocked; starting from the first card is fine.
    return 0;
  }
}

interface InfiniteGalleryProps {
  items: PortfolioItem[];
  categoryKey: string;
}

/**
 * Memoized gallery card — prevents re-renders when parent state changes.
 * Uses pure CSS for visual effects instead of per-card JS useTransform callbacks.
 */
const GalleryCard = memo(function GalleryCard({
  item,
  isDuplicate,
}: {
  item: PortfolioItem;
  /** Copies that only exist for the infinite loop are hidden from keyboards and screen readers. */
  isDuplicate: boolean;
}) {
  return (
    <Link
      href={item.href}
      draggable={false}
      prefetch={false}
      tabIndex={isDuplicate ? -1 : undefined}
      aria-hidden={isDuplicate || undefined}
      className={cn(
        "gallery-card relative shrink-0 overflow-hidden rounded-[10px] bg-white",
        "shadow-[0_0_4px_rgba(0,0,0,0.25)]"
      )}
      style={{ willChange: "transform", transform: "translateZ(0)" }}
    >
      {/* Mobile size */}
      <div
        className="relative overflow-hidden md:hidden"
        style={{ width: CARD_WIDTH_MOBILE, height: CARD_HEIGHT_MOBILE }}
      >
        <Image
          src={item.image}
          alt={item.alt}
          fill
          sizes="200px"
          className="object-cover"
          draggable={false}
          loading="lazy"
        />
      </div>
      {/* Desktop size */}
      <div
        className="relative hidden overflow-hidden md:block"
        style={{ width: CARD_WIDTH, height: CARD_HEIGHT }}
      >
        <Image
          src={item.image}
          alt={item.alt}
          fill
          sizes="277px"
          className="object-cover"
          draggable={false}
          loading="lazy"
        />
      </div>
    </Link>
  );
});

export function InfiniteGallery({ items, categoryKey }: InfiniteGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [isDesktop, setIsDesktop] = useState(true);
  const isPausedRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragDistanceRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  // Three copies make the loop seamless; short portfolios need more to fill a wide screen
  const loopItems = useMemo(() => {
    if (items.length === 0) return [];
    const shortestSet = items.length * (CARD_WIDTH_MOBILE + CARD_GAP);
    const copies = Math.max(3, 2 + Math.ceil(WIDEST_SCREEN / shortestSet));
    return Array.from({ length: copies }, () => items).flat();
  }, [items]);
  const singleSetWidth =
    items.length * ((isDesktop ? CARD_WIDTH : CARD_WIDTH_MOBILE) + CARD_GAP);

  // Cards are narrower below the md breakpoint, so the loop length changes with it
  useEffect(() => {
    const query = window.matchMedia(DESKTOP_QUERY);
    const update = () => setIsDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Start from the first card, or from where the visitor left
  useEffect(() => {
    if (singleSetWidth > 0) {
      x.set(-singleSetWidth * (1 + readPosition(categoryKey)));
    }
  }, [categoryKey, singleSetWidth, x]);

  const normalizePosition = useCallback(
    (value: number) => {
      if (singleSetWidth <= 0) return value;
      let next = value;
      while (next <= -singleSetWidth * 2) next += singleSetWidth;
      while (next > -singleSetWidth) next -= singleSetWidth;
      return next;
    },
    [singleSetWidth]
  );

  // Single RAF loop — drives the auto-scroll. No per-card JS transforms.
  // People who prefer less motion swipe or tab through the cards instead.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lastTime = performance.now();

    const tick = (time: number) => {
      const delta = time - lastTime;
      lastTime = time;

      if (!isPausedRef.current && !isDraggingRef.current && singleSetWidth > 0) {
        const next = normalizePosition(
          x.get() - SCROLL_SPEED * (delta / 16.67)
        );
        x.set(next);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [normalizePosition, singleSetWidth, x]);

  const handlePause = useCallback(() => { isPausedRef.current = true; }, []);
  const handleResume = useCallback(() => { isPausedRef.current = false; }, []);

  // Tabbing to an off-screen card makes the browser scroll the container; undo it on leave.
  const handleBlur = useCallback(() => {
    if (containerRef.current) containerRef.current.scrollLeft = 0;
    isPausedRef.current = false;
  }, []);

  if (items.length === 0) return null;

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden py-2"
      onMouseEnter={handlePause}
      onMouseLeave={handleResume}
      onTouchStart={handlePause}
      onTouchEnd={handleResume}
      onFocus={handlePause}
      onBlur={handleBlur}
      onPointerDownCapture={() => { dragDistanceRef.current = 0; }}
      onClickCapture={(event) => {
        if (dragDistanceRef.current > CLICK_TOLERANCE) {
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        try {
          const position = -normalizePosition(x.get()) / singleSetWidth - 1;
          sessionStorage.setItem(POSITION_STORAGE_KEY, `${categoryKey}|${position}`);
        } catch {
          // Same as above: remembering the position is optional.
        }
      }}
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-white via-white/80 to-transparent md:w-20" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-white via-white/80 to-transparent md:w-20" />

      <motion.div
        drag="x"
        dragElastic={0.05}
        dragMomentum={false}
        style={{ x, willChange: "transform", transform: "translateZ(0)" }}
        onDragStart={() => {
          isDraggingRef.current = true;
          isPausedRef.current = true;
        }}
        onDrag={(_, info) => {
          dragDistanceRef.current = Math.max(
            dragDistanceRef.current,
            Math.abs(info.offset.x)
          );
        }}
        onDragEnd={() => {
          x.set(normalizePosition(x.get()));
          isDraggingRef.current = false;
          isPausedRef.current = false;
        }}
        className="flex cursor-grab gap-6 active:cursor-grabbing"
      >
        {loopItems.map((item, index) => (
          <GalleryCard
            key={`${categoryKey}-${item.id}-${index}`}
            item={item}
            isDuplicate={Math.floor(index / items.length) !== 1}
          />
        ))}
      </motion.div>
    </div>
  );
}
