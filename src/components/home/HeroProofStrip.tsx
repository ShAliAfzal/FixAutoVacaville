"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Quote } from "lucide-react";
import { business } from "@/lib/site";
import { reviews } from "@/lib/reviews";
import { StarRating } from "@/components/shared/StarRating";
import { TrackedA } from "@/components/ui/TrackedLink";

const ROTATE_MS = 5000;

const featuredReviews = reviews.slice(0, 3).map((r) => ({
  kind: "review" as const,
  quote: r.quote,
  name: r.name,
  context: r.context || "Google review",
}));

const proofSlides = [
  featuredReviews[0],
  {
    kind: "compare" as const,
    before: "/images/compare-before-v5.jpg",
    after: "/images/compare-after-v5.jpg",
    label: "Real repair",
    title: "RAM 3500 front-end restored",
    href: "/#compare-heading",
  },
  featuredReviews[1],
  {
    kind: "work" as const,
    src: "/images/blue-coupe-flawless-bodywork.jpg",
    label: "Bodywork",
    title: "Factory-quality panel & paint finish",
    href: "/gallery",
  },
  featuredReviews[2],
].filter(Boolean);

const serviceChips = [
  { label: "Collision", href: "/services/collision-repair" },
  { label: "Auto body", href: "/services/auto-body-repair" },
  { label: "ADAS", href: "/services/adas-calibration" },
  { label: "Paint", href: "/services/paint-repair" },
  { label: "Dent repair", href: "/services/paintless-dent-repair" },
  { label: "Glass", href: "/services/windshield-repair" },
];

export function HeroProofStrip() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const slide = proofSlides[index] ?? proofSlides[0];

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % proofSlides.length);
    }, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [paused]);

  return (
    <section
      aria-label="Proof and trust"
      className="relative z-10 border-b border-line bg-paper"
    >
      <div className="container-x py-4 sm:py-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch lg:gap-5">
          {/* Rotating proof — reviews lead and appear more often */}
          <div
            className="relative min-h-[180px] flex-1 overflow-hidden rounded-2xl bg-navy-950 shadow-soft sm:min-h-[200px]"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {slide.kind === "compare" ? (
              <Link href={slide.href} className="group absolute inset-0 block">
                <div className="absolute inset-0 grid grid-cols-2">
                  <div className="relative overflow-hidden">
                    <Image
                      src={slide.before}
                      alt="Vehicle before collision repair"
                      fill
                      sizes="(max-width: 1024px) 50vw, 280px"
                      className="object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-2 top-2 rounded-md bg-navy-950/75 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide text-white">
                      Before
                    </span>
                  </div>
                  <div className="relative overflow-hidden">
                    <Image
                      src={slide.after}
                      alt="Vehicle after collision repair"
                      fill
                      sizes="(max-width: 1024px) 50vw, 280px"
                      className="object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-2 top-2 rounded-md bg-blue-600/90 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide text-white">
                      After
                    </span>
                  </div>
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950 via-navy-950/70 to-transparent px-3 pb-3 pt-10">
                  <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-blue-300">
                    {slide.label}
                  </p>
                  <p className="mt-0.5 text-sm font-extrabold text-white">{slide.title}</p>
                </div>
              </Link>
            ) : null}

            {slide.kind === "work" ? (
              <Link href={slide.href} className="group absolute inset-0 block">
                <Image
                  src={slide.src}
                  alt={slide.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 420px"
                  className="object-cover transition duration-700 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/45 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 px-3 pb-3">
                  <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-blue-300">
                    {slide.label}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-sm font-extrabold text-white">
                    {slide.title}
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                  </p>
                </div>
              </Link>
            ) : null}

            {slide.kind === "review" ? (
              <TrackedA
                href={business.googleReviewsUrl}
                event="reviews_link_click"
                payload={{ location: "hero_proof_slider" }}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute inset-0 flex flex-col justify-between bg-[linear-gradient(145deg,#0f2a52_0%,#0a1f3d_45%,#061427_100%)] p-4 text-white sm:p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-white/10 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-blue-300">
                      Google review
                    </span>
                    <StarRating rating={5} size={14} className="text-[#f5c518]" />
                  </div>
                  <Quote className="mt-3 h-5 w-5 text-blue-400/80" aria-hidden="true" />
                  <p className="mt-1.5 line-clamp-4 text-[0.95rem] font-semibold leading-snug text-white sm:text-base">
                    “{slide.quote}”
                  </p>
                </div>
                <div className="mt-4 flex items-end justify-between gap-3 border-t border-white/10 pt-3">
                  <div>
                    <p className="text-sm font-extrabold text-white">{slide.name}</p>
                    <p className="text-[0.7rem] text-white/55">{slide.context}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[0.72rem] font-bold text-blue-300">
                    Read on Google
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </TrackedA>
            ) : null}

            <div className="absolute right-3 top-3 z-10 flex gap-1">
              {proofSlides.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={
                    s.kind === "review"
                      ? `Show review from ${s.name}`
                      : `Show proof slide ${i + 1}`
                  }
                  onClick={() => setIndex(i)}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index
                      ? s.kind === "review"
                        ? "w-5 bg-[#f5c518]"
                        : "w-4 bg-white"
                      : "w-1.5 bg-white/35 hover:bg-white/55"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Instant trust + services */}
          <div className="flex w-full flex-col justify-between gap-3 rounded-2xl border border-line bg-mist/50 p-4 sm:p-5 lg:max-w-sm">
            <TrackedA
              href={business.googleReviewsUrl}
              event="reviews_link_click"
              payload={{ location: "hero_proof_rating" }}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 rounded-xl bg-paper px-3 py-2.5 shadow-soft transition hover:bg-blue-50"
            >
              <StarRating rating={business.googleRating} size={16} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold text-navy-900">
                  {business.googleRating} on Google
                </p>
                <p className="truncate text-xs text-slate-600">
                  {business.googleReviewCountLabel} reviews · Vacaville shop
                </p>
              </div>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-blue-600 opacity-70 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                aria-hidden="true"
              />
            </TrackedA>

            <TrackedA
              href={business.carwiseReviewsUrl}
              event="reviews_link_click"
              payload={{ location: "hero_proof_carwise" }}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 rounded-xl bg-paper px-3 py-2.5 shadow-soft transition hover:bg-blue-50"
            >
              <StarRating rating={business.carwiseRating} size={16} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold text-navy-900">
                  {business.carwiseRating} on Carwise
                </p>
                <p className="truncate text-xs text-slate-600">
                  {business.carwiseReviewCountLabel} reviews · {business.carwiseRecommendPercent}%
                  recommend
                </p>
              </div>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-blue-600 opacity-70 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                aria-hidden="true"
              />
            </TrackedA>

            <div>
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-slate-500">
                Popular services
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {serviceChips.map((chip) => (
                  <Link
                    key={chip.href}
                    href={chip.href}
                    className="rounded-full border border-line bg-paper px-2.5 py-1 text-[0.72rem] font-bold text-navy-900 transition hover:border-blue-400/50 hover:bg-blue-50"
                  >
                    {chip.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
