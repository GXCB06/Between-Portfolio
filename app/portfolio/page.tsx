import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";
import { pageHref } from "@/lib/portfolio-types";
import { getPortfolios } from "@/lib/portfolios";

const title = `All portfolios | ${SITE_CONFIG.name}`;
const description =
  "Browse every portfolio by Chawankorn Bouraphan, from high school to Chulalongkorn University.";

export async function generateMetadata(): Promise<Metadata> {
  const [newest] = await getPortfolios();
  return {
    title,
    description,
    alternates: { canonical: "/portfolio" },
    openGraph: {
      title,
      description,
      url: "/portfolio",
      ...(newest && {
        images: [{ url: newest.pages[0].image, alt: `${newest.title} cover` }],
      }),
    },
  };
}

export default async function PortfolioShelfPage() {
  const portfolios = await getPortfolios();

  return (
    <main
      id="main-content"
      className="mx-auto min-h-screen max-w-[1093px] px-5 pb-20 pt-6 sm:px-8 md:pt-10"
    >
      <Link
        href="/"
        className="-ml-2 inline-flex h-11 items-center gap-2 rounded-full px-2 text-[14px] font-semibold text-black hover:opacity-70"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Home
      </Link>

      <h1 className="mt-6 text-[36px] font-bold leading-[1.1] tracking-[-0.02em] text-black md:mt-10 md:text-[56px]">
        All portfolios
      </h1>
      <p className="mt-3 max-w-[480px] text-[16px] leading-[1.6] text-[#494949]">
        One book for each chapter. Pick one and flip through it here.
      </p>

      <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 md:mt-14 lg:grid-cols-3">
        {portfolios.map((portfolio, index) => (
          <li key={portfolio.slug}>
            <Link
              href={pageHref(portfolio.slug, 1)}
              className="group block rounded-[10px] outline-offset-8"
            >
              <div className="relative aspect-[1414/2000] overflow-hidden rounded-[10px] bg-[#F5F5F5] shadow-[0_0_4px_rgba(0,0,0,0.25)] transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_14px_34px_rgba(0,0,0,0.16)]">
                <Image
                  src={portfolio.pages[0].image}
                  alt=""
                  fill
                  sizes="(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 340px"
                  className="object-cover"
                  priority={index === 0}
                />
              </div>
              <h2 className="mt-5 text-[20px] font-bold leading-tight text-black">
                {portfolio.title}
              </h2>
              <p className="mt-1 text-[14px] font-medium text-[#666666]">
                {portfolio.period && `${portfolio.period} · `}
                {portfolio.pages.length} {portfolio.pages.length === 1 ? "page" : "pages"}
              </p>
              <p className="mt-2 text-[15px] leading-[1.5] text-[#494949]">
                {portfolio.description}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
