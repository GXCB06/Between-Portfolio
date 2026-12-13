import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/constants";
import { CHAT_PATH, PORTFOLIO_SHELF_PATH } from "@/lib/links";
import { pageHref } from "@/lib/portfolio-types";
import { getPortfolios } from "@/lib/portfolios";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const portfolios = await getPortfolios();

  return [
    {
      url: SITE_CONFIG.url,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    ...[CHAT_PATH, PORTFOLIO_SHELF_PATH, ...portfolios.map(({ slug }) => pageHref(slug, 1))].map(
      (path) => ({
        url: `${SITE_CONFIG.url}${path}`,
        lastModified: new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.8,
      })
    ),
    {
      url: `${SITE_CONFIG.url}/privacy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_CONFIG.url}/terms`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
