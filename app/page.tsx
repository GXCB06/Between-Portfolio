import { Navbar } from "@/components/navbar/navbar";
import { Hero } from "@/components/hero/hero";
import { TrustSection } from "@/components/journey/trust-section";
import { Ecosystem } from "@/components/ecosystem/ecosystem";
import { ProjectGallery } from "@/components/project-gallery/project-gallery";
import { Opportunities } from "@/components/opportunities/opportunities";
import { CtaBanner } from "@/components/cta-banner/cta-banner";
import { About } from "@/components/about/about";
import { SocialConnect } from "@/components/about/social-connect";
import { Footer } from "@/components/footer/footer";
import { FloatingAsk } from "@/components/chat/floating-ask";
import { BackToTop } from "@/components/ui/back-to-top";
import { getPortfolioCategories } from "@/lib/portfolios";

export default async function Home() {
  const portfolioCategories = await getPortfolioCategories();

  return (
    <>
      <Navbar />
      <main id="main-content">
        <Hero />
        <TrustSection />
        <Ecosystem />
        <ProjectGallery categories={portfolioCategories} />
        <Opportunities />
        <CtaBanner />
        <About />
        <SocialConnect />
      </main>
      <Footer />
      {/* Floating back-to-top button — appears after scrolling 400px */}
      <BackToTop />
      <FloatingAsk />
    </>
  );
}
