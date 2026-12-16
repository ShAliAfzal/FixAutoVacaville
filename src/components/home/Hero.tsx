import Image from "next/image";
import { Phone, MapPin, ShieldCheck, BadgeCheck, CarFront, CalendarDays } from "lucide-react";
import { business } from "@/lib/site";
import { TrackedA } from "@/components/ui/TrackedLink";
import { QuickEstimateBar } from "@/components/lead/QuickEstimateBar";
import { StarRating } from "@/components/shared/StarRating";

export function Hero() {
  return (
    <section className="relative isolate min-h-[min(88vh,880px)] overflow-hidden bg-navy-950 text-white">
      {/* Mobile: bright finished vehicle for craft / quality punch */}
      <Image
        src="/images/blue-coupe-flawless-bodywork.jpg"
        alt="Blue coupe with factory-quality body and paint finish after Fix Auto Vacaville repair"
        fill
        priority
        sizes="(max-width:768px) 100vw, 50vw"
        className="object-cover object-[center_35%] hero-zoom md:hidden"
      />
      {/* Desktop: craft photography, panel work in bay (not a flat navy wash) */}
      <Image
        src="/images/technician-working-on-vehicle-panel.jpg"
        alt="Technician performing precision panel and body work in the Vacaville shop"
        fill
        priority
        sizes="100vw"
        className="hidden object-cover object-[68%_center] hero-zoom md:block"
      />
      {/* Lighter veil so craft photography stays visible (Rose-style punch) */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/78 to-navy-950/25 md:via-navy-950/72 md:to-navy-950/20"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-transparent to-navy-950/40 md:to-navy-950/30"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-navy-950 to-transparent sm:h-24"
        aria-hidden="true"
      />

      <div className="container-x relative flex min-h-[min(88vh,880px)] flex-col justify-center py-16 sm:py-20 lg:py-24">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.95fr)] lg:gap-10 xl:gap-14">
          <div className="hero-fade-in max-w-xl">
            <p className="eyebrow mb-3 text-blue-300 sm:mb-4">
              Vacaville collision · Free photo estimates
            </p>
            <h1 className="headline-xl text-balance text-white">
              Expert Collision & Auto Body Repair in Vacaville, CA
            </h1>
            <p className="mt-3 max-w-lg text-base leading-relaxed text-white/80 sm:mt-4 sm:text-lg">
              Photo estimates, insurance help, and a factory-quality finish without the runaround.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/85 sm:mt-6">
              <TrackedA
                href={business.googleReviewsUrl}
                event="reviews_link_click"
                payload={{ location: "hero" }}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-white"
              >
                <StarRating rating={business.googleRating} size={15} />
                <span>
                  <strong className="text-white">{business.googleRating}</strong> ·{" "}
                  {business.googleReviewCountLabel} Google reviews
                </span>
              </TrackedA>
              <div className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-blue-300" aria-hidden="true" />
                Lifetime warranty
              </div>
            </div>

            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-white/75 sm:text-sm">
              {business.barLicense ? (
                <li className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="h-3.5 w-3.5 text-blue-300" aria-hidden="true" />
                  BAR #{business.barLicense}
                </li>
              ) : null}
              <li className="inline-flex items-center gap-1.5">
                <CarFront className="h-3.5 w-3.5 text-blue-300" aria-hidden="true" />
                {business.rentalPartner} rental help
              </li>
            </ul>

            {/* Mobile: sticky bar owns Call/Estimate/Book — keep Directions for visit intent */}
            <TrackedA
              href={business.googleDirectionsUrl}
              event="directions_click"
              payload={{ location: "hero_mobile" }}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-300 underline-offset-4 hover:text-white hover:underline md:hidden"
            >
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              Get directions to 70 Peabody Road
            </TrackedA>

            {/* Desktop / tablet: full CTA row (no sticky bar) */}
            <div
              data-hero-cta
              className="mt-7 hidden grid-cols-3 gap-2.5 md:grid"
            >
              <TrackedA
                href={business.phoneHref}
                event="phone_click"
                payload={{ location: "hero" }}
                className="btn-ghost-light w-full justify-center !min-h-12 !gap-2 !px-3 !text-[0.95rem]"
              >
                <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="select-all whitespace-nowrap">{business.phone}</span>
              </TrackedA>
              <TrackedA
                href={business.googleDirectionsUrl}
                event="directions_click"
                payload={{ location: "hero" }}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost-light w-full justify-center !min-h-12 !gap-2 !px-3 !text-[0.95rem]"
              >
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                Directions
              </TrackedA>
              <TrackedA
                href={business.googleCalendarBookingUrl}
                event="calendar_book_click"
                payload={{ location: "hero" }}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost-light w-full justify-center !min-h-12 !gap-2 !px-3 !text-[0.95rem]"
              >
                <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
                Book
              </TrackedA>
            </div>
          </div>

          <div className="relative z-20 w-full max-w-md justify-self-start lg:max-w-none lg:justify-self-end hero-fade-in-delay">
            <QuickEstimateBar source="hero" variant="hero" />
          </div>
        </div>
      </div>
    </section>
  );
}
