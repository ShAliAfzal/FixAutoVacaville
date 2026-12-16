"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Camera, CalendarDays, Menu, MessageSquare, Phone, X, ChevronDown } from "lucide-react";
import { business, estimateHref } from "@/lib/site";
import { bodyServiceNavItems, mechanicalServiceNavItems } from "@/lib/services";
import { TrackedA } from "@/components/ui/TrackedLink";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { useLead } from "@/components/lead/LeadContext";
import { track } from "@/lib/tracker";

/** Desktop primary: keep short so CTAs stay clean. */
const primaryNav = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services", hasServices: true },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
] as const;

const mobileNav = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Payment options", href: "/financing" },
  { label: "Blog", href: "/blog" },
  { label: "Careers", href: "/careers" },
  { label: "Reviews", href: "/reviews" },
  { label: "Contact", href: "/contact" },
] as const;

export function Header() {
  const { openLead, mobileNavOpen, setMobileNavOpen } = useLead();
  const headerRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(88);
  const mobileOpen = mobileNavOpen;
  const setMobileOpen = setMobileNavOpen;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useLayoutEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const measure = () => {
      setHeaderHeight(Math.ceil(el.getBoundingClientRect().height));
    };
    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
    const onChange = () => {
      if (mq.matches) setMobileOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const closeMobile = () => {
    setMobileOpen(false);
    setServicesOpen(false);
  };

  const mobileMenu =
    mounted &&
    createPortal(
      <div
        id="mobile-nav"
        role="dialog"
        aria-modal={mobileOpen}
        aria-hidden={!mobileOpen}
        className={`fixed inset-x-0 bottom-0 z-[60] bg-navy-950 transition-[opacity,visibility] duration-200 xl:hidden ${
          mobileOpen
            ? "visible pointer-events-auto opacity-100"
            : "invisible pointer-events-none opacity-0"
        }`}
        style={{ top: headerHeight }}
      >
        <div className="container-x flex h-full flex-col gap-2 overflow-y-auto overscroll-contain py-6 pb-28">
          {mobileNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMobile}
              className="rounded-lg px-3 py-3 text-lg font-bold text-white hover:bg-white/5"
            >
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            className="mt-2 flex items-center justify-between rounded-lg px-3 py-3 text-left text-lg font-bold text-white hover:bg-white/5"
            aria-expanded={servicesOpen}
            onClick={() => setServicesOpen((v) => !v)}
          >
            All services
            <ChevronDown
              className={`h-5 w-5 transition ${servicesOpen ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
          {servicesOpen && (
            <div className="mb-2 space-y-1 border-l border-white/15 pl-4">
              {[...bodyServiceNavItems, ...mechanicalServiceNavItems].map((s) => (
                <Link
                  key={s.href}
                  href={s.href}
                  onClick={closeMobile}
                  className="block rounded-md px-3 py-2.5 text-base font-semibold text-white/80 hover:bg-white/5 hover:text-white"
                >
                  {s.label}
                </Link>
              ))}
            </div>
          )}
          <div className="mt-4 grid gap-3">
            <Link
              href={estimateHref}
              className="btn-ghost-light w-full justify-center"
              onClick={() => {
                closeMobile();
                track("cta_click", { location: "mobile_nav_photo" });
              }}
            >
              <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
              Photo Estimate
            </Link>
            <TrackedA
              href={business.googleCalendarBookingUrl}
              event="calendar_book_click"
              payload={{ location: "mobile_nav_book" }}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost-light w-full justify-center"
              onClick={closeMobile}
            >
              <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
              Book appointment
            </TrackedA>
            <button
              type="button"
              className="btn-ghost-light w-full"
              onClick={() => {
                closeMobile();
                track("cta_click", { location: "mobile_nav_detail" });
                openLead("mobile_nav_detail");
              }}
            >
              Full Quote
            </button>
            <TrackedA
              href={business.phoneHref}
              event="phone_click"
              payload={{ location: "mobile_nav" }}
              className="btn-ghost-light w-full"
              onClick={closeMobile}
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call {business.phone}
            </TrackedA>
            <TrackedA
              href={business.smsHref}
              event="sms_click"
              payload={{ location: "mobile_nav_sms" }}
              className="btn-ghost-light w-full"
              onClick={closeMobile}
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              Text {business.phone}
            </TrackedA>
          </div>
        </div>
      </div>,
      document.body,
    );

  return (
    <>
      <header
        ref={headerRef}
        className={`sticky top-0 z-[70] transition-[background-color,box-shadow] duration-300 ${
          scrolled
            ? "border-b border-white/10 bg-navy-950 shadow-soft"
            : "bg-navy-950"
        }`}
      >
        {/* NAP strip: full on desktop; compact city line on mobile (schema/footer keep full address) */}
        <div className="border-b border-white/10 bg-navy-900/80">
          <div className="container-x flex h-9 items-center justify-between gap-3 text-[0.7rem] leading-none text-white/75 sm:h-auto sm:gap-4 sm:py-1.5 sm:text-sm sm:leading-normal">
            <p className="min-w-0 truncate">
              <span className="sm:hidden">
                {business.address.street}, {business.address.city}
              </span>
              <span className="hidden sm:inline">
                {business.address.street}, {business.address.city}, {business.address.region} ·{" "}
                {business.hoursSummary.split(" · ")[0]}
              </span>
            </p>
            <div className="flex shrink-0 items-center gap-1 sm:gap-3">
              <TrackedA
                href={business.smsHref}
                event="sms_click"
                payload={{ location: "header_top_sms" }}
                className="inline-flex h-8 items-center gap-1 rounded-md px-1.5 font-bold text-white hover:text-blue-400 sm:hidden"
              >
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                Text
              </TrackedA>
              <TrackedA
                href={business.phoneHref}
                event="phone_click"
                payload={{ location: "header_top" }}
                className="inline-flex h-8 items-center gap-1.5 rounded-md px-1.5 font-bold text-white hover:text-blue-400 sm:h-auto sm:px-0"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{business.phone}</span>
                <span className="sm:hidden">Call</span>
              </TrackedA>
            </div>
          </div>
        </div>

        <div className="container-x flex h-14 items-center gap-2 sm:h-[4.5rem] sm:gap-3 lg:h-[4.75rem]">
          <BrandLogo variant="white" size="lg" className="relative z-10 min-w-0 shrink-0" />

          <nav
            aria-label="Primary"
            className="ml-2 hidden min-w-0 flex-1 items-center justify-center gap-0.5 xl:flex"
          >
            {primaryNav.map((item) =>
              "hasServices" in item && item.hasServices ? (
                <div key={item.href} className="relative group">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 rounded-md px-2.5 py-2 text-sm font-semibold text-white/85 hover:bg-white/5 hover:text-white"
                    onMouseEnter={() => track("button_click", { nav: "services_hover" })}
                  >
                    {item.label}
                    <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                  </Link>
                  <div className="invisible absolute left-1/2 top-full z-20 w-[640px] -translate-x-1/2 translate-y-1 pt-3 opacity-0 transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                    <div className="grid grid-cols-2 gap-6 rounded-2xl border border-line bg-paper p-6 shadow-lift">
                      <div>
                        <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-slate-400">
                          Collision & body
                        </p>
                        <div className="mt-3 space-y-1">
                          {bodyServiceNavItems.map((s) => (
                            <Link
                              key={s.href}
                              href={s.href}
                              className="block rounded-lg px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-blue-50 hover:text-blue-600"
                            >
                              {s.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-slate-400">
                          Maintenance & care
                        </p>
                        <div className="mt-3 grid grid-cols-1 gap-1 sm:grid-cols-2">
                          {mechanicalServiceNavItems.map((s) => (
                            <Link
                              key={s.href}
                              href={s.href}
                              className="block rounded-lg px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-blue-50 hover:text-blue-600"
                            >
                              {s.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                      <Link
                        href="/services"
                        className="col-span-2 rounded-xl bg-navy-950 px-4 py-3 text-center text-sm font-bold text-white hover:bg-navy-900"
                      >
                        View all services
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-md px-2.5 py-2 text-sm font-semibold text-white/85 hover:bg-white/5 hover:text-white"
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            {/* Primary mobile funnel CTA — Text lives in the menu; Call/Book in sticky bar */}
            <Link
              href={estimateHref}
              onClick={() => track("cta_click", { location: "header_photo" })}
              className="btn-ghost-light !min-h-9 !gap-1.5 !px-2.5 !text-sm sm:!min-h-10 sm:!px-3.5"
            >
              <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">
                <span className="sm:hidden">Estimate</span>
                <span className="hidden sm:inline">Photo Estimate</span>
              </span>
            </Link>
            <TrackedA
              href={business.googleCalendarBookingUrl}
              event="calendar_book_click"
              payload={{ location: "header_book" }}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost-light hidden !min-h-10 !gap-1.5 !px-3.5 !text-sm sm:inline-flex"
            >
              <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
              Book
            </TrackedA>
            <button
              type="button"
              className="relative z-[80] inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/40 text-white sm:h-10 sm:w-10 xl:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>
      {mobileMenu}
    </>
  );
}
