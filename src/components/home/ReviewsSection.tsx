"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Section, SectionHeading } from "@/components/ui/Section";
import { StarRating } from "@/components/shared/StarRating";
import { GoogleMark } from "@/components/shared/GoogleMark";
import { TrackedA } from "@/components/ui/TrackedLink";
import { business } from "@/lib/site";
import { reviews, type Review } from "@/lib/reviews";

const ROTATE_MS = 6500;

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

function chunkReviews(list: Review[], size: number) {
  const pages: Review[][] = [];
  for (let i = 0; i < list.length; i += size) {
    pages.push(list.slice(i, i + size));
  }
  return pages.length ? pages : [[]];
}

function ReviewCard({ r }: { r: Review }) {
  return (
    <blockquote className="flex h-full min-h-[220px] flex-col justify-between rounded-2xl border border-line bg-paper p-6 shadow-soft">
      <div>
        <div className="flex items-center justify-between gap-3">
          <StarRating rating={5} size={14} className="text-[#e6b800]" />
          <span className="inline-flex items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-wide text-slate-500">
            <GoogleMark className="h-4 w-4" />
            Google
          </span>
        </div>
        <p className="mt-4 text-[0.98rem] leading-relaxed text-charcoal">“{r.quote}”</p>
      </div>
      <footer className="mt-6 border-t border-line pt-4">
        <cite className="not-italic font-bold text-navy-900">{r.name}</cite>
        <p className="mt-1 text-sm text-slate-400">
          {r.context ? `${r.context} · ` : ""}
          Google review · {r.when}
        </p>
      </footer>
    </blockquote>
  );
}

export function ReviewsSection({ limit = 12 }: { limit?: number }) {
  const list = useMemo(() => reviews.slice(0, Math.max(limit, 1)), [limit]);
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
    <Section tone="paper" labelledBy="reviews-heading">
      <div className="container-x">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="reviews-heading"
            eyebrow="Google reviews"
            title="What Vacaville drivers say after the repair"
            lede="Excerpts from publicly shared Google reviews for Fix Auto Vacaville. Ratings and wording are not altered."
          />
          <TrackedA
            href={business.googleReviewsUrl}
            event="reviews_link_click"
            payload={{ location: "home_reviews" }}
            target="_blank"
            rel="noopener noreferrer"
            className="block shrink-0 rounded-2xl border-2 border-navy-900/10 bg-navy-900 px-6 py-5 text-white shadow-soft transition hover:border-blue-400/40 hover:bg-navy-800"
            data-reveal
          >
            <div className="flex items-center gap-3">
              <StarRating rating={business.googleRating} size={22} className="text-[#f5c518]" />
              <div>
                <p className="text-2xl font-extrabold tabular-nums text-white">
                  {business.googleRating}
                  <span className="ml-1 text-base font-bold text-white/70">/ 5</span>
                </p>
                <p className="text-sm text-white/70">
                  {business.googleReviewCountLabel} Google reviews
                </p>
              </div>
            </div>
            <span className="mt-4 inline-flex text-sm font-bold text-blue-400">
              View Google Business Profile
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
                    <ReviewCard key={`${r.name}-${r.when}-${pageIndex}-${i}`} r={r} />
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
                aria-label="Previous reviews"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-navy-900 shadow-soft transition hover:border-blue-400/50 hover:text-blue-700"
                aria-label="Next reviews"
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
                    aria-label={`Review set ${i + 1} of ${pages.length}`}
                    aria-current={i === page ? "true" : undefined}
                  />
                ))}
              </div>
            </div>

            <Link
              href="/reviews"
              className="text-sm font-extrabold text-blue-700 underline-offset-4 hover:underline"
            >
              View all reviews
            </Link>
          </div>
        </div>
      </div>
    </Section>
  );
}
