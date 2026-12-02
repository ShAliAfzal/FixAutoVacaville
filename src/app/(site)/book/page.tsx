import Link from "next/link";
import { business, fullAddress } from "@/lib/site";
import { buildMetadata, faqJsonLd, webPageJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { Section, SectionHeading } from "@/components/ui/Section";
import { AppointmentForm } from "@/components/lead/AppointmentForm";
import { TrackedA } from "@/components/ui/TrackedLink";

const faqs = [
  {
    q: "Is this a confirmed appointment?",
    a: "It is a request. We confirm a time window by phone during shop hours so bay capacity matches your visit.",
  },
  {
    q: "Can I still send a photo estimate instead?",
    a: "Yes. Use the photo estimate form if you want a preliminary plan before driving to Peabody Road.",
  },
  {
    q: "Do you take walk-ins?",
    a: "Walk-ins are welcome during Monday-Friday hours when capacity allows. Booking ahead reduces wait time.",
  },
];

export const metadata = buildMetadata({
  title: "Book an Appointment | Fix Auto Vacaville",
  description:
    "Request an in-person estimate or drop-off appointment at Fix Auto Vacaville, 70 Peabody Road. Photo estimates also available. Call (707) 898-7313.",
  path: "/book",
});

export default function BookPage() {
  return (
    <>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/book",
            title: "Book an appointment",
            description:
              "Request a shop visit for estimates or drop-off at Fix Auto Vacaville on Peabody Road.",
          }),
          faqJsonLd(faqs),
        ]}
      />

      <section className="border-b border-line bg-navy-950 pb-14 pt-10 text-white sm:pb-16 sm:pt-12">
        <div className="container-x max-w-3xl">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Book", path: "/book" },
            ]}
          />
          <p className="eyebrow mb-4 text-blue-400">Schedule a visit</p>
          <h1 className="headline-lg text-white">Book an appointment in Vacaville</h1>
          <p className="mt-4 text-lg text-white/75">
            Prefer a confirmed shop visit over photos alone? Request a time for an in-person
            estimate or drop-off at {fullAddress}.
          </p>
        </div>
      </section>

      <Section tone="paper" labelledBy="book-form">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:items-start">
          <div id="book-form">
            <AppointmentForm />
          </div>
          <aside className="space-y-6 rounded-2xl border border-line bg-mist p-6 sm:p-7">
            <SectionHeading
              id="book-side"
              eyebrow="What to expect"
              title="Estimate first, then bay time"
              lede="We confirm availability by phone. Bring your claim number if you have one."
            />
            <ul className="space-y-3 text-sm text-slate-600">
              <li>
                <strong className="text-navy-900">Hours:</strong> {business.hoursSummary}
              </li>
              <li>
                <strong className="text-navy-900">Address:</strong> {fullAddress}
              </li>
              <li>
                <strong className="text-navy-900">BAR #:</strong> {business.barLicense}
              </li>
              <li>
                <strong className="text-navy-900">Rental:</strong> {business.rentalPartnerNote}
              </li>
            </ul>
            <div className="flex flex-wrap gap-3">
              <TrackedA
                href={business.phoneHref}
                event="phone_click"
                payload={{ location: "book_aside" }}
                className="btn-primary !text-sm"
              >
                Call {business.phone}
              </TrackedA>
              <Link href="/estimate" className="btn-ghost-dark !text-sm">
                Photo estimate
              </Link>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
