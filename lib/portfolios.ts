import type { PortfolioCategory, PortfolioItem } from "@/lib/portfolio-types";

/** Pixel size of every exported portfolio page (A4 portrait from Canva). */
export const PAGE_WIDTH = 1414;
export const PAGE_HEIGHT = 2000;

export interface PageLink {
  label: string;
  href: string;
}

export interface PortfolioPage {
  title: string;
  section: string;
  /** Destinations of QR codes printed on the page, so phone visitors can tap them. */
  links?: PageLink[];
}

export interface Portfolio {
  slug: string;
  title: string;
  /** Short label used by the homepage gallery tabs. */
  tabLabel: string;
  period: string;
  description: string;
  pages: PortfolioPage[];
}

/**
 * Every portfolio on the site, newest first.
 * Page N of a portfolio is served from /portfolios/<slug>/<NN>.webp.
 */
export const PORTFOLIOS: Portfolio[] = [
  {
    slug: "cu109-sem-2",
    title: "CU109, 2nd semester",
    tabLabel: "CU109 / 2nd",
    period: "2026",
    description:
      "X.ENG, the Designing Life reunion, a published book and Notion systems.",
    pages: [
      { title: "Cover", section: "Cover" },
      { title: "My CU Portfolio", section: "Introduction" },
      { title: "Author's foreword", section: "Introduction" },
      { title: "About me", section: "Profile" },
      {
        title: "X.ENG for EDU Chula Open House 2026",
        section: "DYL mini-project",
        links: [{ label: "Open X.ENG", href: "https://x-eng.vercel.app/" }],
      },
      { title: "My first CU109 portfolio", section: "DYL mini-project" },
      { title: "Designing Life Alumni Reunion", section: "Work experience" },
      { title: "Letters Upon a Time", section: "DYL mini-project" },
      {
        title: "CU109 Life Management and FullStack_PM",
        section: "Notion project",
        links: [
          {
            label: "University Life OS",
            href: "https://app.notion.com/p/University-Life-OS-36199beafcdf8004992bea2322f1e22e",
          },
          {
            label: "Self-Interest OS",
            href: "https://vintage-bonobo-9b4.notion.site/Self-Interest-OS-36199beafcdf80afbf98fd349c22475e",
          },
        ],
      },
      {
        title: "Phanom Ruk and self-pitching video",
        section: "Product and video",
        links: [
          {
            label: "Watch the video",
            href: "https://www.youtube.com/watch?v=kAYqk5nbw5M",
          },
        ],
      },
      { title: "Back cover", section: "Closing" },
    ],
  },
  {
    slug: "cu109-sem-1",
    title: "CU109, 1st semester",
    tabLabel: "CU109 / 1st",
    period: "2025",
    description:
      "Testify.AI, Edutain, EduFlow and teaching projects from my first term at Chula.",
    pages: [
      { title: "Cover", section: "Cover" },
      { title: "About me", section: "Profile" },
      { title: "Life and work principles", section: "Principles" },
      { title: "Testify.AI", section: "Innovation project" },
      {
        title: "Edutain",
        section: "Innovation project",
        links: [
          {
            label: "Business plan and strategy",
            href: "https://www.canva.com/design/DAGru-whnqs/UR8MQci64luTwUIjgOEF8A/view",
          },
        ],
      },
      { title: "EduFlow", section: "Innovation project" },
      {
        title: "TEDLAB Speaking Mastery",
        section: "Education project",
        links: [
          {
            label: "Learning log on Notion",
            href: "https://vintage-bonobo-9b4.notion.site/Self-Directed-Learning-Word-Accuracy-2aa99beafcdf80afbbfdd1dd9b45033b",
          },
        ],
      },
      {
        title: "Vocab Presentation and Self-Odyssey",
        section: "Education project",
      },
      {
        title: "2nd Vocab Presentation and ICT media",
        section: "Education project",
      },
      {
        title: "Steve Jobs report and career essay",
        section: "Education project",
      },
      { title: "Welcome to My Neighborhood", section: "Life experience" },
      { title: "CreativeTrailCU 2025", section: "Life experience" },
      { title: "Google AI Essentials", section: "Certification" },
      { title: "Thank you", section: "Closing" },
    ],
  },
  {
    slug: "high-school",
    title: "High school",
    tabLabel: "High School",
    period: "2019–2024",
    description:
      "Speech contests, volunteering, LIFELINE and GoEng from Loengnoktha School.",
    pages: [
      { title: "Cover", section: "Cover" },
      { title: "Table of contents", section: "Introduction" },
      { title: "Statement of purpose", section: "Introduction" },
      { title: "About me", section: "Profile" },
      { title: "Test scores", section: "English proficiency" },
      { title: "Remarkable achievements", section: "Academic achievement" },
      { title: "Academic certificates", section: "Academic achievement" },
      { title: "Memorable activities", section: "Activities" },
      { title: "Voluntary activities", section: "Activities" },
      { title: "Activity certificates", section: "Activities" },
      {
        title: "LIFELINE",
        section: "Projects",
        links: [
          {
            label: "Figma prototype",
            href: "https://www.figma.com/design/ZfoW5wBRoCvnH2vAGtDoef/LifeLine-2?node-id=0-1",
          },
        ],
      },
      {
        title: "GoEng.com and Edible Cookies Cup",
        section: "Projects",
        links: [
          { label: "Open GoEng", href: "https://gxcb06.github.io/GoEng.com/" },
          { label: "GoEng on GitHub", href: "https://github.com/GXCB06/GoEng.com" },
        ],
      },
      { title: "Thank you", section: "Closing" },
    ],
  },
];

/** Pages shown in the homepage "Portfolio" tab, as [slug, page number]. */
const HIGHLIGHTS: [slug: string, page: number][] = [
  ["cu109-sem-2", 1],
  ["cu109-sem-2", 5],
  ["cu109-sem-1", 4],
  ["cu109-sem-2", 7],
  ["cu109-sem-1", 5],
  ["cu109-sem-1", 1],
  ["cu109-sem-2", 8],
  ["cu109-sem-1", 6],
  ["cu109-sem-2", 9],
  ["cu109-sem-1", 7],
  ["cu109-sem-2", 4],
  ["cu109-sem-1", 3],
  ["high-school", 1],
  ["cu109-sem-1", 2],
];

export function getPortfolio(slug: string): Portfolio | undefined {
  return PORTFOLIOS.find((portfolio) => portfolio.slug === slug);
}

export function pageImage(slug: string, page: number): string {
  return `/portfolios/${slug}/${String(page).padStart(2, "0")}.webp`;
}

export function pageHref(slug: string, page: number): string {
  return page > 1 ? `/portfolio/${slug}?page=${page}` : `/portfolio/${slug}`;
}

/** Turns a ?page= value into a valid page number, falling back to the cover. */
export function parsePage(value: string | undefined, count: number): number {
  const page = Number(value);
  if (!Number.isInteger(page) || page < 1) return 1;
  return Math.min(page, count);
}

function toGalleryItem(portfolio: Portfolio, page: number): PortfolioItem {
  return {
    id: `${portfolio.slug}-${page}`,
    image: pageImage(portfolio.slug, page),
    alt: `${portfolio.title}: ${portfolio.pages[page - 1].title}`,
    href: pageHref(portfolio.slug, page),
  };
}

/** Homepage gallery tabs: highlights first, then one tab per portfolio, oldest first. */
export function getPortfolioCategories(): PortfolioCategory[] {
  const highlights = HIGHLIGHTS.flatMap(([slug, page]) => {
    const portfolio = getPortfolio(slug);
    return portfolio?.pages[page - 1] ? [toGalleryItem(portfolio, page)] : [];
  });

  return [
    { key: "portfolio", label: "Portfolio", items: highlights },
    ...[...PORTFOLIOS].reverse().map((portfolio) => ({
      key: portfolio.slug,
      label: portfolio.tabLabel,
      items: portfolio.pages.map((_, index) => toGalleryItem(portfolio, index + 1)),
    })),
  ];
}
