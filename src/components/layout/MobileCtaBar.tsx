"use client";

import { Phone, FileText, CalendarDays } from "lucide-react";
import Link from "next/link";
import { business } from "@/lib/site";
import { TrackedA } from "@/components/ui/TrackedLink";
import { track } from "@/lib/analytics";
import { useLead } from "@/components/lead/LeadContext";

export function MobileCtaBar() {
  const { mobileNavOpen } = useLead();
  if (mobileNavOpen) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-navy-900/10 bg-paper/95 p-2.5 shadow-[0_-8px_30px_-12px_rgb(10_31_61_/_0.35)] backdrop-blur-md md:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-3 gap-1.5">
        <TrackedA
          href={business.phoneHref}
          event="phone_click"
          payload={{ location: "mobile_sticky" }}
          className="btn-dark !min-h-11 !px-2 !text-xs"
        >
          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
          Call
        </TrackedA>
        <Link
          href="/estimate"
          onClick={() => track("cta_click", { location: "mobile_sticky_estimate" })}
          className="btn-primary !min-h-11 !px-2 !text-xs"
        >
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          Estimate
        </Link>
        <Link
          href="/book"
          onClick={() => track("cta_click", { location: "mobile_sticky_book" })}
          className="btn-ghost-dark !min-h-11 !px-2 !text-xs"
        >
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          Book
        </Link>
      </div>
    </div>
  );
}
