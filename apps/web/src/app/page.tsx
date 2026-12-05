import { SiteHeader } from "@/components/site-header";
import { Hero } from "@/components/hero";
import { ValueStrip } from "@/components/value-strip";
import { HowItWorks } from "@/components/how-it-works";
import { FeaturedJobs } from "@/components/featured-jobs";
import { CompaniesSection } from "@/components/companies-section";
import { FinalCta } from "@/components/final-cta";
import { SiteFooter } from "@/components/site-footer";

export default function HomePage() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader />
      <main id="main" className="flex-1">
        <Hero />
        <ValueStrip />
        <HowItWorks />
        <FeaturedJobs />
        <CompaniesSection />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}
