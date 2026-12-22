import { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileCtaBar } from "@/components/layout/MobileCtaBar";
import { LeadProvider } from "@/components/lead/LeadContext";
import { EstimateDrawer } from "@/components/lead/EstimateDrawer";
import { RevealObserver } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/ui/JsonLd";
import { localBusinessJsonLd } from "@/lib/seo";
import { Chatbot } from "@/components/chatbot/Chatbot";
import { ChatbotLauncherFallback } from "@/components/chatbot/ChatbotLauncherFallback";
import { AnalyticsProvider } from "@/components/analytics/AnalyticsProvider";
import { CookieConsentBanner } from "@/components/consent/CookieConsentBanner";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <JsonLd data={localBusinessJsonLd()} />
      <LeadProvider>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:font-bold focus:text-navy-900"
        >
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex min-h-full flex-1 flex-col pb-20 md:pb-0">
          {children}
        </main>
        <Footer />
        <MobileCtaBar />
        <EstimateDrawer />
        <RevealObserver />
        <Suspense fallback={<ChatbotLauncherFallback />}>
          <Chatbot />
        </Suspense>
        <Suspense fallback={null}>
          <AnalyticsProvider />
        </Suspense>
        <CookieConsentBanner />
      </LeadProvider>
    </>
  );
}