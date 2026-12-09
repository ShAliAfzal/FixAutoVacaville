import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { CarwiseReviewsSection } from "@/components/shared/CarwiseReviewsSection";
import { CtaBand } from "@/components/shared/CtaBand";
import { StarRating } from "@/components/shared/StarRating";
import { GoogleMark } from "@/components/shared/GoogleMark";
import { JsonLd } from "@/components/ui/JsonLd";
import { Section, SectionHeading } from "@/components/ui/Section";
import { TrackedA } from "@/components/ui/TrackedLink";
import { buildMetadata, webPageJsonLd } from "@/lib/seo";
import { business } from "@/lib/site";
import { reviews } from "@/lib/reviews";

export const metadata = buildMetadata({
  title: "Customer Reviews | Fix Auto Vacaville Google & Carwise",
  description:
    `Read Google and Carwise reviews for Fix Auto Vacaville (${business.googleRating}★ Google, ${business.carwiseRating}★ Carwise). Collision and auto body customers in Vacaville.`,
  path: "/reviews",
});

export default function ReviewsPage() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/reviews",
          title: "Customer Reviews",
          description: "Google and Carwise review excerpts for Fix Auto Vacaville.",
        })}
      />

      <section className="border-b border-line bg-navy-950 text-white">
        <div className="container-x py-16 sm:py-20">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Reviews", path: "/reviews" },
            ]}
          />
          <p className="eyebrow mb-4 text-blue-400">Reviews</p>
          <h1 className="headline-lg max-w-3xl text-white">
            Customer reviews from Vacaville drivers
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-white/70">
            Real feedback from people who had collision and auto body work done at our shop. Google
            reviews appear below first; Carwise reviews follow for drivers who check repair-network
            ratings as well.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-stretch">
            <div className="inline-flex min-h-[4.75rem] items-center gap-4 rounded-2xl border border-white/15 bg-white/5 px-5 py-4">
              <StarRating rating={business.googleRating} size={22} />
              <div>
                <p className="text-2xl font-extrabold leading-none">{business.googleRating}</p>
                <p className="mt-1.5 text-sm text-white/65">
                  {business.googleReviewCountLabel} Google reviews
                </p>
              </div>
            </div>
            <div className="inline-flex min-h-[4.75rem] items-center gap-4 rounded-2xl border border-white/15 bg-white/5 px-5 py-4">
              <StarRating rating={business.carwiseRating} size={22} />
              <div>
                <p className="text-2xl font-extrabold leading-none">{business.carwiseRating}</p>
                <p className="mt-1.5 text-sm text-white/65">
                  {business.carwiseReviewCountLabel} Carwise · {business.carwiseRecommendPercent}%
                  recommend
                </p>
              </div>
            </div>
            <TrackedA
              href={business.googleReviewsUrl}
              event="reviews_link_click"
              payload={{ location: "reviews_hero_cta" }}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[4.75rem] items-center justify-center rounded-2xl border border-blue-500 bg-blue-600 px-5 py-4 text-[0.95rem] font-bold text-white shadow-[0_8px_20px_-8px_rgb(26_95_214_/_0.7)] transition hover:bg-blue-500"
            >
              Read & leave a Google review
            </TrackedA>
          </div>
          <p className="mt-4 max-w-xl text-sm text-white/55">
            Fresh reviews help nearby drivers choose with confidence. If we earned your trust, a
            short public review is the highest-impact thank-you.
          </p>
        </div>
      </section>

      <Section tone="paper">
        <div className="container-x">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Customer feedback"
              title="What people highlight most"
              lede="Communication, insurance help, finishing early and returning cars clean come up repeatedly."
            />
            <TrackedA
              href={business.googleReviewsUrl}
              event="reviews_link_click"
              payload={{ location: "reviews_page" }}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost-dark shrink-0 self-start"
            >
              Open Google reviews
            </TrackedA>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {reviews.map((r, i) => (
              <blockquote
                key={`${r.name}-${i}`}
                className="rounded-2xl border border-line bg-mist/60 p-6 sm:p-7"
                data-reveal
              >
                <div className="flex items-center justify-between gap-3">
                  <StarRating rating={5} size={14} />
                  <span className="inline-flex items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-wide text-slate-500">
                    <GoogleMark className="h-4 w-4" />
                    Google
                  </span>
                </div>
                <p className="mt-4 text-[1.02rem] leading-relaxed text-charcoal">“{r.quote}”</p>
                <footer className="mt-6 border-t border-line pt-4">
                  <cite className="not-italic font-bold text-navy-900">{r.name}</cite>
                  <p className="mt-1 text-sm text-slate-400">
                    {r.context ? `${r.context} · ` : ""}
                    Google review · {r.when}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </Section>

      <CarwiseReviewsSection variant="page" />

      <CtaBand title="Ready to have the same experience?" />
    </>
  );
}
