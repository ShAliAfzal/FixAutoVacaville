import { MapPin, MessageSquareText, BadgeCheck, CarFront } from "lucide-react";
import { business } from "@/lib/site";

export function TrustBar() {
  const colsClass = business.barLicense
    ? "grid divide-y divide-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
    : "grid divide-y divide-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3 lg:divide-x";

  return (
    <section aria-label="Trust signals" className="border-b border-line bg-paper">
      <div className="container-x">
        <ul className={colsClass}>
          {business.barLicense ? (
            <li className="flex items-start gap-3 px-1 py-6 sm:px-5 lg:py-8">
              <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
              <div>
                <p className="font-bold text-navy-900">BAR #{business.barLicense}</p>
                <p className="mt-1 text-sm text-slate-600">California Automotive Repair Dealer</p>
              </div>
            </li>
          ) : null}
          <li className="flex items-start gap-3 px-1 py-6 sm:px-5 lg:py-8">
            <CarFront className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
            <div>
              <p className="font-bold text-navy-900">{business.rentalPartner} rentals</p>
              <p className="mt-1 text-sm text-slate-600">Coordination while your car is in the bay</p>
            </div>
          </li>
          <li className="flex items-start gap-3 px-1 py-6 sm:px-5 lg:py-8">
            <MessageSquareText className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
            <div>
              <p className="font-bold text-navy-900">Updates by text</p>
              <p className="mt-1 text-sm text-slate-600">Repair status sent to your phone</p>
            </div>
          </li>
          <li className="flex items-start gap-3 px-1 py-6 sm:px-5 lg:py-8">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
            <div>
              <p className="font-bold text-navy-900">70 Peabody Road</p>
              <p className="mt-1 text-sm text-slate-600">Vacaville, CA 95687 · Walk-ins welcome</p>
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
}
