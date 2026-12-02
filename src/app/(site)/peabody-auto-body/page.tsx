import Link from "next/link";
import { business, fullAddress, SITE_URL } from "@/lib/site";
import { buildMetadata, webPageJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { Section, SectionHeading } from "@/components/ui/Section";
import { TrackedA } from "@/components/ui/TrackedLink";

export const metadata = buildMetadata({
  title: "Peabody Auto Body is now Fix Auto Vacaville | 70 Peabody Road",
  description:
    "Looking for Peabody Auto Body in Vacaville? The shop at 70 Peabody Road is now Fix Auto Vacaville - same location, collision and auto body repair, free photo estimates. Call (707) 898-7313.",
  path: "/peabody-auto-body",
});

export default function PeabodyAutoBodyPage() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path: "/peabody-auto-body",
          title: "Peabody Auto Body is now Fix Auto Vacaville",
          description:
            "Navigational page for customers searching Peabody Auto Body - now Fix Auto Vacaville at 70 Peabody Road.",
        })}
      />
      <section className="border-b border-line bg-navy-950 pb-14 pt-10 text-white sm:pb-16 sm:pt-12">
        <div className="container-x max-w-3xl">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Peabody Auto Body", path: "/peabody-auto-body" },
            ]}
          />
          <p className="eyebrow mt-2 text-blue-400">Navigational · brand update</p>
          <h1 className="headline-lg mt-4 text-white">
            Peabody Auto Body is now Fix Auto Vacaville
          </h1>
          <p className="mt-5 text-lg text-white/70">
            Same Vacaville address on Peabody Road. Same commitment to clear estimates and quality
            repairs. The shop now operates as <strong className="text-white">{business.name}</strong>,
            part of the Fix Auto USA network.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/estimate" className="btn-primary">
              Free photo estimate
            </Link>
            <TrackedA
              href={business.phoneHref}
              event="phone_click"
              payload={{ location: "peabody_page" }}
              className="btn-ghost-light"
            >
              Call {business.phone}
            </TrackedA>
            <Link href="/" className="btn-ghost-light">
              Go to homepage
            </Link>
          </div>
        </div>
      </section>

      <Section tone="paper" labelledBy="peabody-facts">
        <div className="container-x max-w-3xl space-y-6">
          <SectionHeading
            id="peabody-facts"
            eyebrow="What stayed the same"
            title="Still at 70 Peabody Road"
            lede="If an older directory, insurance note, or map pin still says Peabody Auto Body, you are in the right place."
          />
          <ul className="space-y-3 text-[1.02rem] text-slate-700">
            <li>
              <strong className="text-navy-900">Address:</strong> {fullAddress}
            </li>
            <li>
              <strong className="text-navy-900">Phone:</strong> {business.phone}
            </li>
            <li>
              <strong className="text-navy-900">Primary website:</strong>{" "}
              <a href={SITE_URL} className="font-bold text-blue-600 hover:underline">
                {SITE_URL.replace(/^https?:\/\//, "")}
              </a>{" "}
              (use this for estimates and shop info; the Fix Auto USA location page is a brand directory
              listing)
            </li>
            <li>
              <strong className="text-navy-900">Services:</strong> collision, auto body, paint, dent
              repair, glass, ADAS-aware repairs, and maintenance.
            </li>
          </ul>
          <p className="text-sm text-slate-600">
            Prefer Spanish? Visit{" "}
            <Link href="/es" className="font-bold text-blue-600 hover:underline">
              /es
            </Link>
            .
          </p>
        </div>
      </Section>
    </>
  );
}
