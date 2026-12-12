import { notFound } from "next/navigation";
import { StudioEditor } from "@/components/studio/editor";
import { requireOwner } from "@/lib/studio/access";
import { getStudioPortfolio } from "@/lib/studio/store";

interface StudioEditorPageProps {
  params: Promise<{ slug: string }>;
}

export default async function StudioEditorPage({ params }: StudioEditorPageProps) {
  await requireOwner();
  const portfolio = await getStudioPortfolio((await params).slug);
  if (!portfolio) notFound();

  return <StudioEditor key={portfolio.slug} initial={portfolio} />;
}
