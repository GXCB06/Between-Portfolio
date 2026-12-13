import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Opening a chat question can call the AI, so crawlers stay on the start page.
      disallow: ["/studio", "/api/", "/chat?"],
    },
    sitemap: `${SITE_CONFIG.url}/sitemap.xml`,
  };
}
