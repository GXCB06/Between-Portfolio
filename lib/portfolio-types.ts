/** Pixel size of a portfolio page (A4 portrait from Canva). */
export const PAGE_WIDTH = 1414;
export const PAGE_HEIGHT = 2000;

export interface PageLink {
  label: string;
  href: string;
}

export interface PortfolioPage {
  id: string;
  image: string;
  title: string;
  section: string;
  /** Destinations of QR codes printed on the page, so phone visitors can tap them. */
  links?: PageLink[];
  /** Set when the page appears in the homepage "Portfolio" tab, which is sorted by this number. */
  featured?: number;
  /** What the page says, for the chat to answer from. Never sent to the browser. */
  notes?: string;
}

/** Everything about a portfolio that can be edited in Studio. */
export interface PortfolioContent {
  title: string;
  /** Short label used by the homepage gallery tabs. */
  tabLabel: string;
  period: string;
  description: string;
  pages: PortfolioPage[];
}

export interface Portfolio extends PortfolioContent {
  slug: string;
}

export interface PortfolioItem {
  id: string;
  image: string;
  alt: string;
  /** Opens this page in the portfolio viewer. */
  href: string;
}

export interface PortfolioCategory {
  key: string;
  label: string;
  items: PortfolioItem[];
}

export function pageHref(slug: string, page: number): string {
  return page > 1 ? `/portfolio/${slug}?page=${page}` : `/portfolio/${slug}`;
}

/** Turns a ?page= value into a valid page number, falling back to the cover. */
export function parsePage(value: string | string[] | undefined, count: number): number {
  const page = Number(Array.isArray(value) ? value[0] : value);
  if (!Number.isInteger(page) || page < 1) return 1;
  return Math.min(page, count);
}

/** Page titles are optional in Studio, so anything shown to visitors goes through here. */
export function withPageTitles<T extends PortfolioContent>(portfolio: T): T {
  return {
    ...portfolio,
    pages: portfolio.pages.map((page, index) => ({
      ...page,
      title: page.title || `Page ${index + 1}`,
    })),
  };
}

export function pageAlt(page: PortfolioPage): string {
  return page.section ? `${page.section}: ${page.title}` : page.title;
}
