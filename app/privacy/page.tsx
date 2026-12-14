import type { Metadata } from "next";
import { BackLink } from "@/components/ui/back-link";
import { AI_ANSWERS, QUESTION_KEEP_DAYS } from "@/lib/chat/types";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Privacy policy",
  description: "What this site does with your information, in the chat and everywhere else.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <main id="main-content" className="mx-auto max-w-[720px] px-4 py-20 md:py-28">
      <h1 className="text-[36px] font-bold leading-[1.1] tracking-[-0.02em] text-black md:text-[48px]">
        Privacy Policy
      </h1>
      <p className="mt-4 text-[15px] text-[#494949]">
        Last updated: {new Date().getFullYear()}
      </p>

      <div className="mt-10 space-y-8 text-[16px] leading-[1.7] text-[#333333]">
        <section>
          <h2 className="text-[22px] font-semibold text-black">
            1. Information We Collect
          </h2>
          <p className="mt-3">
            This portfolio website (<strong>Between</strong>) is a personal
            portfolio site. Apart from the chat described below, we do not
            collect any personal data directly. Any
            contact or interaction is handled through third-party platforms
            (e.g., openlink.co) that have their own privacy policies.
          </p>
        </section>

        <section>
          <h2 className="text-[22px] font-semibold text-black">
            2. Chat
          </h2>
          {AI_ANSWERS ? (
            <p className="mt-3">
              Questions you type in the chat, along with your last few questions
              and answers, are sent to Google&apos;s Gemini to write a reply. This
              site may save your question, when you asked it and whether it was
              answered, so I can see what to add to my portfolio. It doesn&apos;t
              save your IP address or the answer with it, and it hides email
              addresses and long numbers. Saved questions are deleted after{" "}
              {QUESTION_KEEP_DAYS} days. Google may keep them for a limited
              time to check for misuse. On Gemini&apos;s free plan, Google may
              also use them to improve its products, and people at Google may read
              them. Your IP address is kept in memory for a short time to limit
              how many questions one visitor can send. Please don&apos;t type
              private information. If you are in the European Economic Area, the
              United Kingdom or Switzerland, which this site tells from your IP
              address, typed questions are not sent to Gemini or saved. See
              the{" "}
              <a
                href="https://ai.google.dev/gemini-api/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-black"
              >
                Gemini API terms
              </a>{" "}
              and{" "}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-black"
              >
                Google&apos;s Privacy Policy
              </a>
              .
            </p>
          ) : (
            <p className="mt-3">
              The chat answers with text prepared from my portfolio. Your browser
              picks the closest answer, so what you type is not sent to an AI or
              added to a list of questions. Your question is part of the page&apos;s
              address, which Vercel, the company that hosts this site, may keep in
              its logs for a short time. Please don&apos;t type private information.
              An earlier version of this chat used Google&apos;s Gemini and saved
              the questions people typed. Those are deleted after{" "}
              {QUESTION_KEEP_DAYS} days.
            </p>
          )}
        </section>

        <section>
          <h2 className="text-[22px] font-semibold text-black">
            3. Analytics
          </h2>
          <p className="mt-3">
            We use Vercel Analytics to collect anonymous, aggregated usage data
            (page views, device types, and general location). No personally
            identifiable information is stored. You can learn more at{" "}
            <a
              href="https://vercel.com/docs/analytics/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-black"
            >
              Vercel&apos;s Privacy Policy
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-[22px] font-semibold text-black">4. Cookies</h2>
          <p className="mt-3">
            This site does not use any tracking cookies or advertising cookies.
          </p>
        </section>

        <section>
          <h2 className="text-[22px] font-semibold text-black">5. Contact</h2>
          <p className="mt-3">
            For any questions regarding this privacy policy, please reach out
            via{" "}
            <a
              href="https://www.openlink.co/gxcb"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-black"
            >
              my contact page
            </a>
            .
          </p>
        </section>
      </div>

      <div className="mt-12">
        <BackLink />
      </div>
    </main>
  );
}
