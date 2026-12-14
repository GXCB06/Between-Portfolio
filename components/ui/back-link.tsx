"use client";

import { useSyncExternalStore, type MouseEvent } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CHAT_PATH, PORTFOLIO_SHELF_PATH } from "@/lib/links";
import { cn } from "@/lib/utils";

/** The part of the browser's Navigation API used here; TypeScript doesn't know it yet. */
interface Navigation extends EventTarget {
  entries(): { url: string | null }[];
  currentEntry: { index: number } | null;
}

export interface Place {
  href: string;
  label: string;
}

const HOME: Place = { href: "/", label: "Home" };

const getNavigation = () => (window as { navigation?: Navigation }).navigation;

function subscribe(onChange: () => void) {
  const navigation = getNavigation();
  navigation?.addEventListener("currententrychange", onChange);
  return () => navigation?.removeEventListener("currententrychange", onChange);
}

/** The address Back leads to. Null when that is another site, or the browser can't tell. */
function getPreviousUrl(): string | null {
  const navigation = getNavigation();
  const index = navigation?.currentEntry?.index ?? 0;
  return (index > 0 && navigation?.entries()[index - 1]?.url) || null;
}

function describe(url: string): string {
  const { pathname, searchParams } = new URL(url);
  if (pathname === HOME.href) return HOME.label;
  if (pathname === PORTFOLIO_SHELF_PATH) return "All portfolios";
  if (pathname.startsWith(`${PORTFOLIO_SHELF_PATH}/`)) return "Portfolio";
  if (pathname !== CHAT_PATH) return "Back";
  if (!searchParams.get("q")) return "All questions";
  return window.location.pathname === CHAT_PATH ? "Previous question" : "Chat";
}

/** Where the visitor came from within this site, as a label; null if they didn't. */
export function useCameFrom(): string | null {
  const url = useSyncExternalStore(subscribe, getPreviousUrl, () => null);
  return url && describe(url);
}

interface BackLinkProps {
  /** Where to go for visitors who opened this page directly. */
  fallback?: Place;
  className?: string;
  labelClassName?: string;
}

/**
 * Returns to the place the visitor clicked, scrolled as they left it, and says where
 * that is.
 */
export function BackLink({ fallback = HOME, className, labelClassName }: BackLinkProps) {
  const cameFrom = useCameFrom();

  const goBack = (event: MouseEvent) => {
    if (!cameFrom || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.history.back();
  };

  return (
    <Link
      href={fallback.href}
      onClick={goBack}
      className={cn(
        "inline-flex h-11 items-center gap-2 rounded-full text-[14px] font-semibold text-black",
        className ?? "-ml-2 px-2 hover:opacity-70"
      )}
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      <span className={labelClassName}>{cameFrom ?? fallback.label}</span>
    </Link>
  );
}

/** Back on the left and, when that leads elsewhere, the page above this one on the right. */
export function BackBar({ up = HOME }: { up?: Place }) {
  const cameFrom = useCameFrom();

  return (
    <nav aria-label="Back" className="flex items-center justify-between">
      <BackLink fallback={up} />
      {cameFrom && cameFrom !== up.label && (
        <Link
          href={up.href}
          className="-mr-2 inline-flex h-11 items-center rounded-full px-2 text-[14px] font-semibold text-[#575757] hover:text-black"
        >
          {up.label}
        </Link>
      )}
    </nav>
  );
}
