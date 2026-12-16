import { Hero } from "@/components/home/Hero";
import { HeroProofStrip } from "@/components/home/HeroProofStrip";
import { CredentialsStrip } from "@/components/home/CredentialsStrip";
import { TrustBar } from "@/components/home/TrustBar";
import { ServicesOverview } from "@/components/home/ServicesOverview";
import { ProcessJourney } from "@/components/home/ProcessJourney";
import { BeforeAfter } from "@/components/home/BeforeAfter";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { CarwiseReviewsSection } from "@/components/shared/CarwiseReviewsSection";
import { FaqSection } from "@/components/home/FaqSection";
import { LocationSection } from "@/components/home/LocationSection";
import { PaymentOptionsTeaser } from "@/components/home/PaymentOptionsTeaser";
import { FinalCta } from "@/components/home/FinalCta";
import { JsonLd } from "@/components/ui/JsonLd";
import { buildMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Collision & Auto Body Repair in Vacaville, CA | Fix Auto Vacaville",
  description:
    "Expert collision and auto body repair in Vacaville, CA. Free photo estimates, insurance help, ADAS-aware repairs, paint, dent and glass at 70 Peabody Road. 4.7 Google rating. Call (707) 898-7313.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/",
          title: "Collision & Auto Body Repair in Vacaville, CA",
          description:
            "Collision repair and auto body shop in Vacaville, California offering photo estimates, insurance coordination, ADAS-aware repairs and factory-quality refinish work.",
        })}
      />
      <Hero />
      <HeroProofStrip />
      <CredentialsStrip />
      <TrustBar />
      <ServicesOverview />
      <ProcessJourney />
      <BeforeAfter />
      <ReviewsSection />
      <CarwiseReviewsSection variant="home" />
      <FaqSection />
      <LocationSection />
      <PaymentOptionsTeaser />
      <FinalCta />
    </>
  );
}
