import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortfolioViewer } from "@/components/portfolio-viewer/portfolio-viewer";
import { getPageQuestions } from "@/lib/chat/quick-answers";
import { SITE_CONFIG } from "@/lib/constants";
import { PAGE_HEIGHT, PAGE_WIDTH, pageHref, parsePage } from "@/lib/portfolio-types";
import { getPortfolio } from "@/lib/portfolios";

interface PortfolioReaderPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}

export async function generateMetadata({
  params,
}: PortfolioReaderPageProps): Promise<Metadata> {
  const portfolio = await getPortfolio((await params).slug);
  if (!portfolio) return {};

  const title = `${portfolio.title} | ${SITE_CONFIG.name}`;
  const url = pageHref(portfolio.slug, 1);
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
          url: portfolio.pages[0].image,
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
  const portfolio = await getPortfolio((await params).slug);
  if (!portfolio) notFound();

  const { page } = await searchParams;

  return (
    <PortfolioViewer
      portfolio={portfolio}
      initialPage={parsePage(page, portfolio.pages.length)}
      path={pageHref(portfolio.slug, 1)}
      questions={getPageQuestions(portfolio)}
    />
  );
}
