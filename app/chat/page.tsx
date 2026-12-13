import { Suspense } from "react";
import type { Metadata } from "next";
import { Chat } from "@/components/chat/chat";
import { StartView } from "@/components/chat/start-view";
import { getQuickAnswers } from "@/lib/chat/quick-answers";
import { SITE_CONFIG } from "@/lib/constants";
import { CHAT_PATH } from "@/lib/links";
import { getPortfolios } from "@/lib/portfolios";

const title = `Chat with me | ${SITE_CONFIG.name}`;
const description =
  "Ask the AI version of Chawankorn Bouraphan about his projects, studies and what he is looking for.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: CHAT_PATH },
  openGraph: { title, description, url: CHAT_PATH },
};

export default async function ChatPage() {
  const quickAnswers = getQuickAnswers(await getPortfolios());

  return (
    // The question is in the address, which a static page only knows in the browser.
    <Suspense fallback={<StartView quickAnswers={quickAnswers} />}>
      <Chat quickAnswers={quickAnswers} />
    </Suspense>
  );
}
