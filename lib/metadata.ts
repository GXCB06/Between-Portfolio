import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/constants";

/** The picture shown when a link is shared, for pages without one of their own. */
export const SHARE_IMAGE = {
  url: "/assets/share/between.png",
  width: 1200,
  height: 630,
  alt: "Chawankorn Bouraphan, Education × Product × Design, next to three portfolio covers",
};

interface PageMetadata {
  title: string;
  description: string;
  path: string;
}

/** Title, address and sharing preview of a page. Without it, a page shows the homepage's. */
export function pageMetadata({ title: name, description, path }: PageMetadata): Metadata {
  const title = `${name} | ${SITE_CONFIG.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_CONFIG.name,
      type: "website",
      images: [SHARE_IMAGE],
    },
  };
}
