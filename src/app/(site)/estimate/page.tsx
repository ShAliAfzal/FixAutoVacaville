import Link from "next/link";
import { Camera, Phone, ShieldCheck, Sparkles } from "lucide-react";
import { business } from "@/lib/site";
import { buildMetadata, webPageJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { Section, SectionHeading } from "@/components/ui/Section";
import { QuickEstimateBar } from "@/components/lead/QuickEstimateBar";
import { GuidedPhotoCapture } from "@/components/lead/GuidedPhotoCapture";
import { TrackedA } from "@/components/ui/TrackedLink";

export const metadata = buildMetadata({
  title: "Free Photo Estimate | Collision Repair Vacaville | Fix Auto",
  description:
    "Guided camera photo estimate with VIN scan for collision and auto body repair in Vacaville, CA. Fix Auto Vacaville at 70 Peabody Road. Call (707) 898-7313.",
  path: "/estimate",
});

export default function EstimatePage() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/estimate",
          title: "Free Photo Estimate",
          description:
            "Request a free guided photo estimate for collision and auto body repair at Fix Auto Vacaville.",
        })}
      />
      <section className="bg-navy-950 pb-10 pt-4 text-white sm:pb-20 sm:pt-14">
        <div className="container-x">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Photo estimate", path: "/estimate" },
            ]}
          />
        </div>

        {/* Full-bleed capture on mobile so the tool uses the whole phone width */}
        <div className="mt-3 sm:mx-auto sm:mt-6 sm:w-full sm:max-w-[1280px] sm:px-8 lg:px-10">
          <div className="grid items-start gap-6 lg:mt-2 lg:grid-cols-[minmax(0,0.95fr)_minmax(340px,480px)] lg:gap-12 xl:gap-16">
            <div className="order-2 px-5 sm:px-0 lg:order-1">
              <p className="eyebrow text-blue-400">Premium guided estimate</p>
              <h1 className="headline-lg mt-3 text-white sm:mt-4">Free photo estimate in Vacaville</h1>
              <p className="mt-3 max-w-xl text-base text-white/85 sm:mt-4 sm:text-lg">
                Camera opens right away. We read your VIN from the plate photo when we can, or you
                enter it. Then follow large car sketches for every angle insurers expect.
              </p>
              <ul className="mt-8 hidden space-y-3 text-sm text-white/85 sm:block">
                <li className="flex items-start gap-3">
                  <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-signal" aria-hidden="true" />
                  Start capturing immediately. No form wall first
                </li>
                <li className="flex items-start gap-3">
                  <Camera className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" aria-hidden="true" />
                  VIN OCR from the plate photo, with manual fallback
                </li>
                <li className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" aria-hidden="true" />
                  Four corners + three damage angles with on-screen guides
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" aria-hidden="true" />
                  Prefer to talk? Call {business.phone}
                </li>
              </ul>
              <p className="mt-6 text-sm text-white/80 lg:mt-8">
                Also see{" "}
                <Link
                  href="/guides/california-choose-your-repair-shop"
                  className="font-bold text-blue-300 hover:underline"
                >
                  your right to choose a repair shop
                </Link>{" "}
                and{" "}
                <Link
                  href="/services/adas-calibration"
                  className="font-bold text-blue-300 hover:underline"
                >
                  ADAS calibration after repairs
                </Link>
                .
              </p>
            </div>
            <div className="order-1 w-full min-w-0 lg:order-2">
              <GuidedPhotoCapture source="estimate_page_guided" />
            </div>
          </div>
        </div>
      </section>

      <Section tone="mist" labelledBy="quick-estimate">
        <div className="container-x max-w-3xl">
          <SectionHeading
            id="quick-estimate"
            eyebrow="Prefer a shorter form?"
            title="Quick request without the guided camera"
            lede="Name, phone, VIN, and a few photos still get you a callback during shop hours."
          />
          <div className="mt-8">
            <QuickEstimateBar source="estimate_page" variant="hero" allowCapture={false} />
          </div>
        </div>
      </Section>

      <Section tone="paper" labelledBy="estimate-help">
        <div className="container-x grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-3">
            <SectionHeading
              id="estimate-help"
              eyebrow="What happens next"
              title="From photos to a clear plan"
              lede="Most requests get a same-business-day follow-up when submitted during shop hours."
            />
          </div>
          {[
            {
              t: "1. We review VIN & photos",
              d: "Vehicle configuration, damage type, panels involved, and whether an in-person look or tow is needed.",
            },
            {
              t: "2. We call you",
              d: "A realistic next step, insurance questions answered, and scheduling options.",
            },
            {
              t: "3. You decide",
              d: "Approve the plan, start the claim with us, or simply get clarity - no pressure.",
            },
          ].map((step) => (
            <div key={step.t} className="rounded-2xl border border-line bg-mist/40 p-5">
              <h2 className="text-lg font-extrabold text-navy-900">{step.t}</h2>
              <p className="mt-2 text-sm text-slate-600">{step.d}</p>
            </div>
          ))}
          <div className="lg:col-span-3 flex flex-wrap gap-3">
            <TrackedA
              href={business.phoneHref}
              event="phone_click"
              payload={{ location: "estimate_page" }}
              className="btn-primary"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call {business.phone}
            </TrackedA>
          </div>
        </div>
      </Section>
    </>
  );
}
