"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Maximize,
  MessageCircle,
  Minimize,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { ZoomedPage, type ZoomPoint } from "@/components/portfolio-viewer/zoomed-page";
import { BackLink, useCameFrom, type Place } from "@/components/ui/back-link";
import { chatHref, EXTERNAL_LINK_PROPS, PORTFOLIO_SHELF_PATH } from "@/lib/links";
import { pageAlt, parsePage, type Portfolio } from "@/lib/portfolio-types";
import { cn } from "@/lib/utils";

/** Page images are only mounted this many pages either side of the current one. */
const PRELOAD_RANGE = 2;

const ICON_BUTTON =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-black transition-colors hover:bg-black/5 disabled:pointer-events-none disabled:opacity-30";

const SHELF: Place = { href: PORTFOLIO_SHELF_PATH, label: "All portfolios" };
const BACK =
  "flex h-11 shrink-0 items-center gap-2 rounded-full px-3 text-[14px] font-semibold text-black hover:bg-black/5";
const BACK_LABEL = "sr-only sm:not-sr-only";

interface PortfolioViewerProps {
  portfolio: Portfolio;
  initialPage: number;
  /** Where the viewer lives; the page number is added to it as ?page=N. */
  path: string;
  /** A fixed way out. Left out, Back returns to where the visitor came from. */
  back?: Place;
  /** Questions the chat can answer about the pages, by page id. Drafts have none. */
  questions?: Record<string, string>;
}

export function PortfolioViewer({
  portfolio,
  initialPage,
  path,
  back,
  questions = {},
}: PortfolioViewerProps) {
  const { title, pages } = portfolio;
  const count = pages.length;

  const cameFrom = useCameFrom();
  const [page, setPage] = useState(initialPage);
  const [zoomPoint, setZoomPoint] = useState<ZoomPoint | null>(null);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const trackWidthRef = useRef(0);
  const thumbsRef = useRef<HTMLOListElement>(null);
  const pageRef = useRef(initialPage);

  const current = pages[page - 1];
  const links = current.links ?? [];
  const question = questions[current.id];
  const isZoomed = zoomPoint !== null;

  const scrollToPage = useCallback((target: number, behavior: ScrollBehavior) => {
    const track = trackRef.current;
    track?.scrollTo({ left: (target - 1) * track.clientWidth, behavior });
  }, []);

  const goTo = useCallback(
    (target: number) => {
      const next = Math.min(Math.max(target, 1), count);
      if (next === pageRef.current) return;
      setZoomPoint(null);
      const isNeighbour = Math.abs(next - pageRef.current) === 1;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      scrollToPage(next, isNeighbour && !reduceMotion ? "smooth" : "instant");
    },
    [count, scrollToPage]
  );

  // Back can restore this page as it was first opened, while the address has the page the
  // visitor had turned to. Has to run before the effect below, which scrolls there.
  useLayoutEffect(() => {
    const address = new URLSearchParams(window.location.search).get("page") ?? undefined;
    pageRef.current = parsePage(address, count);
    setPage(pageRef.current);
  }, [count]);

  // Open on the requested page, and stay on the same page when the viewer is resized.
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const realign = () => {
      trackWidthRef.current = track.clientWidth;
      scrollToPage(pageRef.current, "instant");
    };
    realign();
    const observer = new ResizeObserver(realign);
    observer.observe(track);
    return () => observer.disconnect();
  }, [scrollToPage]);

  // Swipes, keys and buttons all move the track; the page number follows its position.
  const handleScroll = () => {
    const track = trackRef.current;
    // Mid-resize positions are meaningless until the observer above has realigned the track.
    if (!track || track.clientWidth !== trackWidthRef.current) return;
    const next = Math.round(track.scrollLeft / track.clientWidth) + 1;
    if (next === pageRef.current || next < 1 || next > count) return;
    pageRef.current = next;
    setPage(next);
  };

  // Keep the URL shareable without adding history entries, so Back leaves the viewer.
  useEffect(() => {
    const timer = setTimeout(() => {
      const href = page > 1 ? `${path}?page=${page}` : path;
      if (window.location.pathname + window.location.search !== href) {
        window.history.replaceState(null, "", href);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [page, path]);

  // Keep the current thumbnail in view without scrolling anything else.
  useEffect(() => {
    const list = thumbsRef.current;
    const thumb = list?.children[page - 1];
    if (!list || !(thumb instanceof HTMLElement)) return;
    list.scrollTo({
      left: thumb.offsetLeft - (list.clientWidth - thumb.clientWidth) / 2,
      top: thumb.offsetTop - (list.clientHeight - thumb.clientHeight) / 2,
    });
  }, [page]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key === "Escape") {
        setZoomPoint(null);
        return;
      }
      // While zoomed in, arrow keys pan the page instead of turning it.
      if (isZoomed) return;
      const targets: Record<string, number> = {
        ArrowLeft: pageRef.current - 1,
        ArrowRight: pageRef.current + 1,
        PageUp: pageRef.current - 1,
        PageDown: pageRef.current + 1,
        Home: 1,
        End: count,
      };
      if (!(event.key in targets)) return;
      event.preventDefault();
      goTo(targets[event.key]);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [count, goTo, isZoomed]);

  useEffect(() => {
    setCanFullscreen(Boolean(document.fullscreenEnabled));
    const handleChange = () => setIsFullscreen(document.fullscreenElement !== null);
    document.addEventListener("fullscreenchange", handleChange);
    return () => document.removeEventListener("fullscreenchange", handleChange);
  }, []);

  const toggleFullscreen = () => {
    const request = document.fullscreenElement
      ? document.exitFullscreen()
      : rootRef.current?.requestFullscreen();
    request?.catch(() => {});
  };

  const zoomAtClick = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setZoomPoint({
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height,
    });
  };

  return (
    <div ref={rootRef} className="flex h-dvh flex-col overflow-hidden bg-[#F2F2F2]">
      <header className="flex h-14 shrink-0 items-center gap-1 border-b border-black/5 bg-white px-2 sm:px-4">
        {back ? (
          <Link href={back.href} className={BACK}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className={BACK_LABEL}>{back.label}</span>
          </Link>
        ) : (
          <BackLink fallback={SHELF} className={BACK} labelClassName={BACK_LABEL} />
        )}
        <h1 className="min-w-0 flex-1 truncate text-[15px] font-semibold text-black sm:text-center">
          {title}
        </h1>
        {!back && cameFrom && cameFrom !== SHELF.label && (
          <Link
            href={SHELF.href}
            className={ICON_BUTTON}
            aria-label={SHELF.label}
            title={SHELF.label}
          >
            <LayoutGrid className="h-5 w-5" />
          </Link>
        )}
        <button
          type="button"
          className={ICON_BUTTON}
          aria-label={isZoomed ? "Zoom out" : "Zoom in"}
          onClick={() => setZoomPoint(isZoomed ? null : { x: 0.5, y: 0 })}
        >
          {isZoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
        </button>
        {canFullscreen && (
          <button
            type="button"
            className={ICON_BUTTON}
            aria-label={isFullscreen ? "Exit full screen" : "Full screen"}
            onClick={toggleFullscreen}
          >
            {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
          </button>
        )}
      </header>

      <div className="flex min-h-0 flex-1 flex-col-reverse md:flex-row">
        <nav
          aria-label="Pages"
          className="shrink-0 border-t border-black/5 bg-white md:border-r md:border-t-0"
        >
          <ol
            ref={thumbsRef}
            className="relative flex gap-2 overflow-auto p-2 [scrollbar-width:none] md:h-full md:w-[112px] md:flex-col md:gap-3 md:p-4"
          >
            {pages.map((item, index) => {
              const number = index + 1;
              const isCurrent = number === page;
              return (
                <li key={number} className="shrink-0">
                  <button
                    type="button"
                    aria-label={`Page ${number}: ${item.title}`}
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={() => goTo(number)}
                    className={cn(
                      "relative block aspect-[1414/2000] w-10 overflow-hidden rounded-[4px] bg-[#F2F2F2] md:w-full",
                      isCurrent
                        ? "ring-2 ring-black ring-offset-2"
                        : "opacity-60 ring-1 ring-black/10 hover:opacity-100"
                    )}
                  >
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <main id="main-content" className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="relative min-h-0 flex-1">
            <div
              ref={trackRef}
              onScroll={handleScroll}
              className={cn(
                "flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none]",
                isZoomed && "invisible"
              )}
            >
              {pages.map((item, index) => {
                const number = index + 1;
                const isNear = Math.abs(number - page) <= PRELOAD_RANGE;
                return (
                  <div
                    key={number}
                    role="group"
                    aria-label={`Page ${number} of ${count}`}
                    aria-hidden={number !== page}
                    className="h-full w-full shrink-0 snap-center snap-always p-3 sm:p-5"
                  >
                    <div className="flex h-full w-full items-center justify-center [container-type:size]">
                      <div
                        onClick={zoomAtClick}
                        className="relative aspect-[1414/2000] w-[min(100cqw,70.7cqh)] cursor-zoom-in overflow-hidden rounded-[4px] bg-white shadow-[0_2px_16px_rgba(0,0,0,0.12)]"
                      >
                        {isNear && (
                          <Image
                            src={item.image}
                            alt={pageAlt(item)}
                            fill
                            sizes="(max-width: 767px) 100vw, 70vh"
                            priority={number === initialPage}
                            loading={number === initialPage ? undefined : "eager"}
                            draggable={false}
                            className="select-none object-contain"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {zoomPoint && (
              <ZoomedPage
                src={current.image}
                alt={pageAlt(current)}
                point={zoomPoint}
                onClose={() => setZoomPoint(null)}
              />
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-t border-black/5 bg-white px-3 py-2 sm:px-5">
            <div className="min-w-0 flex-1" aria-live="polite">
              <p className="truncate text-[14px] font-semibold text-black">{current.title}</p>
              <p className="truncate text-[12px] font-medium text-[#666666]">{current.section}</p>
            </div>

            <div className="flex items-center md:order-last">
              <button
                type="button"
                className={ICON_BUTTON}
                aria-label="Previous page"
                disabled={page === 1}
                onClick={() => goTo(page - 1)}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <span className="min-w-[52px] text-center text-[14px] font-semibold tabular-nums text-black">
                {page} / {count}
              </span>
              <button
                type="button"
                className={ICON_BUTTON}
                aria-label="Next page"
                disabled={page === count}
                onClick={() => goTo(page + 1)}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {(question || links.length > 0) && (
              <div className="flex w-full flex-wrap gap-2 md:w-auto">
                {links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    {...EXTERNAL_LINK_PROPS}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full bg-black px-4 text-[13px] font-semibold text-white hover:bg-black/85"
                  >
                    {link.label}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                ))}
                {question && (
                  <Link
                    href={chatHref(question)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#D1D1D1] bg-white px-4 text-[13px] font-semibold text-black hover:bg-[#F5F5F5]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    {/* Short on phones, so it fits next to the links. */}
                    <span>
                      Ask<span className="max-sm:sr-only"> about this page</span>
                    </span>
                  </Link>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
