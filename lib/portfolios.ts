import "server-only";
import { unstable_cache } from "next/cache";
import { PAGE_NOTES } from "@/lib/chat/page-notes";
import { SEED_PORTFOLIOS } from "@/lib/portfolio-seed";
import {
  pageHref,
  withPageTitles,
  type Portfolio,
  type PortfolioCategory,
  type PortfolioItem,
} from "@/lib/portfolio-types";
import { hasDatabase } from "@/lib/studio/db";
import { listPublished } from "@/lib/studio/store";

/** Cleared by Studio whenever something visitors can see changes. */
export const PORTFOLIOS_TAG = "portfolios";

const readPublished = unstable_cache(listPublished, ["published-portfolios"], {
  tags: [PORTFOLIOS_TAG],
});

/**
 * Every published portfolio, newest first, with the notes the chat answers from.
 * A database error is thrown rather than hidden behind the built-in portfolios: those
 * could bring back a book that has since been hidden.
 */
export async function getPortfoliosWithNotes(): Promise<Portfolio[]> {
  const portfolios = hasDatabase() ? await readPublished() : SEED_PORTFOLIOS;
  return portfolios.map(withPageTitles).map((portfolio) => ({
    ...portfolio,
    // Built-in pages saved to the database before notes existed don't have them yet.
    pages: portfolio.pages.map((page) => ({ ...page, notes: page.notes ?? PAGE_NOTES[page.id] })),
  }));
}

/** The same portfolios for pages that end up in the browser. */
export async function getPortfolios(): Promise<Portfolio[]> {
  return (await getPortfoliosWithNotes()).map((portfolio) => ({
    ...portfolio,
    pages: portfolio.pages.map((page) => ({ ...page, notes: undefined })),
  }));
}

export async function getPortfolio(slug: string): Promise<Portfolio | undefined> {
  return (await getPortfolios()).find((portfolio) => portfolio.slug === slug);
}

/** Homepage gallery tabs: highlights first, then one tab per portfolio, oldest first. */
export async function getPortfolioCategories(): Promise<PortfolioCategory[]> {
  const portfolios = await getPortfolios();

  const highlights = portfolios
    .flatMap((portfolio) =>
      portfolio.pages.flatMap(({ featured }, index) =>
        featured ? [{ featured, item: toGalleryItem(portfolio, index) }] : []
      )
    )
    .sort((a, b) => a.featured - b.featured)
    .map(({ item }) => item);

  return [
    { key: "portfolio", label: "Portfolio", items: highlights },
    ...[...portfolios].reverse().map((portfolio) => ({
      key: portfolio.slug,
      label: portfolio.tabLabel || portfolio.title,
      items: portfolio.pages.map((_, index) => toGalleryItem(portfolio, index)),
    })),
  ].filter((category) => category.items.length > 0);
}

function toGalleryItem(portfolio: Portfolio, index: number): PortfolioItem {
  const page = portfolio.pages[index];
  return {
    id: page.id,
    image: page.image,
    alt: `${portfolio.title}: ${page.title}`,
    href: pageHref(portfolio.slug, index + 1),
  };
}
