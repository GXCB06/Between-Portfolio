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
