import { notFound } from "next/navigation";
import { PortfolioViewer } from "@/components/portfolio-viewer/portfolio-viewer";
import { parsePage, withPageTitles } from "@/lib/portfolio-types";
import { requireOwner } from "@/lib/studio/access";
import { getStudioPortfolio } from "@/lib/studio/store";

interface StudioPreviewPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}

/** The draft in the same viewer visitors use. */
export default async function StudioPreviewPage({
  params,
  searchParams,
}: StudioPreviewPageProps) {
  await requireOwner();
  const portfolio = await getStudioPortfolio((await params).slug);
  if (!portfolio || portfolio.draft.pages.length === 0) notFound();

  const { slug, draft } = portfolio;
  const { page } = await searchParams;

  return (
    <PortfolioViewer
      portfolio={{ ...withPageTitles(draft), slug }}
      initialPage={parsePage(page, draft.pages.length)}
      path={`/studio/${slug}/preview`}
      back={{ href: `/studio/${slug}`, label: "กลับไปแก้" }}
    />
  );
}
