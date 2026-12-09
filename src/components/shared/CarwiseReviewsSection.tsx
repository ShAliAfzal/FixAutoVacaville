"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { CarwiseMark } from "@/components/shared/CarwiseMark";
import { StarRating } from "@/components/shared/StarRating";
import { Section, SectionHeading } from "@/components/ui/Section";
import { TrackedA } from "@/components/ui/TrackedLink";
import { carwiseReviews, type CarwiseReview } from "@/lib/carwiseReviews";
import { business } from "@/lib/site";

const ROTATE_MS = 6500;

type Variant = "home" | "page";

function useVisibleCount() {
  const [count, setCount] = useState(1);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w >= 1280) setCount(3);
      else if (w >= 768) setCount(2);
      else setCount(1);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return count;
}

function chunkReviews(list: CarwiseReview[], size: number) {
  const pages: CarwiseReview[][] = [];
  for (let i = 0; i < list.length; i += size) {
    pages.push(list.slice(i, i + size));
  }
  return pages.length ? pages : [[]];
}

function CarwiseReviewCard({ r }: { r: CarwiseReview }) {
  return (
    <blockquote className="flex h-full min-h-[220px] flex-col justify-between rounded-2xl border border-line bg-paper p-6 shadow-soft">
      <div>
        <div className="flex items-center justify-between gap-3">
          <StarRating rating={5} size={14} className="text-[#e6b800]" />
          <CarwiseMark />
        </div>
        <p className="mt-4 text-[0.98rem] leading-relaxed text-charcoal">“{r.quote}”</p>
      </div>
      <footer className="mt-6 border-t border-line pt-4">
        <cite className="not-italic font-bold text-navy-900">{r.name}</cite>
        <p className="mt-1 text-sm text-slate-400">
          {r.context ? `${r.context} · ` : ""}
          Carwise review · {r.when}
        </p>
      </footer>
    </blockquote>
  );
}

export function CarwiseReviewsSection({
  variant = "home",
  limit,
}: {
  variant?: Variant;
  limit?: number;
}) {
  const isPage = variant === "page";
  const count = limit ?? carwiseReviews.length;
  const list = useMemo(
    () => carwiseReviews.slice(0, Math.max(count, 1)),
    [count],
  );
  const visible = useVisibleCount();
  const pages = useMemo(() => chunkReviews(list, visible), [list, visible]);
  const [page, setPage] = useState(0);
  const [paused, setPaused] = useState(false);
  const lastPage = Math.max(0, pages.length - 1);

  useEffect(() => {
    setPage((p) => Math.min(p, lastPage));
  }, [lastPage]);

  useEffect(() => {
    if (paused || lastPage === 0) return;
    const id = window.setInterval(() => {
      setPage((p) => (p >= lastPage ? 0 : p + 1));
    }, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [paused, lastPage]);

  const goPrev = () => setPage((p) => (p <= 0 ? lastPage : p - 1));
  const goNext = () => setPage((p) => (p >= lastPage ? 0 : p + 1));

  const gridClass =
    visible >= 3
      ? "grid grid-cols-3 gap-5"
      : visible === 2
        ? "grid grid-cols-2 gap-5"
        : "grid grid-cols-1 gap-5";

  return (
    <Section tone="mist" labelledBy="carwise-heading">
      <div className="container-x">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="carwise-heading"
            eyebrow="Carwise reviews"
            title={
              isPage
                ? "Also rated by repair customers on Carwise"
                : "Trusted on Carwise by repair customers"
            }
            lede={
              isPage
                ? "Carwise is where many drivers and insurance-referred customers check body-shop feedback after a real repair. These notes come from our public Fix Auto Vacaville profile."
                : "After you compare the work, see how customers rate us on Carwise, a repair-industry review network many insurance shops and drivers use."
            }
          />

          <TrackedA
            href={business.carwiseReviewsUrl}
            event="reviews_link_click"
            payload={{ location: isPage ? "reviews_carwise_card" : "home_carwise_card" }}
            target="_blank"
            rel="noopener noreferrer"
            className="block shrink-0 rounded-2xl border border-line bg-paper px-6 py-5 shadow-soft transition hover:border-blue-400/40"
            data-reveal
          >
            <div className="flex items-center gap-3">
              <CarwiseMark />
              <StarRating rating={business.carwiseRating} size={20} className="text-[#e6b800]" />
            </div>
            <p className="mt-3 text-3xl font-extrabold tabular-nums text-navy-900">
              {business.carwiseRating}
              <span className="ml-1 text-base font-bold text-slate-500">/ 5</span>
            </p>
            <p className="mt-1 text-sm text-slate-600">
              {business.carwiseReviewCountLabel} Carwise reviews · {business.carwiseRecommendPercent}%
              recommend
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-blue-700">
              Open our Carwise profile
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </TrackedA>
        </div>

        <div
          className="relative mt-12"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false);
          }}
        >
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${page * 100}%)` }}
            >
              {pages.map((group, pageIndex) => (
                <div key={pageIndex} className={`w-full shrink-0 ${gridClass}`}>
                  {group.map((r, i) => (
                    <CarwiseReviewCard key={`${r.name}-${r.when}-${pageIndex}-${i}`} r={r} />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-navy-900 shadow-soft transition hover:border-blue-400/50 hover:text-blue-700"
                aria-label="Previous Carwise reviews"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-navy-900 shadow-soft transition hover:border-blue-400/50 hover:text-blue-700"
                aria-label="Next Carwise reviews"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="ml-2 flex items-center gap-1.5">
                {pages.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPage(i)}
                    className={`h-2 rounded-full transition ${
                      i === page ? "w-5 bg-blue-600" : "w-2 bg-navy-900/20 hover:bg-navy-900/40"
                    }`}
                    aria-label={`Carwise review set ${i + 1} of ${pages.length}`}
                    aria-current={i === page ? "true" : undefined}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <p className="max-w-sm text-sm text-slate-600">
                {isPage
                  ? "If we repaired your vehicle, a Carwise review helps the next driver choose with confidence."
                  : "Read the full Carwise profile for more customer feedback from completed repairs."}
              </p>
              <TrackedA
                href={business.carwiseReviewsUrl}
                event="reviews_link_click"
                payload={{ location: isPage ? "reviews_carwise_cta" : "home_carwise_cta" }}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost-dark shrink-0"
              >
                View Carwise reviews
              </TrackedA>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
