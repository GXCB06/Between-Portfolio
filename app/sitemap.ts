import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/constants";
import { PORTFOLIO_SHELF_PATH } from "@/lib/links";
import { PORTFOLIOS, pageHref } from "@/lib/portfolios";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_CONFIG.url,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    ...[PORTFOLIO_SHELF_PATH, ...PORTFOLIOS.map(({ slug }) => pageHref(slug, 1))].map(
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
