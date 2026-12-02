import Link from "next/link";
import { Camera, Phone, ShieldCheck } from "lucide-react";
import { business } from "@/lib/site";
import { buildMetadata, webPageJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { Section, SectionHeading } from "@/components/ui/Section";
import { QuickEstimateBar } from "@/components/lead/QuickEstimateBar";
import { TrackedA } from "@/components/ui/TrackedLink";

export const metadata = buildMetadata({
  title: "Free Photo Estimate | Collision Repair Vacaville | Fix Auto",
  description:
    "Upload damage photos for a free collision and auto body estimate in Vacaville, CA. Fix Auto Vacaville at 70 Peabody Road. Call (707) 898-7313.",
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
            "Request a free photo estimate for collision and auto body repair at Fix Auto Vacaville.",
        })}
      />
      <section className="bg-navy-950 pb-16 pt-10 text-white sm:pb-20 sm:pt-14">
        <div className="container-x">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Photo estimate", path: "/estimate" },
            ]}
          />
          <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_420px] lg:gap-14">
            <div>
              <p className="eyebrow text-blue-400">Transactional · free estimate</p>
              <h1 className="headline-lg mt-4 text-white">Free photo estimate in Vacaville</h1>
              <p className="mt-4 max-w-xl text-lg text-white/70">
                Send clear photos of the damage, your name and phone. We review during shop hours and
                call you with next steps - insurance help included.
              </p>
              <ul className="mt-8 space-y-3 text-sm text-white/80">
                <li className="flex items-start gap-3">
                  <Camera className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" />
                  Up to 4 photos (phone camera is fine)
                </li>
                <li className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" />
                  No obligation · California shop-of-choice friendly
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" />
                  Prefer to talk? Call {business.phone}
                </li>
              </ul>
              <p className="mt-8 text-sm text-white/55">
                Also see{" "}
                <Link href="/guides/california-choose-your-repair-shop" className="font-bold text-blue-300 hover:underline">
                  your right to choose a repair shop
                </Link>{" "}
                and{" "}
                <Link href="/services/adas-calibration" className="font-bold text-blue-300 hover:underline">
                  ADAS calibration after repairs
                </Link>
                .
              </p>
            </div>
            <QuickEstimateBar source="estimate_page" variant="hero" />
          </div>
        </div>
      </section>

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
              t: "1. We review photos",
              d: "Damage type, panels involved, and whether an in-person look or tow is needed.",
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
          <div className="lg:col-span-3">
            <TrackedA href={business.phoneHref} event="phone_click" payload={{ location: "estimate_page" }} className="btn-primary">
              <Phone className="h-4 w-4" />
              Call {business.phone}
            </TrackedA>
          </div>
        </div>
      </Section>
    </>
  );
}
