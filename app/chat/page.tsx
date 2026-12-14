import { Suspense } from "react";
import type { Metadata } from "next";
import { Chat } from "@/components/chat/chat";
import { StartView } from "@/components/chat/start-view";
import { getQuickAnswers } from "@/lib/chat/quick-answers";
import { CHAT_PATH } from "@/lib/links";
import { pageMetadata } from "@/lib/metadata";
import { getPortfolios } from "@/lib/portfolios";

export const metadata: Metadata = pageMetadata({
  title: "Chat with me",
  description: "Ask about my projects, my studies and what I'm looking for.",
  path: CHAT_PATH,
});

export default async function ChatPage() {
  const quickAnswers = getQuickAnswers(await getPortfolios());

  return (
    // The question is in the address, which a static page only knows in the browser.
    <Suspense fallback={<StartView quickAnswers={quickAnswers} />}>
      <Chat quickAnswers={quickAnswers} />
    </Suspense>
  );
}
