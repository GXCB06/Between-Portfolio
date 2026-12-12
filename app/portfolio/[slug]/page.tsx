import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortfolioViewer } from "@/components/portfolio-viewer/portfolio-viewer";
import { SITE_CONFIG } from "@/lib/constants";
import {
  getPortfolio,
  PAGE_HEIGHT,
  PAGE_WIDTH,
  pageImage,
  parsePage,
} from "@/lib/portfolios";

interface PortfolioReaderPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}

export async function generateMetadata({
  params,
}: PortfolioReaderPageProps): Promise<Metadata> {
  const portfolio = getPortfolio((await params).slug);
  if (!portfolio) return {};

  const title = `${portfolio.title} | ${SITE_CONFIG.name}`;
  const url = `/portfolio/${portfolio.slug}`;
  return {
    title,
    description: portfolio.description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: portfolio.description,
      url,
      images: [
        {
          url: pageImage(portfolio.slug, 1),
          width: PAGE_WIDTH,
          height: PAGE_HEIGHT,
          alt: `${portfolio.title} cover`,
        },
      ],
    },
  };
}

export default async function PortfolioReaderPage({
  params,
  searchParams,
}: PortfolioReaderPageProps) {
  const portfolio = getPortfolio((await params).slug);
  if (!portfolio) notFound();

  const { page } = await searchParams;
  const initialPage = parsePage(
    Array.isArray(page) ? page[0] : page,
    portfolio.pages.length
  );

  return <PortfolioViewer portfolio={portfolio} initialPage={initialPage} />;
}
