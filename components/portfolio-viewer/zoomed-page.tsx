"use client";

import { useLayoutEffect, useRef, type PointerEvent } from "react";
import Image from "next/image";
import { PAGE_HEIGHT, PAGE_WIDTH } from "@/lib/portfolio-types";

/** Point on the page (0–1 on each axis) to centre when zooming in. */
export interface ZoomPoint {
  x: number;
  y: number;
}

interface ZoomedPageProps {
  src: string;
  alt: string;
  point: ZoomPoint;
  onClose: () => void;
}

/** One page at reading size. Scroll or drag to move, click to zoom back out. */
export function ZoomedPage({ src, alt, point, onClose }: ZoomedPageProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const movedRef = useRef(false);

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollLeft = point.x * scroller.scrollWidth - scroller.clientWidth / 2;
    scroller.scrollTop = point.y * scroller.scrollHeight - scroller.clientHeight / 2;
    scroller.focus({ preventScroll: true });
  }, [point]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    movedRef.current = false;
    // Touch already pans natively; only the mouse needs drag-to-pan.
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const { scrollLeft, scrollTop } = event.currentTarget;
    dragRef.current = { x: event.clientX, y: event.clientY, left: scrollLeft, top: scrollTop };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (Math.hypot(dx, dy) > 5) movedRef.current = true;
    event.currentTarget.scrollLeft = drag.left - dx;
    event.currentTarget.scrollTop = drag.top - dy;
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  return (
    <div
      ref={scrollerRef}
      tabIndex={0}
      role="region"
      aria-label={`${alt}, zoomed in`}
      className="absolute inset-0 z-10 cursor-zoom-out overflow-auto overscroll-contain bg-[#F2F2F2] outline-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerLeave={endDrag}
      onClick={() => {
        if (!movedRef.current) onClose();
      }}
    >
      <Image
        src={src}
        alt={alt}
        width={PAGE_WIDTH}
        height={PAGE_HEIGHT}
        unoptimized
        draggable={false}
        className="mx-auto h-auto w-[900px] max-w-none select-none bg-white md:w-[1414px]"
      />
    </div>
  );
}
