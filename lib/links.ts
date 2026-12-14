export const PORTFOLIO_SHELF_PATH = "/portfolio";
export const CHAT_PATH = "/chat";

export const CONTACT_URL = "https://www.openlink.co/gxcb";

export const PORTFOLIO_SECTION_ID = "portfolio-showcase";
export const OPPORTUNITIES_SECTION_ID = "currently-looking-for";
export const HERO_SECTION_ID = "hero";
export const ABOUT_SECTION_ID = "about";
export const CTA_SECTION_ID = "get-in-touch";
export const FOOTER_ID = "footer";

/** The address of a chat that answers `question` straight away. */
export function chatHref(question: string): string {
  return `${CHAT_PATH}?${new URLSearchParams({ q: question })}`;
}

export const EXTERNAL_LINK_PROPS = {
  target: "_blank" as const,
  rel: "noopener noreferrer" as const,
};

export function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function scrollToPortfolioShowcase() {
  scrollToSection(PORTFOLIO_SECTION_ID);
}

export function scrollToOpportunities() {
  scrollToSection(OPPORTUNITIES_SECTION_ID);
}

export function scrollToAbout() {
  scrollToSection(ABOUT_SECTION_ID);
}

export function scrollToHero() {
  scrollToSection(HERO_SECTION_ID);
}
