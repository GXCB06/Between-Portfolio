"use client";

import { useEffect, useCallback, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { LoaderCircle, X, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/lib/utils";

interface InfographicDialogProps {
  onClose: () => void;
  imageSrc: string;
  title: string;
}

interface InfographicModalProps extends InfographicDialogProps {
  open: boolean;
}

const MIN_SCALE = 1;
const MAX_SCALE = 5;
const CONTROL =
  "flex h-11 w-11 items-center justify-center rounded-full bg-white text-black shadow-lg transition-colors hover:bg-[#F0F0F0] disabled:opacity-40 focus-visible:outline-white!";
const FADE = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.2 },
};
const clamp = (v: number, min: number, max: number) =>
  Math.min(Math.max(v, min), max);

function pinchDist(e: React.TouchEvent): number {
  return Math.hypot(
    e.touches[0].clientX - e.touches[1].clientX,
    e.touches[0].clientY - e.touches[1].clientY
  );
}

export function InfographicModal({ open, ...dialog }: InfographicModalProps) {
  return <AnimatePresence>{open && <InfographicDialog key="dialog" {...dialog} />}</AnimatePresence>;
}

/** The browser's own modal dialog: it keeps the keyboard inside and hides the page behind. */
function InfographicDialog({ onClose, imageSrc, title }: InfographicDialogProps) {
  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const [isLoaded, setIsLoaded] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Refs for gesture tracking
  const lastPinchDist = useRef<number | null>(null);
  const lastTap = useRef<number>(0);
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const scaleRef = useRef(scale);
  scaleRef.current = scale;

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement as HTMLElement | null;
    dialog?.showModal();
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      opener?.focus({ preventScroll: true });
    };
  }, []);

  // ── Touch handlers ──────────────────────────────────────
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      // Pinch start
      lastPinchDist.current = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    } else if (e.touches.length === 1) {
      // Pan start
      isDragging.current = true;
      dragStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };

      // Double-tap to reset / zoom
      const now = Date.now();
      if (now - lastTap.current < 300) {
        // Double tap
        setScale((s) => {
          const next = s > 1.1 ? 1 : 2.5;
          if (next === 1) setTranslate({ x: 0, y: 0 });
          return next;
        });
      }
      lastTap.current = now;
    }
  }, []);

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault(); // prevent page scroll while interacting
      if (e.touches.length === 2 && lastPinchDist.current !== null) {
        // Pinch zoom
        const newDist = pinchDist(e);
        const delta = newDist / lastPinchDist.current;
        lastPinchDist.current = newDist;
        setScale((s) => clamp(s * delta, MIN_SCALE, MAX_SCALE));
      } else if (e.touches.length === 1 && isDragging.current) {
        // Pan — only allowed when zoomed in
        if (scaleRef.current <= 1) return;
        const dx = e.touches[0].clientX - dragStart.current.x;
        const dy = e.touches[0].clientY - dragStart.current.y;
        setTranslate((t) => ({ x: t.x + dx, y: t.y + dy }));
        dragStart.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        };
      }
    },
    []
  );

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (e.touches.length < 2) {
      lastPinchDist.current = null;
    }
    if (e.touches.length === 0) {
      isDragging.current = false;
      // Snap back to center if scale is at 1
      setScale((s) => {
        if (s <= 1) {
          setTranslate({ x: 0, y: 0 });
          return 1;
        }
        return s;
      });
    }
  }, []);

  // ── Zoom buttons (desktop / accessibility) ───────────────
  const zoomIn = () => setScale((s) => clamp(s * 1.4, MIN_SCALE, MAX_SCALE));
  const zoomOut = () => {
    setScale((s) => {
      const next = clamp(s / 1.4, MIN_SCALE, MAX_SCALE);
      if (next <= 1) setTranslate({ x: 0, y: 0 });
      return next;
    });
  };

  const handleBackdropClick = () => {
    if (scale > 1) {
      // First click when zoomed: reset zoom rather than close
      setScale(1);
      setTranslate({ x: 0, y: 0 });
    } else {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent"
      // Escape: let the closing animation play instead of disappearing at once.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
    >
      {/* A plain colour: blurring the whole page made opening and closing slow. */}
      <motion.div className="absolute inset-0 bg-black/80" {...FADE} />

      <div
        className="absolute inset-0 flex items-start justify-center overflow-y-auto px-4 py-16"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ touchAction: "none" }}
        onClick={handleBackdropClick}
      >
        {!isLoaded && (
          <p role="status" className="absolute inset-0 flex items-center justify-center">
            <LoaderCircle
              className="h-9 w-9 animate-spin text-white motion-reduce:animate-none"
              aria-hidden="true"
            />
            <span className="sr-only">Loading</span>
          </p>
        )}
        {/* stopPropagation so clicks on the image don't close */}
        <motion.div
          className="my-auto flex w-full max-w-[960px] items-center justify-center"
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          onClick={(event) => isLoaded && event.stopPropagation()}
        >
          {/* Zoom + pan transform layer */}
          <div
            style={{
              transform: `scale(${scale}) translate(${translate.x / scale}px, ${translate.y / scale}px)`,
              transformOrigin: "center center",
              cursor: scale > 1 ? "grab" : "default",
              transition: isDragging.current ? "none" : "transform 0.15s ease-out",
              willChange: "transform",
            }}
          >
            <Image
              src={imageSrc}
              alt={title}
              width={960}
              height={1200}
              className={cn(
                "h-auto max-h-[calc(100dvh-8rem)] w-full rounded-2xl object-contain transition-opacity duration-200",
                !isLoaded && "opacity-0"
              )}
              loading="eager"
              draggable={false}
              onLoad={() => setIsLoaded(true)}
              onError={() => setIsLoaded(true)}
            />
          </div>
        </motion.div>
      </div>

      <motion.div className="absolute right-3 top-3 flex items-center gap-2" {...FADE}>
        <button
          type="button"
          onClick={zoomOut}
          disabled={scale <= 1}
          aria-label="Zoom out"
          className={CONTROL}
        >
          <ZoomOut className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={zoomIn}
          disabled={scale >= MAX_SCALE}
          aria-label="Zoom in"
          className={CONTROL}
        >
          <ZoomIn className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
        </button>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className={CONTROL}>
          <X className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
        </button>
      </motion.div>

      <motion.p
        className="pointer-events-none absolute bottom-4 left-1/2 w-max max-w-[90vw] -translate-x-1/2 rounded-full bg-black/70 px-4 py-2 text-[12px] font-medium text-white"
        {...FADE}
      >
        <span className="hidden pointer-coarse:inline">
          {scale > 1 ? "Drag to move · double-tap to reset" : "Pinch or double-tap to zoom"}
        </span>
        <span className="pointer-coarse:hidden">
          {scale > 1 ? "Click outside the picture to reset" : "Press Esc to close"}
        </span>
      </motion.p>
    </dialog>
  );
}
